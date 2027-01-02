import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { db } from "@/lib/db";
import { withReconnect } from "@/lib/db-reconnect";
import { InquiryError } from "./inquiry-contract";
import { inquiryIntakeReady, inquiryWorkerAuthorized } from "./inquiries";
import { CLIP_CONSENT_VERSION, CLIP_PART_BYTES, MB, MAX_PARTS_PER_REQUEST, partBytes, partCount, sniffClipType, type ClipVisitInput } from "./clips-contract";
import { clipStorageConfig, downloadUrl, finishUpload, firstBytes, partUrl, removeStored, startUpload, storedObject, storedParts } from "./clips-storage";

// Raw clips and photos from our DJs. The page is open to anyone with the link
// Vinyl sends; the files are readable only through the Mac-side command, which
// uses the same Bearer credential as the enquiry and application exports.
export const clipsWorkerAuthorized = inquiryWorkerAuthorized;

/** Everything held online at once, unfinished uploads included. Files leave as soon as they are fetched. */
export const MAX_STORED_CLIP_BYTES = 30 * 1024 * MB;
export const MAX_DAILY_CLIP_BYTES = 20 * 1024 * MB;
export const MAX_DAILY_VISITS = 60;
export const MAX_DAILY_VISITS_PER_ADDRESS = 10;
export const CLIP_RETENTION_MS = 30 * 86_400_000;
/** An upload that is not finished by then counts as given up. */
export const UNFINISHED_MS = 86_400_000;

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export function clipsReady(): boolean {
  return inquiryIntakeReady() && !!clipStorageConfig() && /^[A-Za-z0-9-]{12,64}$/.test(process.env.CLIPS_UPLOAD_CODE?.trim() ?? "");
}
/** Compares hashes, so the length of a guess gives nothing away. */
export function clipCodeValid(code: string): boolean {
  if (!clipsReady()) return false;
  return timingSafeEqual(Buffer.from(sha256(code)), Buffer.from(sha256(process.env.CLIPS_UPLOAD_CODE!.trim())));
}

const plan = (visit: { id: string; files: { id: string; position: number; byteSize: number; partSize: number; status: string }[] }) => ({
  id: visit.id,
  files: [...visit.files].sort((a, b) => a.position - b.position)
    .map(file => ({ id: file.id, partSize: file.partSize, parts: partCount(file.byteSize, file.partSize), status: file.status })),
});

export async function createClipVisit(input: ClipVisitInput, ip: string) {
  if (!clipsReady()) throw new InquiryError(503, "temporarily_unavailable");
  if (!clipCodeValid(input.code)) throw new InquiryError(403, "invalid_link");
  const keyHash = sha256(input.key);
  const requestHash = sha256(JSON.stringify({ details: input.details, files: input.files }));
  const clientHash = createHmac("sha256", process.env.AGENCY_INQUIRY_TOKEN!).update(`agency-clips:${ip}`).digest("hex");
  // A repeat finds the same keyHash, so a dropped connection never saves it twice.
  return withReconnect(() => db.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(783441104)`;
    const previous = await tx.clipVisit.findUnique({ where: { keyHash }, include: { files: true } });
    if (previous) {
      if (previous.requestHash !== requestHash) throw new InquiryError(409, "submission_changed");
      return plan(previous);
    }
    const day = { gte: new Date(Date.now() - 86_400_000) };
    const wanted = input.files.reduce((sum, file) => sum + file.size, 0);
    const [mine, all, held, today] = await Promise.all([
      tx.clipVisit.count({ where: { clientHash, createdAt: day } }),
      tx.clipVisit.count({ where: { createdAt: day } }),
      tx.clipFile.aggregate({ _sum: { byteSize: true }, where: { status: { in: ["uploading", "stored"] } } }),
      tx.clipFile.aggregate({ _sum: { byteSize: true }, where: { status: { in: ["uploading", "stored", "fetched"] }, visit: { createdAt: day } } }),
    ]);
    if (mine >= MAX_DAILY_VISITS_PER_ADDRESS || all >= MAX_DAILY_VISITS || (today._sum.byteSize ?? 0) + wanted > MAX_DAILY_CLIP_BYTES) throw new InquiryError(429, "try_later");
    if ((held._sum.byteSize ?? 0) + wanted > MAX_STORED_CLIP_BYTES) throw new InquiryError(503, "storage_full");
    const id = crypto.randomUUID();
    const visit = await tx.clipVisit.create({
      data: {
        id, keyHash, requestHash, locale: input.locale, djName: input.details.djName, venue: input.details.venue,
        playedOn: input.details.playedOn, note: input.details.note || null, consentVersion: CLIP_CONSENT_VERSION, clientHash,
        files: { create: input.files.map((file, position) => ({ position, name: file.name || `file-${position + 1}`, byteSize: file.size, partSize: CLIP_PART_BYTES, storageKey: `clips/${id}/${crypto.randomUUID()}` })) },
      },
      include: { files: true },
    });
    return plan(visit);
  }));
}

/** The file, if the caller holds this visit's key. Wrong key and wrong id look the same. */
async function ownFile(visitId: string, fileId: string, key: string) {
  if (!clipsReady()) throw new InquiryError(503, "temporarily_unavailable");
  const file = await withReconnect(() => db.clipFile.findFirst({ where: { id: fileId, visitId, visit: { keyHash: sha256(key) } } }));
  if (!file) throw new InquiryError(404, "not_found");
  return file;
}

export async function clipPartUrls(visitId: string, fileId: string, key: string, parts: number[]) {
  const file = await ownFile(visitId, fileId, key);
  if (file.status !== "uploading") throw new InquiryError(409, "not_uploading");
  const total = partCount(file.byteSize, file.partSize);
  if (!parts.length || parts.length > MAX_PARTS_PER_REQUEST || parts.some(part => part < 1 || part > total)) throw new InquiryError(400, "invalid_request");
  let uploadId = file.uploadId;
  if (!uploadId) {
    const fresh = await startUpload(file.storageKey);
    const won = await db.clipFile.updateMany({ where: { id: file.id, uploadId: null, status: "uploading" }, data: { uploadId: fresh } });
    uploadId = won.count ? fresh : (await db.clipFile.findUnique({ where: { id: file.id } }))?.uploadId ?? null;
    if (!won.count) await removeStored(file.storageKey, fresh);
    if (!uploadId) throw new InquiryError(409, "not_uploading");
  }
  return { urls: await Promise.all(parts.map(async part => ({ part, url: await partUrl(file.storageKey, uploadId, part, partBytes(part, file.byteSize, file.partSize)) }))) };
}

export async function completeClipFile(visitId: string, fileId: string, key: string): Promise<{ status: "stored" } | { status: "missing"; parts: number[] }> {
  const file = await ownFile(visitId, fileId, key);
  if (file.status === "stored" || file.status === "fetched") return { status: "stored" };
  if (file.status === "refused") throw new InquiryError(415, "file_type");
  if (file.status !== "uploading" || !file.uploadId) throw new InquiryError(409, "not_uploading");
  const total = partCount(file.byteSize, file.partSize);
  const held = await storedParts(file.storageKey, file.uploadId);
  if (held) {
    const good = new Map(held.filter(p => p.bytes === partBytes(p.part, file.byteSize, file.partSize)).map(p => [p.part, p.etag]));
    const gaps = Array.from({ length: total }, (_, i) => i + 1).filter(part => !good.has(part));
    if (gaps.length) return { status: "missing", parts: gaps };
    await finishUpload(file.storageKey, file.uploadId, Array.from({ length: total }, (_, i) => ({ part: i + 1, etag: good.get(i + 1)! })));
  }
  // `held` is null when an earlier attempt finished but its answer was lost: the object decides.
  const object = await storedObject(file.storageKey);
  if (!object || object.bytes !== file.byteSize) {
    await removeStored(file.storageKey, file.uploadId);
    await db.clipFile.updateMany({ where: { id: file.id, status: "uploading" }, data: { status: "cancelled", uploadId: null } });
    throw new InquiryError(409, "not_uploading");
  }
  const contentType = sniffClipType(await firstBytes(file.storageKey));
  if (!contentType) {
    await removeStored(file.storageKey, null);
    await db.clipFile.updateMany({ where: { id: file.id, status: "uploading" }, data: { status: "refused", uploadId: null } });
    throw new InquiryError(415, "file_type");
  }
  const saved = await db.clipFile.updateMany({ where: { id: file.id, status: "uploading" }, data: { status: "stored", contentType, etag: object.etag, uploadId: null } });
  if (!saved.count && (await db.clipFile.findUnique({ where: { id: file.id } }))?.status !== "stored") {
    await removeStored(file.storageKey, null); // cancelled in the meantime
    throw new InquiryError(409, "not_uploading");
  }
  return { status: "stored" };
}

export async function cancelClipFile(visitId: string, fileId: string, key: string) {
  const file = await ownFile(visitId, fileId, key);
  if (file.status === "uploading" || file.status === "stored") {
    // The status changes first, so a file on its way out is never offered to the fetch command.
    const claimed = await db.clipFile.updateMany({ where: { id: file.id, status: file.status }, data: { status: "cancelled" } });
    if (claimed.count) await removeStored(file.storageKey, file.uploadId);
  }
  return { status: "cancelled" };
}

/** Visits ready for the Mac: every file settled, or a day old with at least one file stored. */
export async function pendingClipVisits(now = Date.now()) {
  if (!clipsReady()) throw new InquiryError(503, "temporarily_unavailable");
  const [visits, uploading] = await withReconnect(() => Promise.all([
    db.clipVisit.findMany({
      where: { fetchedAt: null, files: { some: { status: "stored" } }, OR: [{ files: { none: { status: "uploading" } } }, { createdAt: { lt: new Date(now - UNFINISHED_MS) } }] },
      orderBy: [{ createdAt: "asc" }, { id: "asc" }], take: 10,
      include: { files: { where: { status: "stored" }, orderBy: { position: "asc" } } },
    }),
    db.clipVisit.count({ where: { fetchedAt: null, createdAt: { gte: new Date(now - UNFINISHED_MS) }, files: { some: { status: "uploading" } } } }),
  ]));
  return {
    uploading,
    visits: await Promise.all(visits.map(async v => ({
      id: v.id, createdAt: v.createdAt, locale: v.locale, djName: v.djName, venue: v.venue, playedOn: v.playedOn, note: v.note, consentVersion: v.consentVersion,
      files: await Promise.all(v.files.map(async f => ({ id: f.id, position: f.position, name: f.name, contentType: f.contentType, byteSize: f.byteSize, partSize: f.partSize, etag: f.etag, url: await downloadUrl(f.storageKey) }))),
    }))),
  };
}

/** Deletes the online copies once the Mac holds every file and names each one with its storage checksum. */
export async function acknowledgeClipVisit(id: string, files: { id: string; etag: string }[]) {
  const visit = await db.clipVisit.findUnique({ where: { id }, include: { files: true } });
  if (!visit) throw new InquiryError(404, "not_found");
  if (visit.fetchedAt) return { acknowledged: true };
  const confirmed = new Map(files.map(file => [file.id, file.etag]));
  const stored = visit.files.filter(file => file.status === "stored" || file.status === "fetched");
  if (!stored.length || stored.length !== confirmed.size || stored.some(file => confirmed.get(file.id) !== file.etag)) throw new InquiryError(409, "files_changed");
  for (const file of visit.files.filter(file => file.status === "stored" || file.status === "uploading")) {
    await removeStored(file.storageKey, file.uploadId);
    await db.clipFile.update({ where: { id: file.id }, data: { status: file.status === "stored" ? "fetched" : "cancelled", uploadId: null } });
  }
  await db.clipVisit.update({ where: { id }, data: { fetchedAt: new Date(), clientHash: null } });
  return { acknowledged: true };
}

/**
 * Drops uploads given up for a day, files nobody fetched within 30 days, and the
 * details of visits older than that. The bucket's own 30-day rule is the backstop.
 */
export async function purgeClips(now = Date.now()) {
  const result = { unfinished: 0, uncollected: 0, visits: 0 };
  if (!clipStorageConfig()) return result;
  const expired = new Date(now - CLIP_RETENTION_MS);
  const files = await db.clipFile.findMany({
    where: { OR: [{ status: "uploading", visit: { createdAt: { lt: new Date(now - UNFINISHED_MS) } } }, { status: "stored", visit: { createdAt: { lt: expired } } }] },
    take: 200,
  });
  for (const file of files) {
    const claimed = await db.clipFile.updateMany({ where: { id: file.id, status: file.status }, data: { status: "cancelled" } });
    if (!claimed.count) continue;
    try { await removeStored(file.storageKey, file.uploadId); }
    catch (error) { await db.clipFile.updateMany({ where: { id: file.id, status: "cancelled" }, data: { status: file.status } }); throw error; }
    if (file.status === "stored") result.uncollected++; else result.unfinished++;
  }
  result.visits = (await db.clipVisit.deleteMany({ where: { createdAt: { lt: expired }, files: { none: { status: { in: ["uploading", "stored"] } } } } })).count;
  return result;
}

let lastPurge = 0;
/** At most once an hour per process, without holding up the caller. */
export function purgeClipsSoon(now = Date.now()): void {
  if (now - lastPurge < 3_600_000) return;
  lastPurge = now;
  purgeClips(now).catch(() => {
    lastPurge = 0;
    console.error(JSON.stringify({ kind: "agency_clips_purge_failed", at: new Date(now).toISOString() }));
  });
}

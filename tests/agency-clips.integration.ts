import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { bangkokDate, CLIP_PART_BYTES, MB, type ClipVisitInput } from "@/lib/agency/clips-contract";
import { CLIP_RETENTION_MS, createClipVisit, MAX_DAILY_VISITS_PER_ADDRESS, MAX_STORED_CLIP_BYTES, pendingClipVisits, purgeClips, UNFINISHED_MS } from "@/lib/agency/clips";
import { InquiryError } from "@/lib/agency/inquiry-contract";
import { GET, POST } from "@/app/api/agency/clips/route";
import { POST as PARTS } from "@/app/api/agency/clips/[id]/files/[fileId]/parts/route";
import { POST as COMPLETE } from "@/app/api/agency/clips/[id]/files/[fileId]/complete/route";
import { POST as CANCEL } from "@/app/api/agency/clips/[id]/files/[fileId]/cancel/route";
import { POST as ACK } from "@/app/api/agency/clips/[id]/ack/route";
import { POST as PURGE } from "@/app/api/agency/clips/purge/route";
import { startFakeR2 } from "./support/fake-r2";

const url = new URL(process.env.DATABASE_URL || "");
const local = url.port === "55439" && url.pathname === "/agency_test";
const ci = process.env.CI === "true" && url.port === "5432" && url.pathname === "/brightears_ci";
if (url.hostname !== "127.0.0.1" || !(local || ci)) throw Error("Isolated agency test database required");

const site = "https://brightears.io";
const code = "fixture-code-1234";
Object.assign(process.env, {
  APP_URL: site, AGENCY_INQUIRY_TOKEN: "fixture-inquiry-token-with-at-least-32-characters", CLIPS_UPLOAD_CODE: code,
  CLIPS_R2_ACCOUNT_ID: "fixture", CLIPS_R2_BUCKET: "fixture-clips", CLIPS_R2_ACCESS_KEY_ID: "fixture-key", CLIPS_R2_SECRET_ACCESS_KEY: "fixture-secret",
});
const worker = { authorization: `Bearer ${process.env.AGENCY_INQUIRY_TOKEN}` };
const json = { "content-type": "application/json" };
const mov = (size: number) => { const b = Buffer.alloc(size, 7); b.write("\0\0\0\x14ftypqt  ", 0, "latin1"); return b; };
const isError = (status: number, name: string) => (error: unknown) => error instanceof InquiryError && error.status === status && error.code === name;

type Plan = { id: string; files: { id: string; partSize: number; parts: number; status: string }[] };
const input = (files: { name: string; size: number }[], key: string = randomUUID()): ClipVisitInput =>
  ({ code, key, locale: "en", details: { djName: "DJ Fixture", venue: "Test Bar", playedOn: bangkokDate(), note: "", consent: true }, files });
const file = (id: string, fileId: string) => ({ params: Promise.resolve({ id, fileId }) });
const req = (key: string, body?: unknown, extra: Record<string, string> = {}) =>
  new Request(`${site}/x`, { method: "POST", headers: { "x-clip-key": key, ...json, ...extra }, body: body === undefined ? undefined : JSON.stringify(body) });

async function main() {
  const r2 = await startFakeR2({ bucket: "fixture-clips", accessKeyId: "fixture-key", secretAccessKey: "fixture-secret", origins: [site] });
  process.env.CLIPS_R2_TEST_ENDPOINT = r2.endpoint;
  const links = async (plan: Plan, key: string, n = 0) => {
    const f = plan.files[n];
    const answer = await PARTS(req(key, { parts: Array.from({ length: f.parts }, (_, i) => i + 1) }), file(plan.id, f.id));
    assert.equal(answer.status, 200);
    return ((await answer.json()) as { urls: { part: number; url: string }[] }).urls;
  };
  const put = (u: { part: number; url: string }, body: Buffer) => fetch(u.url, { method: "PUT", body: new Uint8Array(body.subarray((u.part - 1) * CLIP_PART_BYTES, u.part * CLIP_PART_BYTES)) });
  const upload = async (bytes: Buffer, name = "IMG_1.MOV") => {
    const key = randomUUID(), plan = await createClipVisit(input([{ name, size: bytes.length }], key), "fixture-upload") as Plan;
    for (const u of await links(plan, key)) assert.equal((await put(u, bytes)).status, 200);
    return { key, plan, done: await COMPLETE(req(key), file(plan.id, plan.files[0].id)) };
  };
  try {
    await db.clipVisit.deleteMany();

    // The link's code, the site's own origin, and no foreign caller.
    const post = (body: unknown, headers: Record<string, string> = {}) => POST(new Request(`${site}/x`, { method: "POST", headers: { ...json, ...headers }, body: JSON.stringify(body) }));
    assert.equal((await post({ ...input([{ name: "a", size: 5 }]), code: "wrong-code-1234" })).status, 403);
    assert.equal((await post(input([{ name: "a", size: 5 }]), { origin: "https://elsewhere.example" })).status, 403);
    assert.equal((await post({ ...input([{ name: "a", size: 5 }]), files: [] })).status, 400);
    assert.equal(await db.clipVisit.count(), 0);

    // A lost answer: the same request gives the same visit; a changed one is refused.
    const same = input([{ name: "a.mov", size: 5 }]);
    const twice = await Promise.all(Array.from({ length: 4 }, () => createClipVisit(same, "fixture-same")));
    assert.equal(new Set(twice.map(p => p.id)).size, 1);
    await assert.rejects(createClipVisit({ ...same, files: [{ name: "a.mov", size: 6 }] }, "fixture-same"), isError(409, "submission_changed"));
    assert.equal((await CANCEL(req(same.key), file(twice[0].id, twice[0].files[0].id))).status, 200);

    // A video in parts, one of them missing at first.
    const movie = mov(2 * CLIP_PART_BYTES + 12345), key = randomUUID();
    const plan = await createClipVisit(input([{ name: "IMG_0001.MOV", size: movie.length }], key), "fixture-one") as Plan, clip = plan.files[0];
    assert.equal(clip.parts, 3);
    const urls = await links(plan, key);
    assert.equal((await PARTS(req(randomUUID(), { parts: [1] }), file(plan.id, clip.id))).status, 404, "another visitor's key");
    assert.equal((await PARTS(req(key, { parts: [4] }), file(plan.id, clip.id))).status, 400);
    assert.ok([403, 0].includes((await fetch(urls[0].url, { method: "PUT", body: new Uint8Array(CLIP_PART_BYTES + 1) }).catch(() => ({ status: 0 }))).status), "a longer part than signed");
    assert.equal((await fetch(urls[0].url.replace("partNumber=1", "partNumber=9"), { method: "PUT", body: new Uint8Array(CLIP_PART_BYTES) })).status, 403);
    assert.equal((await put(urls[0], movie)).status, 200); assert.equal((await put(urls[2], movie)).status, 200);
    assert.deepEqual(await (await COMPLETE(req(key), file(plan.id, clip.id))).json(), { status: "missing", parts: [2] });
    assert.equal((await pendingClipVisits()).visits.length, 0); assert.equal((await pendingClipVisits()).uploading, 1);
    assert.equal((await put(urls[1], movie)).status, 200);
    for (let i = 0; i < 2; i++) assert.deepEqual(await (await COMPLETE(req(key), file(plan.id, clip.id))).json(), { status: "stored" });

    // The finish reached storage but its answer was lost: the stored object decides.
    const lost = await upload(mov(3000));
    const row = await db.clipFile.findUniqueOrThrow({ where: { id: lost.plan.files[0].id } });
    await db.clipFile.update({ where: { id: row.id }, data: { status: "uploading", uploadId: randomUUID(), etag: null, contentType: null } });
    assert.deepEqual(await (await COMPLETE(req(lost.key), file(lost.plan.id, row.id))).json(), { status: "stored" });
    assert.equal((await db.clipFile.findUniqueOrThrow({ where: { id: row.id } })).etag, row.etag);

    // Not a video or photo: refused by content and deleted, whatever its name says.
    const fake = await upload(Buffer.from("<html>not a video</html>"), "party.mov");
    assert.equal(fake.done.status, 415);
    assert.equal(r2.objects.size, 2);

    // Only the Mac command sees the files, and the bucket itself is closed.
    assert.equal((await GET(new Request(`${site}/x`))).status, 401);
    const queue = await (await GET(new Request(`${site}/x`, { headers: worker }))).json();
    assert.equal(queue.visits.length, 2);
    const mine = queue.visits.find((v: { id: string }) => v.id === plan.id);
    assert.equal(mine.files[0].contentType, "video/quicktime");
    assert.equal(JSON.stringify(queue).includes("clientHash") || JSON.stringify(queue).includes("keyHash"), false);
    const got = Buffer.from(await (await fetch(mine.files[0].url)).arrayBuffer());
    assert.equal(createHash("sha256").update(got).digest("hex"), createHash("sha256").update(movie).digest("hex"));
    assert.equal((await fetch(mine.files[0].url.split("?")[0])).status, 403, "no address without a signature");

    // Deleted online only when every file is named with the right checksum.
    const ack = (id: string, files: unknown, headers: Record<string, string> = worker) => ACK(new Request(`${site}/x`, { method: "POST", headers: { ...json, ...headers }, body: JSON.stringify({ files }) }), { params: Promise.resolve({ id }) });
    assert.equal((await ack(plan.id, [{ id: clip.id, etag: mine.files[0].etag }], {})).status, 401);
    assert.equal((await ack(plan.id, [{ id: clip.id, etag: "wrong" }])).status, 409);
    assert.equal(r2.objects.size, 2);
    for (let i = 0; i < 2; i++) assert.equal((await ack(plan.id, [{ id: clip.id, etag: mine.files[0].etag }])).status, 200);
    assert.equal(r2.objects.size, 1);
    assert.equal((await db.clipVisit.findUniqueOrThrow({ where: { id: plan.id } })).clientHash, null);

    // Given up for a day: the stored part of the visit is offered, the rest is dropped.
    const halfKey = randomUUID(), half = await createClipVisit(input([{ name: "a.mov", size: 2000 }, { name: "b.mov", size: 2000 }], halfKey), "fixture-half") as Plan;
    await put((await links(half, halfKey, 0))[0], mov(2000)); await COMPLETE(req(halfKey), file(half.id, half.files[0].id));
    await links(half, halfKey, 1);
    assert.equal(r2.uploads.size, 1);
    const later = Date.now() + UNFINISHED_MS + 60_000;
    assert.ok(!(await pendingClipVisits()).visits.some(v => v.id === half.id));
    assert.deepEqual((await pendingClipVisits(later)).visits.find(v => v.id === half.id)?.files.map(f => f.name), ["a.mov"]);
    assert.deepEqual(await purgeClips(later), { unfinished: 1, uncollected: 0, visits: 0 });
    assert.equal(r2.uploads.size, 0); assert.equal(r2.objects.size, 2);

    // Nobody fetched for 30 days: files and details go.
    const swept = await purgeClips(Date.now() + CLIP_RETENTION_MS + 60_000);
    assert.equal(swept.uncollected, 2); assert.equal(r2.objects.size, 0); assert.equal(await db.clipVisit.count(), 0);
    assert.equal((await PURGE(new Request(`${site}/x`, { method: "POST" }))).status, 401);

    // Limits: per address and day, and the total held online.
    for (let i = 0; i < MAX_DAILY_VISITS_PER_ADDRESS; i++) await createClipVisit(input([{ name: "a.mov", size: 5 }]), "fixture-busy");
    await assert.rejects(createClipVisit(input([{ name: "a.mov", size: 5 }]), "fixture-busy"), isError(429, "try_later"));
    await createClipVisit(input([{ name: "a.mov", size: 5 }]), "fixture-other");
    await db.clipVisit.deleteMany();
    const old = await db.clipVisit.create({ data: { keyHash: "x", requestHash: "x", locale: "en", djName: "x", venue: "x", playedOn: bangkokDate(), consentVersion: "x", createdAt: new Date(Date.now() - 2 * 86_400_000),
      files: { create: Array.from({ length: 30 }, (_, position) => ({ position, name: "x", byteSize: 1024 * MB, partSize: CLIP_PART_BYTES, storageKey: `x${position}`, status: "stored" })) } } });
    assert.equal(30 * 1024 * MB, MAX_STORED_CLIP_BYTES);
    await assert.rejects(createClipVisit(input([{ name: "a.mov", size: 5 }]), "fixture-full"), isError(503, "storage_full"));
    await db.clipVisit.delete({ where: { id: old.id } });
    console.log("agency clips integration: passed");
  } finally { await db.clipVisit.deleteMany(); await db.$disconnect(); await r2.stop(); }
}
main().catch(error => { console.error(error); process.exit(1); });

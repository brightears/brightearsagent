import {
  AbortMultipartUploadCommand, CompleteMultipartUploadCommand, CreateMultipartUploadCommand, DeleteObjectCommand,
  GetObjectCommand, HeadObjectCommand, ListPartsCommand, S3Client, UploadPartCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Private storage for the DJs' raw clips. They can show guests' faces, so this
// is a bucket of its own with its own key, never the public photo bucket of
// lib/uploads/r2.ts. Everything stays off until all four values are set.
type Config = { endpoint: string; bucket: string; accessKeyId: string; secretAccessKey: string };

export function clipStorageConfig(env: Record<string, string | undefined> = process.env): Config | null {
  const read = (key: string) => env[key]?.trim() ?? "";
  const account = read("CLIPS_R2_ACCOUNT_ID"), bucket = read("CLIPS_R2_BUCKET");
  const accessKeyId = read("CLIPS_R2_ACCESS_KEY_ID"), secretAccessKey = read("CLIPS_R2_SECRET_ACCESS_KEY");
  if (!account || !bucket || !accessKeyId || !secretAccessKey) return null;
  if (bucket === read("R2_BUCKET")) return null; // that bucket has a public address
  // Test storage on this computer only; any other override is ignored.
  const local = read("CLIPS_R2_TEST_ENDPOINT");
  const endpoint = /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(local) ? local : `https://${account}.r2.cloudflarestorage.com`;
  return { endpoint, bucket, accessKeyId, secretAccessKey };
}

let cached: { key: string; client: S3Client } | null = null;
function storage(): { client: S3Client; Bucket: string } {
  const config = clipStorageConfig();
  if (!config) throw new Error("clip_storage_not_configured");
  const key = JSON.stringify(config);
  if (cached?.key !== key) cached = { key, client: new S3Client({
    region: "auto", endpoint: config.endpoint, forcePathStyle: true,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    // The SDK otherwise signs a checksum of an empty body into upload links, and the phone's upload is refused.
    requestChecksumCalculation: "WHEN_REQUIRED", responseChecksumValidation: "WHEN_REQUIRED",
  }) };
  return { client: cached.client, Bucket: config.bucket };
}

const missing = (error: unknown) => {
  const e = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  return e?.name === "NoSuchUpload" || e?.name === "NoSuchKey" || e?.name === "NotFound" || e?.$metadata?.httpStatusCode === 404;
};

export async function startUpload(Key: string): Promise<string> {
  const { client, Bucket } = storage();
  const { UploadId } = await client.send(new CreateMultipartUploadCommand({ Bucket, Key, ContentType: "application/octet-stream" }));
  if (!UploadId) throw new Error("no_upload_id");
  return UploadId;
}

/** A link for one part. The exact length is signed, so storage refuses anything longer. */
export async function partUrl(Key: string, UploadId: string, PartNumber: number, ContentLength: number): Promise<string> {
  const { client, Bucket } = storage();
  return getSignedUrl(client, new UploadPartCommand({ Bucket, Key, UploadId, PartNumber, ContentLength }),
    { expiresIn: 3600, signableHeaders: new Set(["host", "content-length"]) });
}

/** The parts storage holds, or null when the upload is finished or gone. */
export async function storedParts(Key: string, UploadId: string): Promise<{ part: number; etag: string; bytes: number }[] | null> {
  const { client, Bucket } = storage();
  const parts: { part: number; etag: string; bytes: number }[] = [];
  let PartNumberMarker: string | undefined;
  try {
    for (;;) {
      const page = await client.send(new ListPartsCommand({ Bucket, Key, UploadId, PartNumberMarker }));
      for (const p of page.Parts ?? []) parts.push({ part: p.PartNumber!, etag: p.ETag!, bytes: p.Size ?? 0 });
      if (!page.IsTruncated || !page.NextPartNumberMarker) return parts;
      PartNumberMarker = page.NextPartNumberMarker;
    }
  } catch (error) { if (missing(error)) return null; throw error; }
}

export async function finishUpload(Key: string, UploadId: string, parts: { part: number; etag: string }[]): Promise<void> {
  const { client, Bucket } = storage();
  await client.send(new CompleteMultipartUploadCommand({ Bucket, Key, UploadId, MultipartUpload: { Parts: parts.map(p => ({ PartNumber: p.part, ETag: p.etag })) } }));
}

export async function storedObject(Key: string): Promise<{ bytes: number; etag: string } | null> {
  const { client, Bucket } = storage();
  try {
    const head = await client.send(new HeadObjectCommand({ Bucket, Key }));
    return { bytes: head.ContentLength ?? 0, etag: (head.ETag ?? "").replaceAll('"', "") };
  } catch (error) { if (missing(error)) return null; throw error; }
}

export async function firstBytes(Key: string): Promise<Uint8Array> {
  const { client, Bucket } = storage();
  const object = await client.send(new GetObjectCommand({ Bucket, Key, Range: "bytes=0-63" }));
  return object.Body!.transformToByteArray();
}

export async function downloadUrl(Key: string): Promise<string> {
  const { client, Bucket } = storage();
  return getSignedUrl(client, new GetObjectCommand({ Bucket, Key }), { expiresIn: 6 * 3600 });
}

/** Removes a file and any unfinished upload of it. Safe to repeat. */
export async function removeStored(Key: string, UploadId: string | null): Promise<void> {
  const { client, Bucket } = storage();
  if (UploadId) {
    try { await client.send(new AbortMultipartUploadCommand({ Bucket, Key, UploadId })); }
    catch (error) { if (!missing(error)) throw error; }
  }
  await client.send(new DeleteObjectCommand({ Bucket, Key }));
}

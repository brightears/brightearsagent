// A private S3-style bucket on this computer, for the clip upload tests.
// It checks signatures with its own code (not the AWS SDK) and enforces the
// R2 rules the feature depends on: private by default, signed length, parts of
// equal size and at least 5 MB, and the CORS policy in docs/clips-bucket-cors.json.
import { createHash, createHmac, randomUUID } from "node:crypto";
import { createReadStream, createWriteStream, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { pipeline } from "node:stream/promises";

type Options = { port?: number; bucket: string; accessKeyId: string; secretAccessKey: string; origins: string[]; dir?: string };
type Part = { etag: string; bytes: number; file: string };
const enc = (value: string) => encodeURIComponent(value).replace(/[!'()*]/g, ch => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`);
const hmac = (key: string | Buffer, value: string) => createHmac("sha256", key).update(value).digest();

export async function startFakeR2(options: Options) {
  const dir = options.dir ?? mkdtempSync(path.join(tmpdir(), "fake-r2-"));
  mkdirSync(dir, { recursive: true });
  const uploads = new Map<string, { key: string; parts: Map<number, Part> }>();
  const objects = new Map<string, { etag: string; bytes: number; file: string }>();
  const cors = JSON.parse(readFileSync(path.join(__dirname, "../../docs/clips-bucket-cors.json"), "utf8"))[0] as { AllowedMethods: string[]; AllowedHeaders: string[] };
  /** Tests can break the connection of the next part uploads. */
  const state = { dropParts: 0, puts: 0, slowMs: 0 };

  function signed(req: IncomingMessage, url: URL): boolean {
    const query = url.searchParams, presigned = query.has("X-Amz-Signature");
    const header = /Credential=([^,]+), ?SignedHeaders=([^,]+), ?Signature=(\w+)/.exec(req.headers.authorization ?? "");
    if (!presigned && !header) return false;
    const [accessKey, day, region, service] = (presigned ? query.get("X-Amz-Credential")! : header![1]).split("/");
    const names = (presigned ? query.get("X-Amz-SignedHeaders")! : header![2]).split(";");
    const signature = presigned ? query.get("X-Amz-Signature")! : header![3];
    const at = presigned ? query.get("X-Amz-Date")! : String(req.headers["x-amz-date"]);
    if (accessKey !== options.accessKeyId) return false;
    if (presigned) {
      const start = Date.parse(at.replace(/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/, "$1-$2-$3T$4:$5:$6Z"));
      if (Date.now() > start + Number(query.get("X-Amz-Expires")) * 1000) return false;
    }
    const canonicalQuery = [...query].filter(([key]) => key !== "X-Amz-Signature").map(([key, value]) => `${enc(key)}=${enc(value)}`).sort().join("&");
    const canonical = [req.method, url.pathname, canonicalQuery, ...names.map(name => `${name}:${String(req.headers[name] ?? "").trim()}`), "", names.join(";"),
      presigned ? "UNSIGNED-PAYLOAD" : String(req.headers["x-amz-content-sha256"])].join("\n");
    const scope = [day, region, service, "aws4_request"].join("/");
    const key = hmac(hmac(hmac(hmac(`AWS4${options.secretAccessKey}`, day), region), service), "aws4_request");
    return hmac(key, ["AWS4-HMAC-SHA256", at, scope, createHash("sha256").update(canonical).digest("hex")].join("\n")).toString("hex") === signature;
  }

  const fail = (req: IncomingMessage, res: ServerResponse, status: number, code: string) => {
    req.resume();
    res.writeHead(status, { "content-type": "application/xml" }).end(req.method === "HEAD" ? undefined : `<?xml version="1.0"?><Error><Code>${code}</Code><Message>${code}</Message></Error>`);
  };
  const xml = (res: ServerResponse, body: string) => res.writeHead(200, { "content-type": "application/xml" }).end(`<?xml version="1.0" encoding="UTF-8"?>${body}`);

  async function handle(req: IncomingMessage, res: ServerResponse) {
    const url = new URL(req.url!, `http://${req.headers.host}`), query = url.searchParams;
    const origin = req.headers.origin;
    if (origin && options.origins.includes(origin)) res.setHeader("access-control-allow-origin", origin);
    if (req.method === "OPTIONS") {
      const wanted = String(req.headers["access-control-request-headers"] ?? "").split(",").map(name => name.trim().toLowerCase()).filter(Boolean);
      const ok = origin && options.origins.includes(origin) && cors.AllowedMethods.includes(String(req.headers["access-control-request-method"])) &&
        wanted.every(name => cors.AllowedHeaders.some(allowed => allowed.toLowerCase() === name));
      return void res.writeHead(ok ? 204 : 403, ok ? { "access-control-allow-methods": cors.AllowedMethods.join(","), "access-control-allow-headers": cors.AllowedHeaders.join(",") } : {}).end();
    }
    if (!signed(req, url)) return fail(req, res, 403, "SignatureDoesNotMatch");
    const [, bucket, ...rest] = url.pathname.split("/"), key = decodeURIComponent(rest.join("/"));
    if (bucket !== options.bucket) return fail(req, res, 404, "NoSuchBucket");
    const upload = uploads.get(query.get("uploadId") ?? "");
    if (req.method === "POST" && query.has("uploads")) {
      const id = randomUUID(); uploads.set(id, { key, parts: new Map() }); req.resume();
      return xml(res, `<InitiateMultipartUploadResult><Bucket>${bucket}</Bucket><Key>${key}</Key><UploadId>${id}</UploadId></InitiateMultipartUploadResult>`);
    }
    if (query.has("uploadId") && (!upload || upload.key !== key)) return fail(req, res, 404, "NoSuchUpload");
    if (req.method === "PUT" && upload) {
      state.puts++;
      if (state.dropParts > 0) { state.dropParts--; return void req.once("data", () => req.socket.destroy()); }
      if (state.slowMs) await new Promise(resolve => setTimeout(resolve, state.slowMs));
      const file = path.join(dir, randomUUID()), hash = createHash("md5");
      req.on("data", chunk => hash.update(chunk));
      await pipeline(req, createWriteStream(file));
      const etag = hash.digest("hex");
      upload.parts.set(Number(query.get("partNumber")), { etag, bytes: statSync(file).size, file });
      return void res.writeHead(200, { etag: `"${etag}"` }).end();
    }
    if (req.method === "GET" && upload) {
      const parts = [...upload.parts].sort(([a], [b]) => a - b).filter(([n]) => n > Number(query.get("part-number-marker") ?? 0));
      const page = parts.slice(0, 50); // small pages, so paging is exercised
      return xml(res, `<ListPartsResult><IsTruncated>${parts.length > page.length}</IsTruncated><NextPartNumberMarker>${page.at(-1)?.[0] ?? 0}</NextPartNumberMarker>${page.map(([n, p]) => `<Part><PartNumber>${n}</PartNumber><ETag>&quot;${p.etag}&quot;</ETag><Size>${p.bytes}</Size></Part>`).join("")}</ListPartsResult>`);
    }
    if (req.method === "POST" && upload) {
      let body = ""; for await (const chunk of req) body += chunk;
      const wanted = [...body.matchAll(/<Part>(.*?)<\/Part>/gs)].map(([, part]) => ({ n: Number(/<PartNumber>(\d+)/.exec(part)![1]), etag: /<ETag>(?:&quot;|")?(\w+)/.exec(part)![1] }));
      const parts = wanted.map(w => upload.parts.get(w.n));
      if (!parts.length || parts.some((p, i) => !p || p.etag !== wanted[i].etag)) return fail(req, res, 400, "InvalidPart");
      if (parts.slice(0, -1).some(p => p!.bytes < 5 * 1024 * 1024 || p!.bytes !== parts[0]!.bytes)) return fail(req, res, 400, "EntityTooSmall");
      const file = path.join(dir, randomUUID());
      for (const p of parts) { await pipeline(createReadStream(p!.file), createWriteStream(file, { flags: "a" })); rmSync(p!.file); }
      const etag = `${createHash("md5").update(Buffer.concat(parts.map(p => Buffer.from(p!.etag, "hex")))).digest("hex")}-${parts.length}`;
      objects.set(key, { etag, bytes: statSync(file).size, file }); uploads.delete(query.get("uploadId")!);
      return xml(res, `<CompleteMultipartUploadResult><ETag>&quot;${etag}&quot;</ETag></CompleteMultipartUploadResult>`);
    }
    if (req.method === "DELETE") {
      if (upload) { for (const p of upload.parts.values()) rmSync(p.file, { force: true }); uploads.delete(query.get("uploadId")!); }
      else { const object = objects.get(key); if (object) rmSync(object.file, { force: true }); objects.delete(key); }
      return void res.writeHead(204).end();
    }
    const object = objects.get(key);
    if (!object) return fail(req, res, 404, "NoSuchKey");
    const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
    const from = range ? Number(range[1]) : 0, to = Math.min(object.bytes - 1, range?.[2] ? Number(range[2]) : object.bytes - 1);
    res.writeHead(range ? 206 : 200, { etag: `"${object.etag}"`, "content-length": to - from + 1, ...(range ? { "content-range": `bytes ${from}-${to}/${object.bytes}` } : {}) });
    if (req.method === "HEAD") return void res.end();
    await pipeline(createReadStream(object.file, { start: from, end: to }), res);
  }
  const server = createServer((req, res) => { handle(req, res).catch(() => res.destroy()); });
  await new Promise<void>(resolve => server.listen(options.port ?? 0, "127.0.0.1", resolve));
  return {
    endpoint: `http://127.0.0.1:${(server.address() as { port: number }).port}`, state, objects, uploads,
    stop: async () => { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); rmSync(dir, { recursive: true, force: true }); },
  };
}

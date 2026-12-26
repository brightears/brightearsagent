import { existsSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  bangkokDate, CLIP_PART_BYTES, clipVisitSchema, MAX_CLIP_BYTES, MB, partBytes, partCount, sniffClipType, validPlayedOn,
} from "@/lib/agency/clips-contract";
import { clipStorageConfig } from "@/lib/agency/clips-storage";
import { CLIP_RETENTION_MS, clipCodeValid, clipsReady } from "@/lib/agency/clips";
import { RETRY_WAITS, uploadClip, UploadError, type UploadDeps } from "@/lib/agency/clips-upload";
import { ClipUploadForm } from "@/components/clip-upload-form";
import robots from "@/app/robots";

const env = { CLIPS_R2_ACCOUNT_ID: "a1", CLIPS_R2_ACCESS_KEY_ID: "k", CLIPS_R2_SECRET_ACCESS_KEY: "s", CLIPS_R2_BUCKET: "private-clips" };
afterEach(() => vi.unstubAllEnvs());

const bytes = (...parts: (string | number[])[]) => new Uint8Array(parts.flatMap(part => typeof part === "string" ? [...part].map(ch => ch.charCodeAt(0)) : part));
const visit = (patch: object = {}) => ({
  code: "x", key: crypto.randomUUID(), locale: "en", details: { djName: "DJ Test", venue: "Test Bar", playedOn: bangkokDate(), note: "", consent: true },
  files: [{ name: "a.mov", size: 100 }], ...patch,
});

describe("what the page accepts", () => {
  it("knows the file by its first bytes, not its name", () => {
    expect(sniffClipType(bytes([0, 0, 0, 20], "ftypqt  "))).toBe("video/quicktime");
    expect(sniffClipType(bytes([0, 0, 0, 8], "wide"))).toBe("video/quicktime");
    expect(sniffClipType(bytes([0, 0, 0, 24], "ftypmp42"))).toBe("video/mp4");
    expect(sniffClipType(bytes([0, 0, 0, 24], "ftypheic"))).toBe("image/heic");
    expect(sniffClipType(bytes([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffClipType(bytes([0x89], "PNG", [13, 10, 26, 10]))).toBe("image/png");
    for (const bad of [bytes("<svg xmlns="), bytes("%PDF-1.7"), bytes("PK", [3, 4]), bytes([0, 0, 0, 20], "ftypcrx "), bytes([])]) expect(sniffClipType(bad)).toBeNull();
  });
  it("limits size, number of files, dates and consent", () => {
    const ok = (patch: object) => clipVisitSchema.safeParse(visit(patch)).success;
    expect(ok({})).toBe(true);
    expect(ok({ files: [{ name: "a.mov", size: MAX_CLIP_BYTES }] })).toBe(true);
    expect(ok({ files: [{ name: "a.mov", size: MAX_CLIP_BYTES + 1 }] })).toBe(false);
    expect(ok({ files: Array(3).fill({ name: "a.mov", size: MAX_CLIP_BYTES }) })).toBe(true);
    expect(ok({ files: Array(4).fill({ name: "a.mov", size: MAX_CLIP_BYTES }) })).toBe(false);
    expect(ok({ files: Array(13).fill({ name: "a.mov", size: 1 }) })).toBe(false);
    expect(ok({ files: [] })).toBe(false);
    expect(ok({ details: { ...visit().details, consent: false } })).toBe(false);
    expect(ok({ details: { ...visit().details, djName: "  " } })).toBe(false);
  });
  it("takes Bangkok dates up to today", () => {
    const now = new Date("2026-12-31T18:30:00Z"); // 01:30 on 1 January in Bangkok
    expect(bangkokDate(now)).toBe("2027-01-01");
    expect(validPlayedOn("2027-01-01", now)).toBe(true);
    expect(validPlayedOn("2027-01-02", now)).toBe(false);
    expect(validPlayedOn("2025-02-01", now)).toBe(false);
    expect(validPlayedOn("2026-02-30", now)).toBe(false);
  });
  it("cuts 1 GB into equal parts and a last rest", () => {
    expect(partCount(MAX_CLIP_BYTES)).toBe(128);
    expect(partCount(CLIP_PART_BYTES + 1)).toBe(2);
    expect(partBytes(2, CLIP_PART_BYTES + 1)).toBe(1);
    expect(CLIP_PART_BYTES).toBeGreaterThanOrEqual(5 * MB);
  });
});

describe("private storage", () => {
  it("stays off until everything is set, and never uses the public photo bucket", () => {
    expect(clipStorageConfig(env)?.endpoint).toBe("https://a1.r2.cloudflarestorage.com");
    for (const key of Object.keys(env)) expect(clipStorageConfig({ ...env, [key]: "" })).toBeNull();
    expect(clipStorageConfig({ ...env, R2_BUCKET: "private-clips" })).toBeNull();
  });
  it("lets only this computer stand in for R2", () => {
    expect(clipStorageConfig({ ...env, CLIPS_R2_TEST_ENDPOINT: "http://127.0.0.1:9000" })?.endpoint).toBe("http://127.0.0.1:9000");
    for (const bad of ["https://evil.example", "http://127.0.0.1.evil.example:80", "http://127.0.0.1:80/x"])
      expect(clipStorageConfig({ ...env, CLIPS_R2_TEST_ENDPOINT: bad })?.endpoint).toBe("https://a1.r2.cloudflarestorage.com");
  });
  it("opens only with the full code", () => {
    vi.stubEnv("AGENCY_INQUIRY_TOKEN", "t".repeat(32));
    for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value);
    vi.stubEnv("CLIPS_UPLOAD_CODE", "short");
    expect(clipsReady()).toBe(false);
    vi.stubEnv("CLIPS_UPLOAD_CODE", "fixture-code-1234");
    expect(clipCodeValid("fixture-code-1234")).toBe(true);
    for (const bad of ["", "fixture-code-123", "fixture-code-12345", "FIXTURE-CODE-1234"]) expect(clipCodeValid(bad)).toBe(false);
  });
});

describe("uploading over a bad connection", () => {
  const source = new Blob([new Uint8Array(2 * CLIP_PART_BYTES + 5)]);
  const plan = { visitId: "v", key: "k", file: { id: "f", partSize: CLIP_PART_BYTES, parts: 3 } };
  function setup(put: (part: number, call: number) => number, complete: (call: number) => { status: number; body: Record<string, unknown> } = () => ({ status: 200, body: { status: "stored" } })) {
    const calls = { put: [] as number[], links: 0, complete: 0, waits: [] as number[] };
    const deps: UploadDeps = {
      put: async url => { const part = Number(url.split("#")[1]); calls.put.push(part); return put(part, calls.put.filter(p => p === part).length); },
      api: async (path, _key, body) => {
        if (path.endsWith("/complete")) return complete(++calls.complete);
        calls.links++;
        return { status: 200, body: { urls: (body as { parts: number[] }).parts.map(part => ({ part, url: `u${calls.links}#${part}` })) } };
      },
      wait: async ms => { calls.waits.push(ms); },
    };
    return { calls, deps };
  }
  const run = (deps: UploadDeps, done = new Set<number>(), onProgress: (n: number) => void = () => {}) => uploadClip(source, plan, done, onProgress, new AbortController().signal, deps);

  it("sends every part once and reports the full size", async () => {
    const { calls, deps } = setup(() => 200); let last = 0;
    await run(deps, new Set(), n => { last = n; });
    expect(calls.put.sort()).toEqual([1, 2, 3]); expect(last).toBe(source.size); expect(calls.waits).toEqual([]);
  });
  it("tries a dropped part again without repeating the others", async () => {
    const { calls, deps } = setup((part, call) => part === 2 && call < 4 ? 0 : 200);
    await run(deps);
    expect(calls.put.filter(p => p === 2)).toHaveLength(4); expect(calls.put.filter(p => p !== 2).sort()).toEqual([1, 3]);
    expect(calls.waits).toEqual(RETRY_WAITS.slice(0, 3));
  });
  it("gets a new link when the old one ran out", async () => {
    const { calls, deps } = setup((part, call) => part === 1 && call === 1 ? 403 : 200);
    await run(deps); expect(calls.links).toBe(2);
  });
  it("stops after about two minutes and goes on from there on Try again", async () => {
    let online = false; const { calls, deps } = setup(part => part === 3 && !online ? 0 : 200);
    const done = new Set<number>();
    await expect(run(deps, done)).rejects.toMatchObject({ kind: "connection" });
    expect([...done].sort()).toEqual([1, 2]);
    expect(RETRY_WAITS.reduce((a, b) => a + b)).toBeGreaterThan(90_000);
    online = true; calls.put.length = 0; await run(deps, done);
    expect(calls.put).toEqual([3]);
  });
  it("sends again what storage says is missing", async () => {
    const { calls, deps } = setup(() => 200, call => ({ status: 200, body: call === 1 ? { status: "missing", parts: [2] } : { status: "stored" } }));
    await run(deps); expect(calls.put.sort()).toEqual([1, 2, 2, 3]);
  });
  it("does not retry a file we cannot take", async () => {
    const { calls, deps } = setup(() => 200, () => ({ status: 415, body: {} }));
    await expect(run(deps)).rejects.toBeInstanceOf(UploadError); expect(calls.complete).toBe(1);
  });
});

describe("the page", () => {
  const html = (locale: "en" | "th") => renderToStaticMarkup(<ClipUploadForm code="x" locale={locale}/>);
  it("asks for the agreed details with the agreed consent, unticked", () => {
    expect(html("en")).toContain("I took these myself and Bright Ears may edit and post them. I can change my mind before a post goes online.");
    for (const locale of ["en", "th"] as const) { expect(html(locale)).toMatch(/type="file"[^>]*multiple/); expect(html(locale)).not.toMatch(/checked=""/); }
    expect(html("th")).toContain("ชื่อดีเจของคุณ");
  });
  it("tells iPhone users, and only them, how to send the original", () => {
    expect(html("en")).not.toContain("Format to Current");
    expect(renderToStaticMarkup(<ClipUploadForm code="x" locale="en" iphone/>)).toContain("set Format to Current");
  });
  it("leads to the privacy section, which states the same retention", () => {
    expect(html("en")).toContain('href="/privacy#dj-clips"');
    const policy = readFileSync("app/(marketing)/privacy/page.tsx", "utf8");
    expect(policy).toContain('id="dj-clips"');
    expect(policy).toContain(`within ${CLIP_RETENTION_MS / 86_400_000} days`);
  });
  it("is not named in the menu, the sitemap or robots.txt, and tells search engines to stay out", () => {
    for (const file of ["app/(marketing)/layout.tsx", "app/sitemap.ts", "components/agency-menu.tsx"]) expect(readFileSync(file, "utf8")).not.toContain("clips");
    vi.stubEnv("APP_URL", "https://brightears.io");
    expect(JSON.stringify(robots())).not.toContain("clips");
    expect(readFileSync("app/(marketing)/clips/[code]/page.tsx", "utf8")).toContain("index: false");
    expect(existsSync("app/(marketing)/clips/page.tsx")).toBe(false);
  });
});

import { MAX_PARTS_PER_REQUEST, partBytes } from "./clips-contract";

// The browser side of a large upload: small parts straight to storage, a few at
// a time, each tried again on its own when the connection drops. Kept apart
// from the page so it can be tested without a browser.
export type UploadPlan = { visitId: string; key: string; file: { id: string; partSize: number; parts: number } };
export type UploadDeps = {
  /** Sends one part. Resolves with the HTTP status, 0 when the connection failed or stalled. */
  put: (url: string, body: Blob, onProgress: (bytes: number) => void, signal: AbortSignal) => Promise<number>;
  api: (path: string, key: string, body?: unknown) => Promise<{ status: number; body: Record<string, unknown> }>;
  wait: (ms: number, signal: AbortSignal) => Promise<void>;
};
export class UploadError extends Error {
  constructor(public kind: "connection" | "type" | "gone" | "stopped") { super(kind); }
}

const PARALLEL = 3;
/** About two minutes of trying before the page shows a "Try again" button. */
export const RETRY_WAITS = [1000, 2000, 4000, 8000, 15_000, 20_000, 30_000, 30_000];

export async function uploadClip(source: Blob, plan: UploadPlan, done: Set<number>, onProgress: (bytes: number) => void, signal: AbortSignal, deps: UploadDeps): Promise<void> {
  const { file } = plan;
  const path = `/api/agency/clips/${plan.visitId}/files/${file.id}`;
  const size = (part: number) => partBytes(part, source.size, file.partSize);
  const moving = new Map<number, number>();
  const report = () => onProgress([...done].reduce((sum, part) => sum + size(part), 0) + [...moving.values()].reduce((a, b) => a + b, 0));

  /** Runs one step until it works, the waits run out, or it can never work. */
  async function retry<T>(step: () => Promise<T | undefined>): Promise<T> {
    for (let attempt = 0; ; attempt++) {
      if (signal.aborted) throw new UploadError("stopped");
      const result = await step();
      if (signal.aborted) throw new UploadError("stopped");
      if (result !== undefined) return result;
      if (attempt >= RETRY_WAITS.length) throw new UploadError("connection");
      await deps.wait(RETRY_WAITS[attempt], signal);
    }
  }
  const call = (action: string, body?: unknown) => retry(async () => {
    const answer = await deps.api(`${path}/${action}`, plan.key, body).catch(() => null);
    if (!answer || answer.status === 429 || answer.status >= 500) return undefined;
    if (answer.status === 415) throw new UploadError("type");
    if (answer.status !== 200) throw new UploadError("gone");
    return answer.body;
  });
  const links = async (parts: number[]) =>
    new Map(((await call("parts", { parts })).urls as { part: number; url: string }[]).map(entry => [entry.part, entry.url]));

  async function sendParts(parts: number[]) {
    for (let from = 0; from < parts.length; from += MAX_PARTS_PER_REQUEST) {
      const batch = parts.slice(from, from + MAX_PARTS_PER_REQUEST);
      const urls = await links(batch);
      const queue = [...batch];
      const worker = async () => {
        for (let part = queue.shift(); part !== undefined; part = queue.shift()) {
          const current = part, start = (current - 1) * file.partSize;
          await retry(async () => {
            const status = await deps.put(urls.get(current)!, source.slice(start, start + size(current)), bytes => { moving.set(current, bytes); report(); }, signal);
            moving.delete(current);
            if (status >= 200 && status < 300) { done.add(current); report(); return true; }
            report();
            // The link ran out while the phone was asleep: get a new one.
            if (status === 401 || status === 403) urls.set(current, (await links([current])).get(current)!);
            return undefined;
          });
        }
      };
      const results = await Promise.allSettled(Array.from({ length: Math.min(PARALLEL, batch.length) }, worker));
      const failed = results.find(result => result.status === "rejected");
      if (failed) throw failed.reason;
    }
  }

  await sendParts(Array.from({ length: file.parts }, (_, i) => i + 1).filter(part => !done.has(part)));
  // Storage has the last word on what arrived; send again whatever it does not hold.
  for (let round = 0; round < 3; round++) {
    const answer = await call("complete");
    if (answer.status === "stored") return;
    const gaps = answer.parts as number[];
    for (const part of gaps) done.delete(part);
    report();
    await sendParts(gaps);
  }
  throw new UploadError("connection");
}

/** One part over XMLHttpRequest: fetch cannot report upload progress on phones. */
export const putPart: UploadDeps["put"] = (url, body, onProgress, signal) => new Promise(resolve => {
  const request = new XMLHttpRequest();
  let stall: ReturnType<typeof setTimeout>;
  const stop = () => request.abort();
  const finish = (status: number) => { clearTimeout(stall); signal.removeEventListener("abort", stop); resolve(status); };
  const alive = () => { clearTimeout(stall); stall = setTimeout(stop, 45_000); };
  request.open("PUT", url);
  request.upload.onprogress = event => { alive(); onProgress(event.loaded); };
  request.onload = () => finish(request.status);
  request.onerror = request.onabort = () => finish(0);
  signal.addEventListener("abort", stop);
  if (signal.aborted) return finish(0);
  alive();
  request.send(body);
});

export const callApi: UploadDeps["api"] = async (path, key, body) => {
  const response = await fetch(path, {
    method: "POST", signal: AbortSignal.timeout(60_000),
    headers: { "x-clip-key": key, ...(body === undefined ? {} : { "content-type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json().catch(() => ({})) };
};

/** Waits, but goes on at once when the phone is back online. */
export const waitOnline: UploadDeps["wait"] = (ms, signal) => new Promise(resolve => {
  const go = () => { clearTimeout(timer); window.removeEventListener("online", go); signal.removeEventListener("abort", go); resolve(); };
  const timer = setTimeout(go, ms);
  window.addEventListener("online", go);
  signal.addEventListener("abort", go);
});

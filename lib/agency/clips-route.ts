import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { InquiryError } from "./inquiry-contract";

export const clipHeaders = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

export function clipFailure(error: unknown): NextResponse {
  const known = error instanceof InquiryError;
  // No names, links or storage error text in answers or logs.
  if (!known) console.error(JSON.stringify({ kind: "agency_clips_failed", at: new Date().toISOString() }));
  return NextResponse.json({ error: known ? error.code : "temporarily_unavailable" },
    { status: known ? error.status : 503, headers: { ...clipHeaders, ...(known && error.status === 429 ? { "Retry-After": "3600" } : {}) } });
}

export function requireSameOrigin(request: Request): void {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(process.env.APP_URL || request.url).origin) throw new InquiryError(403, "invalid_origin");
}

export type FileContext = { params: Promise<{ id: string; fileId: string }> };
/** Checks shared by the three per-file routes. A 3 GB visit needs about 40 calls; 600 an hour leaves room for retries. */
export async function fileRequest(request: Request, context: FileContext): Promise<{ id: string; fileId: string; key: string }> {
  requireSameOrigin(request);
  if (!rateLimit(`agency-clips-file:${clientIp(request)}`, 600, 3_600_000).ok) throw new InquiryError(429, "try_later");
  const { id, fileId } = await context.params;
  const parsed = z.object({ id: z.uuid(), fileId: z.uuid(), key: z.uuid() }).safeParse({ id, fileId, key: request.headers.get("x-clip-key") });
  if (!parsed.success) throw new InquiryError(404, "not_found");
  return parsed.data;
}

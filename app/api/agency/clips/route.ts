import { NextResponse } from "next/server";
import { boundedJson, InquiryError } from "@/lib/agency/inquiry-contract";
import { clipVisitSchema } from "@/lib/agency/clips-contract";
import { clipsWorkerAuthorized, createClipVisit, pendingClipVisits, purgeClipsSoon } from "@/lib/agency/clips";
import { clipFailure, clipHeaders, requireSameOrigin } from "@/lib/agency/clips-route";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Mac-side fetch command only. Never public. */
export async function GET(request: Request) {
  if (!clipsWorkerAuthorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: clipHeaders });
  try { return NextResponse.json(await pendingClipVisits(), { headers: clipHeaders }); }
  catch (error) { return clipFailure(error); }
}

/** Starts a visit: the details and the list of files. The files go straight to storage. */
export async function POST(request: Request) {
  try {
    requireSameOrigin(request);
    const ip = clientIp(request);
    if (!rateLimit(`agency-clips:${ip}`, 30, 3_600_000).ok) throw new InquiryError(429, "try_later");
    const parsed = clipVisitSchema.safeParse(await boundedJson(request, 16_384));
    if (!parsed.success) throw new InquiryError(400, "invalid_request");
    const visit = await createClipVisit(parsed.data, ip);
    purgeClipsSoon();
    return NextResponse.json(visit, { status: 201, headers: clipHeaders });
  } catch (error) { return clipFailure(error); }
}

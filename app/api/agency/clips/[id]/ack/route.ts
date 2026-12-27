import { NextResponse } from "next/server";
import { z } from "zod";
import { boundedJson, InquiryError } from "@/lib/agency/inquiry-contract";
import { acknowledgeClipVisit, clipsWorkerAuthorized } from "@/lib/agency/clips";
import { clipFailure, clipHeaders } from "@/lib/agency/clips-route";

/** The Mac holds every file of this visit: delete the online copies. */
export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!clipsWorkerAuthorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: clipHeaders });
  try {
    const { id } = await context.params;
    const body = z.object({ files: z.array(z.object({ id: z.uuid(), etag: z.string().min(1).max(80) }).strict()).min(1).max(20) }).strict().safeParse(await boundedJson(request, 8192));
    if (!z.uuid().safeParse(id).success || !body.success) throw new InquiryError(400, "invalid_request");
    return NextResponse.json(await acknowledgeClipVisit(id, body.data.files), { headers: clipHeaders });
  } catch (error) { return clipFailure(error); }
}

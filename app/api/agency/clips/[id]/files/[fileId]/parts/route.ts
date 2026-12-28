import { NextResponse } from "next/server";
import { z } from "zod";
import { boundedJson, InquiryError } from "@/lib/agency/inquiry-contract";
import { clipPartUrls } from "@/lib/agency/clips";
import { clipFailure, clipHeaders, fileRequest, type FileContext } from "@/lib/agency/clips-route";
import { MAX_PARTS_PER_REQUEST } from "@/lib/agency/clips-contract";

/** Links for the next parts of one file, valid for an hour. */
export async function POST(request: Request, context: FileContext) {
  try {
    const { id, fileId, key } = await fileRequest(request, context);
    const body = z.object({ parts: z.array(z.number().int()).min(1).max(MAX_PARTS_PER_REQUEST) }).strict().safeParse(await boundedJson(request, 1024));
    if (!body.success) throw new InquiryError(400, "invalid_request");
    return NextResponse.json(await clipPartUrls(id, fileId, key, body.data.parts), { headers: clipHeaders });
  } catch (error) { return clipFailure(error); }
}

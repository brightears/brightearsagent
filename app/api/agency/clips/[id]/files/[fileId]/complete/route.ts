import { NextResponse } from "next/server";
import { completeClipFile } from "@/lib/agency/clips";
import { clipFailure, clipHeaders, fileRequest, type FileContext } from "@/lib/agency/clips-route";

/** Joins the parts and checks size and type. Answers with the missing parts if some did not arrive. */
export async function POST(request: Request, context: FileContext) {
  try {
    const { id, fileId, key } = await fileRequest(request, context);
    return NextResponse.json(await completeClipFile(id, fileId, key), { headers: clipHeaders });
  } catch (error) { return clipFailure(error); }
}

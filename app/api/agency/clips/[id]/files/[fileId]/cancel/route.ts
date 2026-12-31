import { NextResponse } from "next/server";
import { cancelClipFile } from "@/lib/agency/clips";
import { clipFailure, clipHeaders, fileRequest, type FileContext } from "@/lib/agency/clips-route";

export async function POST(request: Request, context: FileContext) {
  try {
    const { id, fileId, key } = await fileRequest(request, context);
    return NextResponse.json(await cancelClipFile(id, fileId, key), { headers: clipHeaders });
  } catch (error) { return clipFailure(error); }
}

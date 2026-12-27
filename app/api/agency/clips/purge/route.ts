import { NextResponse } from "next/server";
import { clipsWorkerAuthorized, purgeClips } from "@/lib/agency/clips";
import { clipFailure, clipHeaders } from "@/lib/agency/clips-route";

export async function POST(request: Request) {
  if (!clipsWorkerAuthorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: clipHeaders });
  try { return NextResponse.json(await purgeClips(), { headers: clipHeaders }); }
  catch (error) { return clipFailure(error); }
}

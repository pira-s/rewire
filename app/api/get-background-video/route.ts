import { NextRequest, NextResponse } from "next/server";
import { getBackgroundVideo } from "@/app/api/_lib/background";
import type { GetBackgroundVideoRequest, GetBackgroundVideoResponse } from "@/app/api/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GetBackgroundVideoRequest;
    const { chaosLevel } = body;

    console.log(`[get-background-video] chaosLevel=${chaosLevel}`);

    const { videoUrl } = await getBackgroundVideo(chaosLevel);

    console.log(`[get-background-video] done — ${videoUrl}`);

    return NextResponse.json({ videoUrl, chaosLevel } as GetBackgroundVideoResponse);
  } catch (err) {
    console.error("[get-background-video] error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Background video failed: ${message}` }, { status: 500 });
  }
}

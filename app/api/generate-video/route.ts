import { NextRequest, NextResponse } from "next/server";
import { generateScript } from "@/app/api/_lib/script";
import { generateAudio } from "@/app/api/_lib/audio";
import { getBackgroundVideo } from "@/app/api/_lib/background";
import type { GenerateVideoRequest, GenerateVideoResponse } from "@/app/api/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateVideoRequest;
    const { topic, chaosLevel, previousScripts = [], attemptNumber = 0, previousBackgroundUrl, documentContext } = body;

    console.log(`[generate-video] topic="${topic}" chaosLevel=${chaosLevel} attempt=${attemptNumber}`);

    const { script, estimatedDuration } = await generateScript(topic, chaosLevel, previousScripts, attemptNumber, documentContext);

    const [audioResult, bgResult] = await Promise.allSettled([
      generateAudio(script, chaosLevel),
      getBackgroundVideo(chaosLevel, previousBackgroundUrl),
    ]);

    const audioUrl = audioResult.status === "fulfilled" ? audioResult.value.audioUrl : "";
    const backgroundVideoUrl = bgResult.status === "fulfilled"
      ? bgResult.value.videoUrl
      : (await import("@/app/api/_lib/background")).SUBWAY_SURFERS_FALLBACK;

    if (audioResult.status === "rejected") console.warn("[generate-video] audio failed:", audioResult.reason);
    if (bgResult.status === "rejected")   console.warn("[generate-video] background failed:", bgResult.reason);

    console.log(`[generate-video] done — chaosLevel=${chaosLevel} hasAudio=${!!audioUrl}`);

    const response: GenerateVideoResponse = { script, audioUrl, backgroundVideoUrl, estimatedDuration, chaosLevel };
    return NextResponse.json(response);
  } catch (err) {
    console.error("[generate-video] error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Video generation failed: ${message}` }, { status: 500 });
  }
}

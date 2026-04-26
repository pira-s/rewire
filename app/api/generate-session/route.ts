import { NextRequest, NextResponse } from "next/server";
import { generateScript } from "@/app/api/_lib/script";
import { generateAudio } from "@/app/api/_lib/audio";
import { getBackgroundVideo } from "@/app/api/_lib/background";
import type { GenerateSessionRequest, GenerateSessionResponse, VideoEntry, ChaosLevel } from "@/app/api/types";



export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateSessionRequest;
    const { topic } = body;

    console.log(`[generate-session] starting for topic="${topic}"`);

    const videos: VideoEntry[] = [];

    for (let i = 0; i < 5; i++) {
      const chaosLevel = (i + 1) as ChaosLevel;
      const previousScripts = videos.map((v) => v.script);

      const { script, estimatedDuration } = await generateScript(topic, chaosLevel, previousScripts, 0);

      const [audioResult, bgResult] = await Promise.allSettled([
        generateAudio(script, chaosLevel),
        getBackgroundVideo(chaosLevel),
      ]);

      const audioUrl = audioResult.status === "fulfilled" ? audioResult.value.audioUrl : "";
      const backgroundVideoUrl = bgResult.status === "fulfilled"
        ? bgResult.value.videoUrl
        : "https://res.cloudinary.com/dlmco5k4w/video/upload/q_auto/1_Minute_Subway_Surfer_Gameplay_-_TheWordler_886p_rjcsso";

      videos.push({ chaosLevel, script, audioUrl, backgroundVideoUrl, estimatedDuration });
    }

    const totalDuration = videos.reduce((sum, v) => sum + v.estimatedDuration, 0);
    console.log(`[generate-session] done — ${videos.length} videos totalDuration=${totalDuration}s`);

    return NextResponse.json({ topic, videos, totalDuration } as GenerateSessionResponse);
  } catch (err) {
    console.error("[generate-session] error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Session generation failed: ${message}` }, { status: 500 });
  }
}

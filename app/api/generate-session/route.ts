import { NextRequest, NextResponse } from "next/server";
import type {
  GenerateSessionRequest,
  GenerateSessionResponse,
  VideoEntry,
  ChaosLevel,
  VideoIndex,
} from "@/app/api/types";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

async function generateScript(
  topic: string,
  chaosLevel: ChaosLevel,
  videoIndex: VideoIndex
) {
  const res = await fetch(`${BASE_URL}/api/generate-script`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, chaosLevel, videoIndex }),
  });
  if (!res.ok) throw new Error(`generate-script failed: ${await res.text()}`);
  return res.json();
}

async function generateAudio(script: string, chaosLevel: ChaosLevel) {
  const res = await fetch(`${BASE_URL}/api/generate-audio`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ script, chaosLevel }),
  });
  if (!res.ok) throw new Error(`generate-audio failed: ${await res.text()}`);
  return res.json();
}

async function getBackgroundVideo(chaosLevel: ChaosLevel) {
  const res = await fetch(`${BASE_URL}/api/get-background-video`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chaosLevel }),
  });
  if (!res.ok)
    throw new Error(`get-background-video failed: ${await res.text()}`);
  return res.json();
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateSessionRequest;
    const { topic } = body;

    console.log(`[generate-session] starting session for topic="${topic}"`);

    const videos: VideoEntry[] = [];

    // Sequential for hackathon — swap the loop body for Promise.all to parallelise later
    for (let i = 0; i < 5; i++) {
      const videoIndex = i as VideoIndex;
      const chaosLevel = (i + 1) as ChaosLevel;

      console.log(
        `[generate-session] video ${i + 1}/5 — chaosLevel=${chaosLevel}`
      );

      const { script, estimatedDuration } = await generateScript(
        topic,
        chaosLevel,
        videoIndex
      );
      const { audioUrl } = await generateAudio(script, chaosLevel);
      const { videoUrl: backgroundVideoUrl } =
        await getBackgroundVideo(chaosLevel);

      videos.push({
        videoIndex,
        chaosLevel,
        script,
        audioUrl,
        backgroundVideoUrl,
        estimatedDuration,
      });
    }

    const totalDuration = videos.reduce((sum, v) => sum + v.estimatedDuration, 0);

    console.log(
      `[generate-session] done — ${videos.length} videos totalDuration=${totalDuration}s`
    );

    const response: GenerateSessionResponse = { topic, videos, totalDuration };
    return NextResponse.json(response);
  } catch (err) {
    console.error("[generate-session] error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Session generation failed: ${message}` },
      { status: 500 }
    );
  }
}

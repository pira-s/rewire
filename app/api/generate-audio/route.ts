import { NextRequest, NextResponse } from "next/server";
import { generateAudio } from "@/app/api/_lib/audio";
import type { GenerateAudioRequest, GenerateAudioResponse } from "@/app/api/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateAudioRequest;
    const { script, chaosLevel } = body;

    console.log(`[generate-audio] chaosLevel=${chaosLevel} words=${script.split(" ").length}`);

    const { audioUrl, duration } = await generateAudio(script, chaosLevel);

    console.log(`[generate-audio] done — duration~${duration}s`);

    return NextResponse.json({ audioUrl, duration } as GenerateAudioResponse);
  } catch (err) {
    console.error("[generate-audio] error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Audio generation failed: ${message}` }, { status: 500 });
  }
}

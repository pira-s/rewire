import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import type {
  GenerateAudioRequest,
  GenerateAudioResponse,
  ChaosLevel,
} from "@/app/api/types";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const VOICE_IDS: Record<ChaosLevel, string> = {
  1: "pNInz6obpgDQGcFmaJgB", // Adam — energetic
  2: "pNInz6obpgDQGcFmaJgB", // Adam — energetic
  3: "ErXwobaYiN019PkySvjV", // Antoni — neutral
  4: "VR6AewLTigWG4xSOukaG", // Arnold — calm
  5: "VR6AewLTigWG4xSOukaG", // Arnold — calm
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateAudioRequest;
    const { script, chaosLevel } = body;

    const voiceId = VOICE_IDS[chaosLevel];
    console.log(
      `[generate-audio] chaosLevel=${chaosLevel} voiceId=${voiceId} scriptWords=${script.split(" ").length}`
    );

    const elevenRes = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": process.env.ELEVENLABS_API_KEY!,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: script,
          model_id: "eleven_monolingual_v1",
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      }
    );

    if (!elevenRes.ok) {
      const errText = await elevenRes.text();
      throw new Error(`ElevenLabs error ${elevenRes.status}: ${errText}`);
    }

    const audioBuffer = await elevenRes.arrayBuffer();
    const base64Audio = Buffer.from(audioBuffer).toString("base64");
    const dataUri = `data:audio/mpeg;base64,${base64Audio}`;

    const uploadResult = await cloudinary.uploader.upload(dataUri, {
      resource_type: "video", // Cloudinary uses "video" type for audio files
      folder: "rewire/audio",
    });

    // Rough estimate: ~150 words per minute at normal pace
    const wordCount = script.split(" ").length;
    const duration = Math.ceil((wordCount / 150) * 60);

    console.log(
      `[generate-audio] done — audioUrl=${uploadResult.secure_url} duration~${duration}s`
    );

    const response: GenerateAudioResponse = {
      audioUrl: uploadResult.secure_url,
      duration,
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("[generate-audio] error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Audio generation failed: ${message}` },
      { status: 500 }
    );
  }
}

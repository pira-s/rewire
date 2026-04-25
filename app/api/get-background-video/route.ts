import { NextRequest, NextResponse } from "next/server";
import { Cloudinary } from "@cloudinary/url-gen";
import { accelerate } from "@cloudinary/url-gen/actions/effect";
import type {
  GetBackgroundVideoRequest,
  GetBackgroundVideoResponse,
  ChaosLevel,
} from "@/app/api/types";

const cld = new Cloudinary({
  cloud: { cloudName: process.env.CLOUDINARY_CLOUD_NAME },
  url: { secure: true },
});

const VIDEO_CONFIG: Record<ChaosLevel, { publicId: string; acceleratePct: number }> = {
  1: { publicId: "rewire/subway-surfers", acceleratePct: 30 },  // 1.3x
  2: { publicId: "rewire/minecraft-parkour", acceleratePct: 10 }, // 1.1x
  3: { publicId: "rewire/minecraft-build", acceleratePct: 0 },   // 1.0x
  4: { publicId: "rewire/nature", acceleratePct: -10 },           // 0.9x
  5: { publicId: "rewire/plain-bg", acceleratePct: -15 },         // 0.85x
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GetBackgroundVideoRequest;
    const { chaosLevel } = body;

    const config = VIDEO_CONFIG[chaosLevel];
    const video = cld.video(config.publicId).quality("auto");

    if (config.acceleratePct !== 0) {
      video.effect(accelerate(config.acceleratePct));
    }

    const videoUrl = video.toURL();

    console.log(
      `[get-background-video] chaosLevel=${chaosLevel} publicId=${config.publicId} accelerate=${config.acceleratePct}% url=${videoUrl}`
    );

    const response: GetBackgroundVideoResponse = { videoUrl, chaosLevel };
    return NextResponse.json(response);
  } catch (err) {
    console.error("[get-background-video] error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Background video lookup failed: ${message}` },
      { status: 500 }
    );
  }
}

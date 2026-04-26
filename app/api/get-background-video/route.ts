import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import type {
  GetBackgroundVideoRequest,
  GetBackgroundVideoResponse,
  ChaosLevel,
} from "@/app/api/types";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const TIER_FOLDERS: Record<"high" | "mid" | "low", string> = {
  high: "rewire/backgrounds/high",
  mid:  "rewire/backgrounds/mid",
  low:  "rewire/backgrounds/low",
};

const CHAOS_CONFIG: Record<ChaosLevel, { tier: "high" | "mid" | "low" }> = {
  1: { tier: "high" },
  2: { tier: "high" },
  3: { tier: "mid"  },
  4: { tier: "low"  },
  5: { tier: "low"  },
};

// If a folder is empty, fall through to the next tier
const TIER_FALLBACK: Record<"high" | "mid" | "low", ("high" | "mid" | "low")[]> = {
  high: ["high", "mid", "low"],
  mid:  ["mid",  "high", "low"],
  low:  ["low",  "mid",  "high"],
};

async function listVideos(tier: "high" | "mid" | "low"): Promise<{ public_id: string }[]> {
  const folder = TIER_FOLDERS[tier];
  const result = await cloudinary.search
    .expression(`folder:${folder} AND resource_type:video`)
    .max_results(50)
    .execute();
  console.log(`[get-background-video] folder=${folder} found=${result.total_count}`);
  return result.resources ?? [];
}

function buildVideoUrl(publicId: string): string {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  return `https://res.cloudinary.com/${cloudName}/video/upload/q_auto/${publicId}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GetBackgroundVideoRequest;
    const { chaosLevel } = body;

    const { tier } = CHAOS_CONFIG[chaosLevel];

    // Walk fallback tiers until we find at least one video
    let resources: { public_id: string }[] = [];
    for (const t of TIER_FALLBACK[tier]) {
      resources = await listVideos(t);
      if (resources.length > 0) break;
    }

    // Final fallback: use any video in the account (catches root-level uploads)
    if (resources.length === 0) {
      console.log("[get-background-video] no folder videos found, falling back to all videos");
      const all = await cloudinary.api.resources({ type: "upload", resource_type: "video", max_results: 50 });
      resources = (all.resources ?? []).filter((v: { public_id: string }) => !v.public_id.startsWith("samples/"));
    }

    if (resources.length === 0) {
      throw new Error("No videos found in Cloudinary. Upload at least one video.");
    }

    const picked = resources[Math.floor(Math.random() * resources.length)];
    const videoUrl = buildVideoUrl(picked.public_id);

    console.log(
      `[get-background-video] chaosLevel=${chaosLevel} tier=${tier} picked=${picked.public_id}`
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

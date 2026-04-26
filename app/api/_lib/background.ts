import { v2 as cloudinary } from "cloudinary";
import type { ChaosLevel } from "@/app/api/types";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const SUBWAY_SURFERS_FALLBACK =
  "https://res.cloudinary.com/dlmco5k4w/video/upload/q_auto/1_Minute_Subway_Surfer_Gameplay_-_TheWordler_886p_rjcsso";

const TIER_FOLDERS: Record<"high" | "mid" | "low", string> = {
  high: "rewire/backgrounds/high",
  mid:  "rewire/backgrounds/medium",
  low:  "rewire/backgrounds/low",
};

const CHAOS_CONFIG: Record<ChaosLevel, { tier: "high" | "mid" | "low" }> = {
  1: { tier: "high" },
  2: { tier: "high" },
  3: { tier: "mid"  },
  4: { tier: "low"  },
  5: { tier: "low"  },
};

const TIER_FALLBACK: Record<"high" | "mid" | "low", ("high" | "mid" | "low")[]> = {
  high: ["high", "mid", "low"],
  mid:  ["mid",  "high", "low"],
  low:  ["low",  "mid",  "high"],
};

async function listVideos(tier: "high" | "mid" | "low"): Promise<{ public_id: string }[]> {
  const result = await cloudinary.search
    .expression(`asset_folder="${TIER_FOLDERS[tier]}" AND resource_type:video`)
    .max_results(50)
    .execute();
  return result.resources ?? [];
}

function buildVideoUrl(publicId: string): string {
  return `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/video/upload/q_auto/${publicId}`;
}

export async function getBackgroundVideo(
  chaosLevel: ChaosLevel,
  excludeUrl?: string
): Promise<{ videoUrl: string }> {
  try {
    const { tier } = CHAOS_CONFIG[chaosLevel];
    let resources: { public_id: string }[] = [];

    for (const t of TIER_FALLBACK[tier]) {
      resources = await listVideos(t);
      if (resources.length > 0) break;
    }

    if (resources.length === 0) {
      const all = await cloudinary.api.resources({ type: "upload", resource_type: "video", max_results: 50 });
      resources = (all.resources ?? []).filter((v: { public_id: string; is_audio?: boolean }) =>
        !v.public_id.startsWith("samples/") && !v.is_audio
      );
    }

    if (resources.length === 0) return { videoUrl: SUBWAY_SURFERS_FALLBACK };

    // Filter out the previous video so back-to-back plays never repeat the same background.
    // Fall back to the full pool if there's only one option.
    const candidates = excludeUrl
      ? resources.filter((r) => buildVideoUrl(r.public_id) !== excludeUrl)
      : resources;

    const pool = candidates.length > 0 ? candidates : resources;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return { videoUrl: buildVideoUrl(picked.public_id) };
  } catch {
    return { videoUrl: SUBWAY_SURFERS_FALLBACK };
  }
}

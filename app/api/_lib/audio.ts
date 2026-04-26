import type { ChaosLevel } from "@/app/api/types";

const VOICE_IDS: Record<ChaosLevel, string> = {
  1: "pNInz6obpgDQGcFmaJgB",
  2: "pNInz6obpgDQGcFmaJgB",
  3: "ErXwobaYiN019PkySvjV",
  4: "VR6AewLTigWG4xSOukaG",
  5: "VR6AewLTigWG4xSOukaG",
};

export async function generateAudio(
  script: string,
  chaosLevel: ChaosLevel
): Promise<{ audioUrl: string; duration: number }> {
  const voiceId = VOICE_IDS[chaosLevel];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY!,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: script,
        model_id: "eleven_flash_v2_5",
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      }),
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${await res.text()}`);

    const audioBuffer = await res.arrayBuffer();
    const audioUrl = `data:audio/mpeg;base64,${Buffer.from(audioBuffer).toString("base64")}`;
    const wordCount = script.split(" ").length;
    const duration = Math.ceil((wordCount / 150) * 60);

    return { audioUrl, duration };
  } finally {
    clearTimeout(timeout);
  }
}

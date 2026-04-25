import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type {
  GenerateScriptRequest,
  GenerateScriptResponse,
  ChaosLevel,
} from "@/app/api/types";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const CHAOS_SPECS: Record<
  ChaosLevel,
  { wordRange: string; tone: string; durationSec: number }
> = {
  1: {
    wordRange: "60-80 words",
    tone:
      "Fast-paced, punchy sentences. Gen-Z chaotic energy. Opens with a wild hook fact. Uses phrases like 'nobody talks about this but...'. Unhinged, surprising, maximally engaging.",
    durationSec: 30,
  },
  2: {
    wordRange: "90-110 words",
    tone:
      "Still punchy and energetic but slightly more structured. Hook-driven. Quick facts, snappy delivery.",
    durationSec: 45,
  },
  3: {
    wordRange: "120-150 words",
    tone:
      "Balanced — engaging but measured. Interesting facts with a bit more structure. Not chaotic, not boring.",
    durationSec: 60,
  },
  4: {
    wordRange: "170-200 words",
    tone:
      "Calm and clear. Builds a thoughtful narrative. Authoritative but approachable.",
    durationSec: 90,
  },
  5: {
    wordRange: "220-260 words",
    tone:
      "Calm, clear, authoritative. Builds a proper narrative arc: context, detail, and a closing insight. Measured pace.",
    durationSec: 120,
  },
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateScriptRequest;
    const { topic, chaosLevel, videoIndex } = body;

    const spec = CHAOS_SPECS[chaosLevel];
    const positionNote =
      videoIndex === 0
        ? "This is the first video in the session — introduce the topic compellingly."
        : `This is video ${videoIndex + 1} of 5 — continue naturally from what was covered before, going deeper or shifting to a related angle. Do not restart the topic.`;

    const systemPrompt = `You write voiceover scripts for short educational videos.
Output ONLY the spoken script — no stage directions, no headers, no markdown, no meta-commentary, no quotes around the text. Pure voiceover text only.`;

    const userPrompt = `Write a ${spec.wordRange} educational voiceover script about: "${topic}"

Tone: ${spec.tone}
${positionNote}

The script will be read aloud, so write for the ear — natural rhythm, no bullet points, no lists.`;

    console.log(
      `[generate-script] topic="${topic}" chaosLevel=${chaosLevel} videoIndex=${videoIndex}`
    );

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 512,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    const script =
      message.content[0].type === "text" ? message.content[0].text.trim() : "";

    console.log(
      `[generate-script] done — chaosLevel=${chaosLevel} scriptLength=${script.split(" ").length} words`
    );

    const response: GenerateScriptResponse = {
      script,
      chaosLevel,
      estimatedDuration: spec.durationSec,
    };

    return NextResponse.json(response);
  } catch (err) {
    console.error("[generate-script] error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Script generation failed: ${message}` },
      { status: 500 }
    );
  }
}

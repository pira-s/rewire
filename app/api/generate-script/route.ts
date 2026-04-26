import { NextRequest, NextResponse } from "next/server";
import { generateScript } from "@/app/api/_lib/script";
import type { GenerateScriptRequest, GenerateScriptResponse } from "@/app/api/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateScriptRequest;
    const { topic, chaosLevel, previousScripts = [], attemptNumber = 0 } = body;

    console.log(`[generate-script] topic="${topic}" chaosLevel=${chaosLevel} attempt=${attemptNumber}`);

    const { script, estimatedDuration } = await generateScript(topic, chaosLevel, previousScripts, attemptNumber);

    console.log(`[generate-script] done — ${script.split(" ").length} words`);

    return NextResponse.json({ script, chaosLevel, estimatedDuration } as GenerateScriptResponse);
  } catch (err) {
    console.error("[generate-script] error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Script generation failed: ${message}` }, { status: 500 });
  }
}


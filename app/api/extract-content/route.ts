import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { fileBase64, mediaType, fileName } = (await req.json()) as {
      fileBase64: string;
      mediaType: string;
      fileName: string;
    };

    // Build the file content block based on type
    let fileBlock: Anthropic.ContentBlockParam;

    if (mediaType === "text/plain") {
      const decoded = Buffer.from(fileBase64, "base64").toString("utf-8");
      fileBlock = { type: "text", text: `[Uploaded file: ${fileName}]\n\n${decoded}` };
    } else if (mediaType === "application/pdf") {
      fileBlock = {
        type: "document",
        source: { type: "base64", media_type: "application/pdf", data: fileBase64 },
      } as unknown as Anthropic.ContentBlockParam;
    } else {
      // image/png, image/jpeg, image/webp
      fileBlock = {
        type: "image",
        source: {
          type: "base64",
          media_type: mediaType as "image/png" | "image/jpeg" | "image/webp" | "image/gif",
          data: fileBase64,
        },
      };
    }

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 500,
      messages: [
        {
          role: "user",
          content: [
            fileBlock,
            {
              type: "text",
              text: 'Extract the main topic and core concepts from this content. Return JSON only (no markdown, no code fences): { "topic": "<2-5 word title>", "summary": "<3-4 sentences capturing the key ideas and concepts a learner should know>" }',
            },
          ],
        },
      ],
    });

    const raw = message.content[0].type === "text" ? message.content[0].text.trim() : "{}";

    let parsed: { topic?: string; summary?: string } = {};
    try {
      parsed = JSON.parse(raw.replace(/```json\n?|\n?```/g, "").trim());
    } catch {
      // Fallback: derive topic from filename, use raw text as summary
      parsed.topic = fileName.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ");
      parsed.summary = raw.slice(0, 400);
    }

    return NextResponse.json({
      topic: parsed.topic ?? fileName,
      summary: parsed.summary ?? "",
    });
  } catch (err) {
    console.error("[extract-content]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Extraction failed" },
      { status: 500 }
    );
  }
}

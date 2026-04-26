import Anthropic from "@anthropic-ai/sdk";
import type { ChaosLevel } from "@/app/api/types";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export const CHAOS_SPECS: Record<ChaosLevel, { wordRange: string; tone: string; durationSec: number }> = {
  1: { wordRange: "60-80 words",    durationSec: 30,  tone: "Fast-paced, punchy sentences. Gen-Z chaotic energy. Opens with a wild hook fact. Uses phrases like 'nobody talks about this but...'. Unhinged, surprising, maximally engaging." },
  2: { wordRange: "95-120 words",   durationSec: 50,  tone: "Still punchy and energetic but slightly more structured. Hook-driven. Quick facts, snappy delivery." },
  3: { wordRange: "140-175 words",  durationSec: 75,  tone: "Balanced — engaging but measured. Interesting facts with a bit more structure. Not chaotic, not boring." },
  4: { wordRange: "190-230 words",  durationSec: 100, tone: "Calm and clear. Builds a thoughtful narrative. Authoritative but approachable." },
  5: { wordRange: "230-270 words",  durationSec: 120, tone: "Calm, clear, authoritative. Builds a proper narrative arc: context, detail, and a closing insight. Measured pace." },
};

const FALLBACK_TEMPLATES: Record<ChaosLevel, (topic: string, attempt: number) => string> = {
  1: (t, a) => a === 0
    ? `Nobody talks about this, but ${t} is genuinely wild. The stuff you were never taught is everywhere once you know where to look. Buckle up because this is about to completely change how you see ${t}.`
    : `Okay here's another angle on ${t} that most people completely miss. There's a whole layer beneath what you usually hear, and once you see it you can't unsee it.`,
  2: (t, a) => a === 0
    ? `Here's the thing about ${t} that most people completely miss. There's a whole layer beneath what you usually hear. Let's get into the part that actually matters.`
    : `Let's approach ${t} from a different direction. The part that really unlocks your understanding isn't the obvious stuff — it's the pattern underneath.`,
  3: (t, a) => a === 0
    ? `${t} is one of those topics where the more you learn, the more interesting it becomes. At its core it's about patterns and connections that shape a lot of what we experience.`
    : `There's another way to think about ${t} that makes it click differently. The key is looking at relationships between the parts, not just the parts themselves.`,
  4: (t, a) => a === 0
    ? `${t} has a depth to it that rewards careful attention. When you take the time to really understand it, you start to see how it connects to bigger ideas and real patterns in the world.`
    : `Let's revisit ${t} with fresh eyes. Sometimes the best way to deepen understanding is to approach from a new angle — focusing on the underlying logic rather than the surface details.`,
  5: (t) => `By now you have a solid foundation in ${t}. What started as an introduction has grown into something much richer — a real understanding of the principles and patterns that make ${t} meaningful. The best learners don't just collect facts. They build mental models, and that's exactly what you've done here.`,
};

export async function generateScript(
  topic: string,
  chaosLevel: ChaosLevel,
  previousScripts: string[] = [],
  attemptNumber = 0,
  documentContext?: string
): Promise<{ script: string; estimatedDuration: number }> {
  const spec = CHAOS_SPECS[chaosLevel];

  try {
    const previousContext = previousScripts.length > 0
      ? `\n\nPrevious scripts already covered (build on these, do not repeat them):\n${previousScripts.map((s, i) => `[Level ${i + 1}]: ${s}`).join("\n\n")}`
      : "";

    const attemptNote = attemptNumber > 0
      ? `\n\nThe learner has seen ${attemptNumber} version(s) of this level. Write a fresh angle — different examples, different framing.`
      : "";

    const positionNote = previousScripts.length === 0
      ? "This is the first video — introduce the topic compellingly."
      : `This is level ${previousScripts.length + 1} of 5. Continue naturally from what was covered, going deeper.`;

    const docNote = documentContext
      ? `\n\nThe learner uploaded their own document. Ground your script in this source material — use the specific concepts, facts, and ideas it contains rather than generic information:\n${documentContext}`
      : "";

    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 600,
      system: "You write voiceover scripts for short educational videos. Output ONLY the spoken script — no stage directions, no headers, no markdown, no quotes. Pure voiceover text only.",
      messages: [{
        role: "user",
        content: `Write a ${spec.wordRange} educational voiceover script about: "${topic}"\n\nTone: ${spec.tone}\n\n${positionNote}${docNote}${previousContext}${attemptNote}\n\nWrite for the ear — natural rhythm, no bullet points.`,
      }],
    });

    const script = message.content[0].type === "text" ? message.content[0].text.trim() : "";
    return { script, estimatedDuration: spec.durationSec };
  } catch {
    return {
      script: FALLBACK_TEMPLATES[chaosLevel](topic, attemptNumber),
      estimatedDuration: spec.durationSec,
    };
  }
}

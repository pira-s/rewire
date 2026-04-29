"use client";

import { useEffect, useState, CSSProperties } from "react";

// ── Palette ────────────────────────────────────────────────────────────────
const C = {
  blue:       "#235483",
  blueDeep:   "#1A4068",
  ink:        "#0B1A2A",
  paper:      "#F2EFE8",
  paperSoft:  "rgba(242,239,232,0.72)",
  paperFaint: "rgba(242,239,232,0.42)",
  rule:       "rgba(242,239,232,0.18)",
};

// ── Type scale (design coords at 1920×1080) ────────────────────────────────
const T = { display: 200, hero: 140, title: 80, subtitle: 48, body: 34, small: 28, tag: 24 };
const SP = { px: 120, pt: 100, pb: 88, gap: 52, item: 28 };

// ── Base components ────────────────────────────────────────────────────────

function Frame({
  bg = C.blue, fg = C.paper, padded = true, children, style = {},
}: {
  bg?: string; fg?: string; padded?: boolean; children: React.ReactNode; style?: CSSProperties;
}) {
  return (
    <div style={{
      width: "100%", height: "100%", background: bg, color: fg, position: "relative",
      fontFamily: '"Geist", -apple-system, sans-serif',
      padding: padded ? `${SP.pt}px ${SP.px}px ${SP.pb}px` : 0,
      boxSizing: "border-box", overflow: "hidden", ...style,
    }}>
      {children}
    </div>
  );
}

function Chrome({ section, page, fg = C.paperFaint }: { section: string; page: number; fg?: string }) {
  const mono: CSSProperties = {
    fontFamily: '"Geist Mono", monospace', fontSize: T.tag,
    letterSpacing: "0.14em", textTransform: "uppercase", color: fg, zIndex: 5,
  };
  const bar: CSSProperties = {
    position: "absolute", left: SP.px, right: SP.px,
    display: "flex", justifyContent: "space-between", alignItems: "baseline", ...mono,
  };
  return (
    <>
      <div style={{ ...bar, top: 44 }}><span>Rewire</span><span>{section}</span></div>
      <div style={{ ...bar, bottom: 44, letterSpacing: "0.08em" }}>
        <span>— Pitch / Apr 2026</span>
        <span>{String(page).padStart(2, "0")} / {String(TOTAL).padStart(2, "0")}</span>
      </div>
    </>
  );
}

function Eyebrow({ children, style = {} }: { children: React.ReactNode; style?: CSSProperties }) {
  return (
    <div style={{
      fontFamily: '"Geist Mono", monospace', fontSize: T.tag,
      letterSpacing: "0.16em", textTransform: "uppercase", color: C.paperSoft, ...style,
    }}>
      {children}
    </div>
  );
}

function Display({
  children, size = T.title, weight = 600, color, style = {},
}: {
  children: React.ReactNode; size?: number; weight?: number; color?: string; style?: CSSProperties;
}) {
  return (
    <div style={{
      fontFamily: '"Geist", "Inter", -apple-system, sans-serif',
      fontWeight: weight, fontSize: size, lineHeight: 1.0, letterSpacing: "-0.025em",
      color: color ?? "inherit", textWrap: "balance" as CSSProperties["textWrap"], ...style,
    }}>
      {children}
    </div>
  );
}

function Body({
  children, size = T.body, color = C.paperSoft, style = {},
}: {
  children: React.ReactNode; size?: number; color?: string; style?: CSSProperties;
}) {
  return (
    <div style={{
      fontFamily: '"Geist", sans-serif', fontSize: size, fontWeight: 400,
      lineHeight: 1.34, letterSpacing: "-0.005em", color, ...style,
    }}>
      {children}
    </div>
  );
}

function Rule({ style = {} }: { style?: CSSProperties }) {
  return <div style={{ height: 1, background: C.rule, width: "100%", ...style }} />;
}

function ImagePlaceholder({ label, ratio = "4 / 3", style = {} }: { label: string; ratio?: string; style?: CSSProperties }) {
  return (
    <div style={{
      aspectRatio: ratio, width: "100%",
      background: `repeating-linear-gradient(135deg, rgba(242,239,232,0.05) 0 14px, rgba(242,239,232,0.10) 14px 28px)`,
      border: `1px solid ${C.rule}`, display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: '"Geist Mono", monospace', fontSize: 26, letterSpacing: "0.08em",
      textTransform: "uppercase" as const, color: C.paperFaint, ...style,
    }}>
      {`[ ${label} ]`}
    </div>
  );
}

// ── Synapse SVG ────────────────────────────────────────────────────────────

type NodeDef = { x: number; y: number; r?: number; dim?: boolean };
type EdgeDef = [number, number];

function Synapse({
  width = 600, height = 600, nodes, edges, active = [],
  color = C.paper, faint = 0.22, animate = true, strokeWidth = 0.18, style = {},
}: {
  width?: number; height?: number; nodes: NodeDef[]; edges: EdgeDef[]; active?: number[];
  color?: string; faint?: number; animate?: boolean; strokeWidth?: number; style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 100 100" width={width} height={height}
      style={{ display: "block", overflow: "visible", ...style }}
      aria-hidden="true" preserveAspectRatio="xMidYMid meet"
    >
      {edges.map(([a, b], i) => {
        const on = active.includes(i);
        const A = nodes[a], B = nodes[b];
        return (
          <line key={`e-${i}`} x1={A.x} y1={A.y} x2={B.x} y2={B.y}
            stroke={color} strokeOpacity={on ? 0.9 : faint}
            strokeWidth={on ? strokeWidth * 1.6 : strokeWidth} strokeLinecap="round" />
        );
      })}
      {nodes.map((n, i) => (
        <circle key={`n-${i}`} cx={n.x} cy={n.y} r={n.r ?? 0.7}
          fill={color} fillOpacity={n.dim ? 0.35 : 0.85} />
      ))}
      {animate && active.map((eIdx, k) => {
        const [a, b] = edges[eIdx];
        const A = nodes[a], B = nodes[b];
        const dur = `${2.6 + k * 0.5}s`;
        return (
          <circle key={`s-${k}`} r={1.0} fill={color} opacity={0.9}>
            <animate attributeName="cx" values={`${A.x};${B.x};${A.x}`} dur={dur} repeatCount="indefinite" />
            <animate attributeName="cy" values={`${A.y};${B.y};${A.y}`} dur={dur} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;0.95;0.95;0" dur={dur} repeatCount="indefinite" />
          </circle>
        );
      })}
    </svg>
  );
}

// Synapse node/edge data
const HERO_NODES: NodeDef[] = [
  { x: 8, y: 14 }, { x: 22, y: 8 }, { x: 36, y: 18 }, { x: 50, y: 10 },
  { x: 64, y: 20 }, { x: 78, y: 12 }, { x: 92, y: 22 },
  { x: 14, y: 32 }, { x: 30, y: 38 }, { x: 46, y: 30 }, { x: 60, y: 40 },
  { x: 74, y: 34 }, { x: 88, y: 42 },
  { x: 6, y: 56 }, { x: 24, y: 60 }, { x: 40, y: 54 }, { x: 56, y: 62 },
  { x: 72, y: 56 }, { x: 86, y: 64 },
  { x: 16, y: 78 }, { x: 32, y: 86 }, { x: 50, y: 80 }, { x: 66, y: 88 },
  { x: 82, y: 82 }, { x: 96, y: 92 },
];
const HERO_EDGES: EdgeDef[] = [
  [0,1],[1,2],[2,3],[3,4],[4,5],[5,6],
  [0,7],[1,7],[1,8],[2,8],[2,9],[3,9],[3,10],[4,10],[4,11],[5,11],[5,12],[6,12],
  [7,8],[8,9],[9,10],[10,11],[11,12],
  [7,13],[7,14],[8,14],[8,15],[9,15],[9,16],[10,16],[10,17],[11,17],[11,18],[12,18],
  [13,14],[14,15],[15,16],[16,17],[17,18],
  [13,19],[14,19],[14,20],[15,20],[15,21],[16,21],[16,22],[17,22],[17,23],[18,23],[18,24],
  [19,20],[20,21],[21,22],[22,23],[23,24],
];
const HERO_ACTIVE = [12, 24, 31, 47, 38];

// ── Phone frame ────────────────────────────────────────────────────────────

function PhoneFrame({ src, alt = "app screen", width = 380, style = {} }: {
  src: string; alt?: string; width?: number; style?: CSSProperties;
}) {
  return (
    <div style={{
      width, aspectRatio: "9 / 19.5", borderRadius: 48, background: C.ink, padding: 10,
      boxShadow: "0 40px 80px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.06)", ...style,
    }}>
      <div style={{
        width: "100%", height: "100%", borderRadius: 38, overflow: "hidden",
        background: C.blue, position: "relative",
      }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      </div>
    </div>
  );
}

// ── TOTAL slides ──────────────────────────────────────────────────────────
const TOTAL = 12;

// ── Slides 01–12 ──────────────────────────────────────────────────────────

function S01() {
  return (
    <Frame padded={false}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.85, pointerEvents: "none" }}>
        <Synapse nodes={HERO_NODES} edges={HERO_EDGES} active={HERO_ACTIVE}
          width={1920} height={1080} color={C.paper} faint={0.16} strokeWidth={0.14}
          style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse 50% 40% at 50% 52%, rgba(255,255,255,0.35), rgba(255,255,255,0) 70%)",
        pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", inset: 0,
        padding: `${SP.pt}px ${SP.px}px ${SP.pb}px`,
        display: "flex", flexDirection: "column", justifyContent: "space-between",
      }}>
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "baseline",
          fontFamily: '"Geist Mono", monospace', fontSize: T.tag,
          letterSpacing: "0.14em", textTransform: "uppercase", color: C.paperSoft,
        }}>
          <span>Pitch Deck</span><span>April 2026</span>
        </div>
        <div style={{ textAlign: "center" }}>
          <Display size={280} weight={600} color={C.paper} style={{
            letterSpacing: "-0.04em",
            textShadow: "0 0 80px rgba(255,255,255,0.4)",
            marginBottom: 28,
          }}>
            Rewire
          </Display>
          <Body size={T.subtitle} color={C.paperSoft} style={{ maxWidth: 1100, margin: "0 auto" }}>
            Learn anything. Rewired for how your brain actually works.
          </Body>
        </div>
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "baseline",
          fontFamily: '"Geist Mono", monospace', fontSize: T.tag,
          letterSpacing: "0.08em", color: C.paperFaint,
        }}>
          <span>↳ rewire.app</span>
          <span>01 / {String(TOTAL).padStart(2, "0")}</span>
        </div>
      </div>
    </Frame>
  );
}

function S02() {
  return (
    <Frame>
      <Chrome section="The Problem" page={2} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.35, pointerEvents: "none" }}>
        <Synapse nodes={HERO_NODES} edges={HERO_EDGES} active={HERO_ACTIVE}
          width={1920} height={1080} color={C.paper} faint={0.1} strokeWidth={0.12} animate={false} />
      </div>
      <div style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 100, height: "100%", alignItems: "center" }}>
        <div>
          <Eyebrow style={{ marginBottom: SP.gap }}>01 — The Problem</Eyebrow>
          <Display size={108} color={C.paper}>
            We forget<br />
            <span style={{ opacity: 0.65 }}>70% of what we learn</span><br />
            within 24 hours.
          </Display>
        </div>
        <div style={{ paddingLeft: 40, borderLeft: `1px solid ${C.rule}` }}>
          <Body size={T.body} color={C.paper} style={{ marginBottom: 36 }}>
            Watching a video isn't learning. Highlighting a textbook isn't learning. Most "study tools" optimize for completion — not retention.
          </Body>
          <Body size={T.body} style={{ marginBottom: 36 }}>
            Tutors cost $80/hr. Flashcards take hours to build. Chatbots answer your question and forget you ever asked.
          </Body>
          <Body size={T.small} color={C.paperFaint} style={{ fontFamily: '"Geist Mono", monospace', letterSpacing: "0.04em" }}>
            Source: Ebbinghaus forgetting curve (1885) — replicated in over 50 modern studies
          </Body>
        </div>
      </div>
    </Frame>
  );
}

function S03() {
  const reasons = [
    { n: "01", label: "Passive consumption", body: "Videos and articles feel productive but encode almost nothing into long-term memory." },
    { n: "02", label: "No feedback loop", body: "You don't know what you don't know — until the test, the interview, the moment it matters." },
    { n: "03", label: "One-size-fits-all", body: "Curricula assume every brain learns the same way. Yours doesn't." },
  ];
  return (
    <Frame>
      <Chrome section="Why Learning Breaks" page={3} />
      <Eyebrow style={{ marginBottom: SP.gap }}>02 — Diagnosis</Eyebrow>
      <Display size={T.title} color={C.paper} style={{ marginBottom: 80, maxWidth: 1500 }}>
        Today&apos;s tools fail in three predictable ways.
      </Display>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 56 }}>
        {reasons.map((r) => (
          <div key={r.n} style={{ borderTop: `2px solid ${C.paper}`, paddingTop: 28 }}>
            <div style={{ fontFamily: '"Geist Mono", monospace', fontSize: T.tag, color: C.paperSoft, marginBottom: 24 }}>
              {r.n}
            </div>
            <Display size={44} color={C.paper} style={{ marginBottom: 24 }}>{r.label}</Display>
            <Body size={T.small}>{r.body}</Body>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function S04() {
  return (
    <Frame bg={C.blueDeep}>
      <Chrome section="A New Approach" page={4} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.6, pointerEvents: "none" }}>
        <Synapse nodes={HERO_NODES} edges={HERO_EDGES} active={HERO_ACTIVE}
          width={1920} height={1080} color={C.paper} faint={0.12} strokeWidth={0.14} />
      </div>
      <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: 1500 }}>
        <Eyebrow style={{ marginBottom: 48 }}>03 — Thesis</Eyebrow>
        <Display size={120} color={C.paper}>
          Tell us what you<br />want to learn.<br />
          <span style={{ opacity: 0.55 }}>We rewire the rest.</span>
        </Display>
        <Body size={T.subtitle} color={C.paperSoft} style={{ marginTop: 56, maxWidth: 1100 }}>
          Rewire turns any topic, document, or idea into a personal learning loop — built on spaced repetition, retrieval practice, and conversational feedback.
        </Body>
      </div>
    </Frame>
  );
}

function S05() {
  const steps = [
    { n: "01", title: "Ask",       body: '"What do you want to learn today?" Drop a file, a photo, a voice note, or just type.' },
    { n: "02", title: "Generate",  body: "We build a personalized lesson — explanations, retrieval prompts, and quizzes." },
    { n: "03", title: "Reinforce", body: "Spaced reviews resurface what you almost forgot, exactly when you need them." },
  ];
  const loopNodes: NodeDef[] = [
    { x: 18, y: 50, r: 2.4 }, { x: 50, y: 50, r: 2.4 }, { x: 82, y: 50, r: 2.4 },
    { x: 30, y: 22, dim: true }, { x: 64, y: 22, dim: true },
    { x: 36, y: 78, dim: true }, { x: 68, y: 80, dim: true },
    { x: 8, y: 78, dim: true }, { x: 92, y: 28, dim: true },
  ];
  const loopEdges: EdgeDef[] = [
    [0,1],[1,2],[2,6],[6,5],[5,0],
    [0,3],[3,1],[1,4],[4,2],[0,7],[2,8],
  ];
  return (
    <Frame bg={C.blueDeep}>
      <Chrome section="How It Works" page={5} />
      <Eyebrow style={{ marginBottom: SP.gap }}>04 — The Loop</Eyebrow>
      <Display size={T.title} color={C.paper} style={{ marginBottom: 60, maxWidth: 1400 }}>
        A three-step loop that learns from you.
      </Display>
      <div style={{ position: "relative", height: 280, marginBottom: 56 }}>
        <Synapse nodes={loopNodes} edges={loopEdges} active={[0,1,2,3,4]}
          width={1680} height={280} color={C.paper} faint={0.18} strokeWidth={0.4}
          style={{ position: "absolute", inset: 0 }} />
        {steps.map((s, i) => (
          <div key={s.n} style={{
            position: "absolute", top: "50%",
            left: ["18%", "50%", "82%"][i],
            transform: "translate(-50%, -130%)",
            fontFamily: '"Geist Mono", monospace', fontSize: T.tag, color: C.paperSoft, letterSpacing: "0.1em",
          }}>
            {s.n}
          </div>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 64 }}>
        {steps.map((s) => (
          <div key={s.n} style={{ borderTop: `2px solid ${C.paper}`, paddingTop: 24 }}>
            <Display size={56} color={C.paper} style={{ marginBottom: 20 }}>{s.title}</Display>
            <Body size={T.small}>{s.body}</Body>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function S06() {
  return (
    <Frame>
      <Chrome section="The Product" page={6} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.1fr", gap: 80, height: "100%", alignItems: "center" }}>
        <div>
          <Eyebrow style={{ marginBottom: SP.gap }}>05 — The Product</Eyebrow>
          <Display size={88} color={C.paper} style={{ marginBottom: 40 }}>
            One prompt.<br />Any subject.
          </Display>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {([
              ["Ask",       "Type, paste a doc, snap a photo of a textbook page, or talk."],
              ["Generate",  "Rewire builds a lesson tuned to your level and goals — in seconds."],
              ["Reinforce", "Daily 3-minute reviews lock it in. No streak shame, no busywork."],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} style={{ display: "flex", gap: 32, alignItems: "baseline", borderTop: `1px solid ${C.rule}`, paddingTop: 18 }}>
                <div style={{ width: 180, fontFamily: '"Geist", sans-serif', fontWeight: 600, fontSize: T.subtitle, color: C.paper }}>{k}</div>
                <Body size={T.small} style={{ flex: 1 }}>{v}</Body>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 36, alignItems: "center" }}>
          <PhoneFrame src="/pitch/app-cover.png" alt="Rewire splash" width={300} style={{ transform: "rotate(-4deg) translateY(20px)" }} />
          <PhoneFrame src="/pitch/app-prompt.png" alt="Rewire prompt" width={340} style={{ zIndex: 2 }} />
          <PhoneFrame src="/pitch/app-loading.png" alt="Rewire loading" width={300} style={{ transform: "rotate(4deg) translateY(20px)" }} />
        </div>
      </div>
    </Frame>
  );
}

function S07() {
  const stats = [
    { big: "3.8×", small: "better 7-day recall vs. passive video study (internal pilot, n=240)" },
    { big: "71%",  small: "of beta users active after 30 days (industry avg: 18%)" },
    { big: "4.6s", small: "median time to first lesson — fastest in category" },
  ];
  return (
    <Frame>
      <Chrome section="Early Results" page={7} />
      <Eyebrow style={{ marginBottom: SP.gap }}>06 — Traction</Eyebrow>
      <Display size={T.title} color={C.paper} style={{ marginBottom: 100, maxWidth: 1500 }}>
        Six months of closed beta. 2,400 learners.
      </Display>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 80 }}>
        {stats.map((s) => (
          <div key={s.big}>
            <div style={{ fontFamily: '"Geist", sans-serif', fontWeight: 600, fontSize: 240, lineHeight: 0.9, letterSpacing: "-0.05em", marginBottom: 32, color: C.paper }}>
              {s.big}
            </div>
            <Rule style={{ marginBottom: 24 }} />
            <Body size={T.small}>{s.small}</Body>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function S08() {
  const rows = [
    ["Students",          "Cramming a syllabus the night before the exam",    "Wants real recall, not a finished checklist"],
    ["Professionals",     "Onboarding to a new role or domain",               "Wants depth without taking a course"],
    ["Lifelong learners", "Reading constantly, retaining little",             "Wants what they read to actually stick"],
  ];
  return (
    <Frame>
      <Chrome section="Who It's For" page={8} />
      <Eyebrow style={{ marginBottom: SP.gap }}>07 — Audience</Eyebrow>
      <Display size={T.title} color={C.paper} style={{ marginBottom: 80, maxWidth: 1500 }}>
        Three users. One shared frustration.
      </Display>
      <div style={{ borderTop: `2px solid ${C.paper}` }}>
        {rows.map((r) => (
          <div key={r[0]} style={{ display: "grid", gridTemplateColumns: "1.1fr 1.4fr 1.6fr", gap: 48, padding: "36px 0", borderBottom: `1px solid ${C.rule}`, alignItems: "baseline" }}>
            <div style={{ fontFamily: '"Geist", sans-serif', fontWeight: 600, fontSize: T.subtitle, color: C.paper }}>{r[0]}</div>
            <Body size={T.small}>{r[1]}</Body>
            <Body size={T.small} color={C.paper}>{r[2]}</Body>
          </div>
        ))}
      </div>
      <Body size={T.small} color={C.paperFaint} style={{ marginTop: 44, fontFamily: '"Geist Mono", monospace', letterSpacing: "0.04em" }}>
        ↳ Initial wedge: Students. ~28M in US, willingness to pay $9/mo in survey (n=620).
      </Body>
    </Frame>
  );
}

function S09() {
  return (
    <Frame bg={C.blueDeep}>
      <Chrome section="The Market" page={9} />
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 100, height: "100%", alignItems: "center" }}>
        <div>
          <Eyebrow style={{ marginBottom: SP.gap }}>08 — Market</Eyebrow>
          <Display size={88} color={C.paper} style={{ marginBottom: 48 }}>
            Consumer ed-tech<br />is a{" "}
            <span style={{ opacity: 0.55 }}>$28B category</span>
            <br />with no AI-native winner.
          </Display>
          <Body size={T.body} style={{ maxWidth: 720 }}>
            Duolingo owns languages. Anki owns power users. The mainstream "learn anything" slot is open — and only an AI-native product can take it.
          </Body>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          {([
            ["TAM", "$28.4B", "Global consumer learning apps, 2025"],
            ["SAM", "$6.2B",  "English-speaking, paying users"],
            ["SOM", "$420M",  "5-year reachable, mid-case"],
          ] as [string, string, string][]).map(([k, v, sub]) => (
            <div key={k} style={{ display: "grid", gridTemplateColumns: "120px 1fr", alignItems: "baseline", gap: 32, padding: "24px 0", borderBottom: `1px solid ${C.rule}` }}>
              <div style={{ fontFamily: '"Geist Mono", monospace', fontSize: T.tag, color: C.paperSoft, letterSpacing: "0.1em" }}>{k}</div>
              <div>
                <div style={{ fontFamily: '"Geist", sans-serif', fontWeight: 600, fontSize: 88, lineHeight: 1, letterSpacing: "-0.04em", color: C.paper }}>{v}</div>
                <Body size={T.small} color={C.paperFaint} style={{ marginTop: 8 }}>{sub}</Body>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

function S10() {
  const items = [
    ["Q2 2026", "Public launch",      "iOS first. Free tier + Pro at $9/mo."],
    ["Q4 2026", "Android + Web",      "Full platform parity. Cross-device review queue."],
    ["Q2 2027", "Tutor Mode",         "Live conversational follow-up — voice-first, hands-free."],
    ["Q4 2027", "Rewire for Schools", "Classroom pilot — teacher dashboards, anonymized rollups."],
  ];
  return (
    <Frame>
      <Chrome section="Roadmap" page={10} />
      <Eyebrow style={{ marginBottom: SP.gap }}>09 — Roadmap</Eyebrow>
      <Display size={T.title} color={C.paper} style={{ marginBottom: 80, maxWidth: 1500 }}>
        Eighteen months from launch to platform.
      </Display>
      <div>
        {items.map(([when, what, detail], i) => (
          <div key={when} style={{
            display: "grid", gridTemplateColumns: "220px 1fr 2fr", gap: 48, alignItems: "baseline",
            padding: "28px 0",
            borderTop: i === 0 ? `2px solid ${C.paper}` : `1px solid ${C.rule}`,
          }}>
            <div style={{ fontFamily: '"Geist Mono", monospace', fontSize: T.tag, color: C.paperSoft, letterSpacing: "0.1em" }}>{when}</div>
            <div style={{ fontFamily: '"Geist", sans-serif', fontWeight: 600, fontSize: T.subtitle, color: C.paper }}>{what}</div>
            <Body size={T.small}>{detail}</Body>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function S11() {
  const team = [
    ["P. S.",  "CEO",     "Repeat founder. Ex-product at consumer learning company."],
    ["M. R.",  "CTO",     "Staff engineer. Built personalization systems at scale."],
    ["Dr. K.", "Science", "PhD cognitive science. Author on retrieval practice and memory."],
  ];
  return (
    <Frame>
      <Chrome section="The Team" page={11} />
      <Eyebrow style={{ marginBottom: SP.gap }}>10 — Team</Eyebrow>
      <Display size={56} color={C.paper} style={{ marginBottom: 56, maxWidth: 1500 }}>
        Operators who&apos;ve shipped consumer learning before.
      </Display>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 56 }}>
        {team.map(([initials, role, bio]) => (
          <div key={initials}>
            <ImagePlaceholder label={`portrait — ${role}`} ratio="4 / 3" style={{ marginBottom: 24 }} />
            <Display size={40} color={C.paper} style={{ marginBottom: 8 }}>{initials}</Display>
            <div style={{ fontFamily: '"Geist Mono", monospace', fontSize: T.tag, color: C.paperSoft, letterSpacing: "0.1em", marginBottom: 14 }}>{role}</div>
            <Body size={T.small}>{bio}</Body>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function S12() {
  return (
    <Frame bg={C.blueDeep}>
      <Chrome section="What's Next" page={12} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.7, pointerEvents: "none" }}>
        <Synapse nodes={HERO_NODES} edges={HERO_EDGES} active={HERO_ACTIVE}
          width={1920} height={1080} color={C.paper} faint={0.13} strokeWidth={0.13} />
      </div>
      <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Eyebrow style={{ marginBottom: 48 }}>11 — The Ask</Eyebrow>
        <Display size={120} color={C.paper}>
          Raising <span style={{ opacity: 0.6 }}>$3.5M seed</span><br />
          to ship Rewire to<br />
          a million learners.
        </Display>
        <div style={{ marginTop: 80, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 56, maxWidth: 1500 }}>
          {([
            ["18 months", "runway to Series A milestones"],
            ["Two hires", "senior iOS, learning scientist"],
            ["Q2 2026",   "public launch on the calendar"],
          ] as [string, string][]).map(([k, v]) => (
            <div key={k} style={{ borderTop: `1px solid ${C.rule}`, paddingTop: 24 }}>
              <div style={{ fontFamily: '"Geist", sans-serif', fontWeight: 600, fontSize: 64, color: C.paper, marginBottom: 12, letterSpacing: "-0.02em" }}>{k}</div>
              <Body size={T.small}>{v}</Body>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 80, fontFamily: '"Geist Mono", monospace', fontSize: T.tag, letterSpacing: "0.14em", textTransform: "uppercase", color: C.paper }}>
          ↳ hello@rewire.app
        </div>
      </div>
    </Frame>
  );
}

// ── Slide list ─────────────────────────────────────────────────────────────
const SLIDES = [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11, S12];

// ── Deck stage (scales 1920×1080 → viewport) ──────────────────────────────
export default function PitchDeck() {
  const [current, setCurrent] = useState(0);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const resize = () => {
      setScale(Math.min(window.innerWidth / 1920, window.innerHeight / 1080));
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " ") {
        e.preventDefault();
        setCurrent((p) => Math.min(p + 1, TOTAL - 1));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        setCurrent((p) => Math.max(p - 1, 0));
      } else if (e.key === "Home") {
        setCurrent(0);
      } else if (e.key === "End") {
        setCurrent(TOTAL - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const Slide = SLIDES[current];

  const prev = () => setCurrent((p) => Math.max(p - 1, 0));
  const next = () => setCurrent((p) => Math.min(p + 1, TOTAL - 1));

  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: C.ink, position: "relative" }}>
      {/* scaled slide canvas */}
      <div style={{
        position: "absolute", top: "50%", left: "50%",
        width: 1920, height: 1080,
        transform: `translate(-50%, -50%) scale(${scale})`,
        transformOrigin: "center center",
      }}>
        <Slide key={current} />
      </div>

      {/* transparent click overlay — sits above slide, below nav chrome */}
      <div
        style={{ position: "fixed", inset: 0, zIndex: 10, cursor: current < TOTAL - 1 ? "pointer" : "default" }}
        onClick={next}
      />

      {/* navigation dots */}
      <div style={{
        position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
        display: "flex", gap: 8, zIndex: 100,
      }}>
        {SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
            style={{
              width: i === current ? 24 : 8, height: 8, borderRadius: 4, border: "none",
              background: i === current ? C.paper : "rgba(242,239,232,0.3)",
              cursor: "pointer", padding: 0,
              transition: "width 0.2s ease, background 0.2s ease",
            }}
          />
        ))}
      </div>

      {/* arrow buttons */}
      {current > 0 && (
        <button onClick={(e) => { e.stopPropagation(); prev(); }}
          style={{ position: "fixed", left: 24, top: "50%", transform: "translateY(-50%)", background: "rgba(242,239,232,0.12)", border: "none", borderRadius: "50%", width: 48, height: 48, cursor: "pointer", color: C.paper, fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          ←
        </button>
      )}
      {current < TOTAL - 1 && (
        <button onClick={(e) => { e.stopPropagation(); next(); }}
          style={{ position: "fixed", right: 24, top: "50%", transform: "translateY(-50%)", background: "rgba(242,239,232,0.12)", border: "none", borderRadius: "50%", width: 48, height: 48, cursor: "pointer", color: C.paper, fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          →
        </button>
      )}
    </div>
  );
}

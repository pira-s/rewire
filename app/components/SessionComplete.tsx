"use client";
import { useEffect, useState } from "react";

interface VideoStat {
  chaosLevel: number;
  duration: number;
}

interface SessionCompleteProps {
  totalTime: number;
  topic: string;
  attentionScore: number;
  videos: VideoStat[];
  onLearnMore: () => void;
}

export function SessionComplete({
  totalTime,
  topic,
  attentionScore,
  videos,
  onLearnMore,
}: SessionCompleteProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    if (mins === 0) return `${secs}s`;
    return `${mins}m ${secs}s`;
  };

  // Last video per level = the one they actually passed
  const levelBars = [1, 2, 3, 4, 5].map((lvl) => {
    const matching = videos.filter((v) => v.chaosLevel === lvl);
    const last = matching[matching.length - 1];
    return {
      level: lvl,
      duration: last?.duration ?? 0,
      retries: Math.max(0, matching.length - 1),
    };
  });

  const maxDuration = Math.max(...levelBars.map((b) => b.duration), 1);
  const totalWatched = videos.length;
  const retries = Math.max(0, totalWatched - 5);
  const avgPerVideo = totalWatched > 0 ? Math.round(totalTime / totalWatched) : 0;

  const scoreColor =
    attentionScore >= 80 ? "#4ade80" : attentionScore >= 50 ? "#fbbf24" : "#f87171";
  const scoreLabel =
    attentionScore === 100
      ? "flawless — every level on the first try"
      : attentionScore >= 80
      ? "strong focus — barely any replays"
      : attentionScore >= 50
      ? "solid effort — a few retries needed"
      : "keep training — rewiring takes time";

  const stagger = (n: number): React.CSSProperties => ({
    opacity: mounted ? 1 : 0,
    transform: mounted ? "translateY(0)" : "translateY(24px)",
    transition: `opacity 0.55s ease ${n * 0.1}s, transform 0.55s cubic-bezier(0.16, 1, 0.3, 1) ${n * 0.1}s`,
  });

  const barColor = (level: number) => {
    if (level <= 2) return "linear-gradient(to top, #f59e0b, #fcd34d)";
    if (level === 3) return "linear-gradient(to top, #3b82f6, #93c5fd)";
    return "linear-gradient(to top, #818cf8, #c7d2fe)";
  };

  return (
    <div
      className="h-full w-full flex flex-col"
      style={{ background: "linear-gradient(160deg, #0d1b2e 0%, #1a3254 60%, #225482 100%)" }}
    >
      {/* Scrollable stats */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex flex-col items-center gap-4 px-5 pt-14 pb-6">

          {/* Topic */}
          <div className="text-center" style={stagger(0)}>
            <p className="text-white/40 uppercase mb-1" style={{ fontSize: 10, letterSpacing: "0.25em" }}>
              you just learned about
            </p>
            <p className="text-white text-2xl font-medium tracking-tight capitalize">{topic}</p>
          </div>

          {/* Attention score — hero */}
          <div
            className="w-full rounded-2xl p-5 text-center"
            style={{ background: "rgba(255,255,255,0.07)", ...stagger(1) }}
          >
            <p className="text-white/50 uppercase mb-3" style={{ fontSize: 10, letterSpacing: "0.2em" }}>
              attention score
            </p>
            <p className="text-6xl font-semibold tracking-tight" style={{ color: scoreColor }}>
              {attentionScore}%
            </p>
            <p className="text-white/40 text-xs mt-2">{scoreLabel}</p>
          </div>

          {/* Bar chart — focus per level */}
          <div
            className="w-full rounded-2xl p-5"
            style={{ background: "rgba(255,255,255,0.07)", ...stagger(2) }}
          >
            <p
              className="text-white/50 uppercase mb-4"
              style={{ fontSize: 10, letterSpacing: "0.2em" }}
            >
              attention span · chaotic → focused
            </p>
            <div className="flex items-end justify-between gap-2" style={{ height: 90 }}>
              {levelBars.map(({ level, duration, retries: r }) => (
                <div key={level} className="flex flex-col items-center gap-1.5 flex-1">
                  <div
                    className="w-full rounded-t-lg relative"
                    style={{
                      height: mounted ? `${Math.max((duration / maxDuration) * 100, 5)}%` : "0%",
                      background: barColor(level),
                      opacity: 0.65 + (level / 5) * 0.35,
                      transition: `height 0.8s cubic-bezier(0.16, 1, 0.3, 1) ${0.3 + level * 0.08}s`,
                    }}
                  >
                    {r > 0 && (
                      <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-red-400" />
                    )}
                  </div>
                  <span className="text-white/35" style={{ fontSize: 10 }}>
                    L{level}
                  </span>
                </div>
              ))}
            </div>
            {retries > 0 && (
              <p className="text-white/25 mt-2" style={{ fontSize: 10 }}>
                red dot = retry at that level
              </p>
            )}
          </div>

          {/* Stats grid */}
          <div className="w-full grid grid-cols-2 gap-3" style={stagger(3)}>
            <div
              className="rounded-xl p-4 text-center"
              style={{ background: "rgba(255,255,255,0.05)" }}
            >
              <p
                className="text-white/40 uppercase mb-1"
                style={{ fontSize: 10, letterSpacing: "0.15em" }}
              >
                total focus time
              </p>
              <p className="text-white text-xl font-medium tracking-tight">
                {formatTime(totalTime)}
              </p>
            </div>
            <div
              className="rounded-xl p-4 text-center"
              style={{ background: "rgba(255,255,255,0.05)" }}
            >
              <p
                className="text-white/40 uppercase mb-1"
                style={{ fontSize: 10, letterSpacing: "0.15em" }}
              >
                avg per video
              </p>
              <p className="text-white text-xl font-medium tracking-tight">
                {formatTime(avgPerVideo)}
              </p>
            </div>
            <div
              className="rounded-xl p-4 text-center"
              style={{ background: "rgba(255,255,255,0.05)" }}
            >
              <p
                className="text-white/40 uppercase mb-1"
                style={{ fontSize: 10, letterSpacing: "0.15em" }}
              >
                videos watched
              </p>
              <p className="text-white text-xl font-medium tracking-tight">{totalWatched}</p>
            </div>
            <div
              className="col-span-2 rounded-xl p-4 text-center"
              style={{
                background: retries === 0 ? "rgba(74,222,128,0.1)" : "rgba(255,255,255,0.05)",
                border: retries === 0 ? "1px solid rgba(74,222,128,0.2)" : "1px solid transparent",
              }}
            >
              <p
                className="uppercase mb-1"
                style={{
                  fontSize: 10,
                  letterSpacing: "0.15em",
                  color: retries === 0 ? "rgba(74,222,128,0.7)" : "rgba(255,255,255,0.4)",
                }}
              >
                retries
              </p>
              <p
                className="text-xl font-medium tracking-tight"
                style={{ color: retries === 0 ? "#4ade80" : "white" }}
              >
                {retries === 0 ? "zero — perfect run" : retries}
              </p>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom CTA */}
      <div
        className="flex-shrink-0 px-5 pt-5 pb-8"
        style={{
          background: "linear-gradient(to top, #225482 70%, transparent)",
          ...stagger(4),
        }}
      >
        <button
          onClick={onLearnMore}
          className="w-full py-4 rounded-2xl text-black font-semibold text-base tracking-tight"
          style={{ background: "white" }}
        >
          learn something else
        </button>
      </div>
    </div>
  );
}

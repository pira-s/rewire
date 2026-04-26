"use client";

import { useState } from "react";
import { Loading } from "./components/Loading";
import { Onboarding } from "./components/Onboarding";
import { LoadingTransition } from "./components/LoadingTransition";
import { VideoFeed } from "./components/VideoFeed";
import { SessionComplete } from "./components/SessionComplete";
import { DevNavigation } from "./components/DevNavigation";
import type { VideoEntry } from "./api/types";

type Screen = "loading" | "onboarding" | "loadingTransition" | "video" | "complete";

interface SessionStats {
  totalTime: number;
  longestVideo: number;
  attentionScore: number; // 0–100: % of levels completed on first try
}

const MAX_RETRIES_PER_LEVEL = 2;

const SUBWAY_SURFERS_URL = "https://res.cloudinary.com/dlmco5k4w/video/upload/q_auto/1_Minute_Subway_Surfer_Gameplay_-_TheWordler_886p_rjcsso";

const mockVideos = (topic: string) => [
  { id: 1, chaosLevel: 1 as const, duration: 15, caption: `Let's start with the basics of ${topic}. This is an introduction to help you understand the fundamental concepts.`, background: "subway-surfers", backgroundVideoUrl: SUBWAY_SURFERS_URL },
  { id: 2, chaosLevel: 2 as const, duration: 30, caption: `Diving deeper into ${topic}. Pay attention — these details connect the bigger picture together.`, background: "gameplay-medium", backgroundVideoUrl: SUBWAY_SURFERS_URL },
  { id: 3, chaosLevel: 3 as const, duration: 50, caption: `This is where ${topic} gets really interesting. Notice how your focus is naturally settling as we explore these ideas.`, background: "minecraft-calm", backgroundVideoUrl: SUBWAY_SURFERS_URL },
  { id: 4, chaosLevel: 4 as const, duration: 80, caption: `You're doing great. ${topic} has many layers, and you're building real understanding now.`, background: "minimal-motion", backgroundVideoUrl: SUBWAY_SURFERS_URL },
  { id: 5, chaosLevel: 5 as const, duration: 130, caption: `This final piece about ${topic} brings everything together. Deep attention like this leads to genuine insight.`, background: "gradient-still", backgroundVideoUrl: SUBWAY_SURFERS_URL },
];

export default function Home() {
  const [screen, setScreen] = useState<Screen>("loading");
  const [currentTopic, setCurrentTopic] = useState("");
  const [videos, setVideos] = useState<ReturnType<typeof mockVideos>>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [sessionStats, setSessionStats] = useState<SessionStats>({ totalTime: 0, longestVideo: 0, attentionScore: 100 });
  const [sessionEntries, setSessionEntries] = useState<VideoEntry[] | null>(null);
  const [isSessionReady, setIsSessionReady] = useState(false);

  // Adaptive progress tracking
  const [retriesAtLevel, setRetriesAtLevel] = useState(0);
  const [retryKey, setRetryKey] = useState(0);             // bumped to restart same video
  const [firstTryCompletions, setFirstTryCompletions] = useState(0);

  // ── onboarding → generate session ─────────────────────────────────────────
  const handleLoadingComplete = () => setScreen("onboarding");

  const handleStart = async (topic: string) => {
    setCurrentTopic(topic);
    setIsSessionReady(false);
    setSessionEntries(null);
    setRetryKey(0);
    setRetriesAtLevel(0);
    setFirstTryCompletions(0);
    setCurrentVideoIndex(0);
    setScreen("loadingTransition");

    try {
      const res = await fetch("/api/generate-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setSessionEntries(data.videos);
    } catch (err) {
      console.warn("[page] generate-session failed, using mock:", err);
    } finally {
      setIsSessionReady(true);
    }
  };

  const handleTransitionComplete = () => {
    if (sessionEntries) {
      setVideos(
        sessionEntries.map((v, i) => ({
          id: i + 1,
          chaosLevel: v.chaosLevel,
          duration: v.estimatedDuration,
          caption: v.script,
          background: v.backgroundVideoUrl,
          audioUrl: v.audioUrl,
          backgroundVideoUrl: v.backgroundVideoUrl,
        }))
      );
    } else {
      setVideos(mockVideos(currentTopic));
    }
    setScreen("video");
  };

  // ── adaptive video progression ────────────────────────────────────────────

  // User watched enough → advance to next level
  const handleWatched = () => {
    if (retriesAtLevel === 0) {
      // Completed on first try
      setFirstTryCompletions((prev) => prev + 1);
    }
    setRetriesAtLevel(0);
    setCurrentVideoIndex((prev) => prev + 1);
  };

  // User swiped too early
  const handleSkippedEarly = () => {
    if (retriesAtLevel < MAX_RETRIES_PER_LEVEL) {
      // Retry: restart the same video
      setRetriesAtLevel((prev) => prev + 1);
      setRetryKey((prev) => prev + 1);
    } else {
      // Mercy advance after 2 failed tries
      setRetriesAtLevel(0);
      setCurrentVideoIndex((prev) => prev + 1);
    }
  };

  // Session complete
  const handleComplete = (stats: { totalTime: number; longestVideo: number }) => {
    const attentionScore = Math.round((firstTryCompletions / Math.max(videos.length, 1)) * 100);
    setSessionStats({ ...stats, attentionScore });
    setScreen("complete");
  };

  // ── dev navigation ────────────────────────────────────────────────────────
  const handleDevNavigate = (s: string, videoIndex?: number) => {
    setRetriesAtLevel(0);
    setRetryKey(0);
    if (s === "video" && videoIndex !== undefined) {
      if (videos.length === 0) {
        const t = "Roman Empire";
        setCurrentTopic(t);
        setVideos(mockVideos(t));
      }
      setCurrentVideoIndex(videoIndex);
      setScreen("video");
    } else if (s === "complete") {
      if (!currentTopic) {
        setCurrentTopic("Roman Empire");
        setVideos(mockVideos("Roman Empire"));
      }
      setSessionStats({ totalTime: 305, longestVideo: 130, attentionScore: 80 });
      setScreen("complete");
    } else {
      setScreen(s as Screen);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-start py-10 gap-6">
      <div className="w-full max-w-3xl px-4">
        <DevNavigation
          onNavigate={handleDevNavigate}
          currentScreen={screen}
          currentVideoIndex={currentVideoIndex}
        />
      </div>

      {/* Phone frame */}
      <div
        className="relative dark flex-shrink-0"
        style={{
          width: 390,
          height: 844,
          borderRadius: 44,
          overflow: "hidden",
          border: "2px solid rgba(255,255,255,0.12)",
          boxShadow: "0 0 0 6px #1a1a1a, 0 40px 100px rgba(0,0,0,0.85), inset 0 0 0 1px rgba(255,255,255,0.04)",
        }}
      >
        {/* Dynamic island */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 bg-black rounded-full" style={{ width: 120, height: 34 }} />

        {/* Status bar */}
        <div className="absolute top-0 left-0 right-0 z-40 flex justify-between items-start px-8 pt-4 pointer-events-none">
          <span className="text-white text-[13px] font-semibold">9:41</span>
          <div className="flex items-center gap-[5px] mt-[3px]">
            <svg width="17" height="12" viewBox="0 0 17 12" fill="white">
              <rect x="0" y="6" width="3" height="6" rx="1" />
              <rect x="4.5" y="4" width="3" height="8" rx="1" />
              <rect x="9" y="2" width="3" height="10" rx="1" />
              <rect x="13.5" y="0" width="3" height="12" rx="1" opacity="0.3" />
            </svg>
            <svg width="16" height="12" viewBox="0 0 16 12" fill="white">
              <path d="M8 9.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" />
              <path d="M3.5 6.5A6.5 6.5 0 0 1 8 5a6.5 6.5 0 0 1 4.5 1.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <path d="M1 3.5A10.5 10.5 0 0 1 8 1a10.5 10.5 0 0 1 7 2.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.5" />
            </svg>
            <div className="flex items-center gap-[2px]">
              <div className="w-[22px] h-[11px] rounded-[3px] border border-white/60 flex items-center px-[2px]">
                <div className="h-[7px] bg-white rounded-[2px]" style={{ width: "70%" }} />
              </div>
              <div className="w-[2px] h-[5px] bg-white/50 rounded-r-[2px]" />
            </div>
          </div>
        </div>

        {/* App screens */}
        <div className="h-full w-full">
          {screen === "loading" && <Loading onComplete={handleLoadingComplete} />}
          {screen === "onboarding" && <Onboarding onStart={handleStart} />}
          {screen === "loadingTransition" && (
            <LoadingTransition onComplete={handleTransitionComplete} isReady={isSessionReady} />
          )}
          {screen === "video" && (
            <VideoFeed
              topic={currentTopic}
              videos={videos}
              currentVideoIndex={currentVideoIndex}
              retryKey={retryKey}
              onWatched={handleWatched}
              onSkippedEarly={handleSkippedEarly}
              onComplete={handleComplete}
            />
          )}
          {screen === "complete" && (
            <SessionComplete
              totalTime={sessionStats.totalTime}
              longestVideo={sessionStats.longestVideo}
              topic={currentTopic}
              videosCompleted={videos.length}
              attentionScore={sessionStats.attentionScore}
            />
          )}
        </div>

        {/* Home indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-50">
          <div className="w-32 h-1 bg-white/40 rounded-full" />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Loading } from "./components/Loading";
import { Onboarding } from "./components/Onboarding";
import { LoadingTransition } from "./components/LoadingTransition";
import { VideoFeed } from "./components/VideoFeed";
import { SessionComplete } from "./components/SessionComplete";
import { AttentionResetTransition } from "./components/AttentionResetTransition";
import { LevelIndicator } from "./components/LevelIndicator";
import type { VideoEntry, ChaosLevel } from "./api/types";

type Screen = "loading" | "onboarding" | "loadingTransition" | "video" | "attentionReset" | "complete";

interface VideoData {
  id: number;
  chaosLevel: ChaosLevel;
  duration: number;
  caption: string;
  background: string;
  audioUrl?: string;
  backgroundVideoUrl?: string;
}

interface SessionStats {
  totalTime: number;
  longestVideo: number;
  attentionScore: number;
}

const SUBWAY_SURFERS_URL =
  "https://res.cloudinary.com/dlmco5k4w/video/upload/q_auto/1_Minute_Subway_Surfer_Gameplay_-_TheWordler_886p_rjcsso";

// Per-level mock background URLs — high energy → calm, matching the real tier system
const MOCK_BG_URLS: Record<number, string> = {
  1: "https://res.cloudinary.com/dlmco5k4w/video/upload/q_auto/rewire/backgrounds/high/subway_surfers",
  2: "https://res.cloudinary.com/dlmco5k4w/video/upload/q_auto/rewire/backgrounds/high/minecraft_parkour",
  3: "https://res.cloudinary.com/dlmco5k4w/video/upload/q_auto/rewire/backgrounds/medium/lofi_city",
  4: "https://res.cloudinary.com/dlmco5k4w/video/upload/q_auto/rewire/backgrounds/low/nature_walk",
  5: "https://res.cloudinary.com/dlmco5k4w/video/upload/q_auto/rewire/backgrounds/low/rain_window",
};

const mockVideos = (topic: string): VideoData[] => [
  { id: 1, chaosLevel: 1, duration: 30,  caption: `Nobody talks about this, but ${topic} is genuinely wild. The stuff you were never taught is everywhere once you know where to look. Buckle up because this is about to completely change how you see ${topic}.`, background: "subway-surfers",   backgroundVideoUrl: MOCK_BG_URLS[1] ?? SUBWAY_SURFERS_URL },
  { id: 2, chaosLevel: 2, duration: 50,  caption: `Here's the thing about ${topic} that most people completely miss. There's a whole layer beneath what you usually hear, and once you see it you can't unsee it. Let's get into the part that actually matters.`, background: "gameplay-medium",  backgroundVideoUrl: MOCK_BG_URLS[2] ?? SUBWAY_SURFERS_URL },
  { id: 3, chaosLevel: 3, duration: 75,  caption: `${topic} is one of those things where the more you learn, the more interesting it gets. At its core it's about patterns and connections that shape a lot of what we experience.`, background: "minecraft-calm",  backgroundVideoUrl: MOCK_BG_URLS[3] ?? SUBWAY_SURFERS_URL },
  { id: 4, chaosLevel: 4, duration: 100, caption: `${topic} has a depth to it that rewards careful attention. When you take the time to really understand it, you start to see how it connects to bigger ideas and real patterns in the world.`, background: "minimal-motion",  backgroundVideoUrl: MOCK_BG_URLS[4] ?? SUBWAY_SURFERS_URL },
  { id: 5, chaosLevel: 5, duration: 120, caption: `By now you have a solid foundation in ${topic}. What started as an introduction has grown into something much richer — a real understanding of the principles and patterns that make ${topic} meaningful.`, background: "gradient-still",  backgroundVideoUrl: MOCK_BG_URLS[5] ?? SUBWAY_SURFERS_URL },
];

function entryToVideoData(entry: VideoEntry, id: number): VideoData {
  return {
    id,
    chaosLevel: entry.chaosLevel,
    duration: entry.estimatedDuration,
    caption: entry.script,
    background: entry.backgroundVideoUrl,
    audioUrl: entry.audioUrl,
    backgroundVideoUrl: entry.backgroundVideoUrl,
  };
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("loading");
  const [currentTopic, setCurrentTopic] = useState("");
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [sessionStats, setSessionStats] = useState<SessionStats>({ totalTime: 0, longestVideo: 0, attentionScore: 100 });
  const [firstVideo, setFirstVideo] = useState<VideoEntry | null>(null);
  const [isSessionReady, setIsSessionReady] = useState(false);

  // Pre-generated queue: keyed by chaos level, filled in the background while user watches
  const [prefetchQueue, setPrefetchQueue] = useState<Partial<Record<ChaosLevel, VideoData>>>({});
  // Pre-generated remedial queue: one retry video per level, ready for instant replay on failure
  const [remedialQueue, setRemedialQueue] = useState<Partial<Record<ChaosLevel, VideoData>>>({});

  // Adaptive state
  const [currentChaosLevel, setCurrentChaosLevel] = useState<ChaosLevel>(1);
  const [attemptsAtLevel, setAttemptsAtLevel] = useState(0);
  const [completedScripts, setCompletedScripts] = useState<string[]>([]);
  const [firstTryCompletions, setFirstTryCompletions] = useState(0);
  const [isGeneratingNext, setIsGeneratingNext] = useState(false);

  // ── onboarding → session start ────────────────────────────────────────────
  const handleLoadingComplete = () => setScreen("onboarding");

  const handleStart = async (topic: string) => {
    setCurrentTopic(topic);
    setIsSessionReady(false);
    setFirstVideo(null);
    setPrefetchQueue({});
    setRemedialQueue({});
    setCurrentVideoIndex(0);
    setCurrentChaosLevel(1);
    setAttemptsAtLevel(0);
    setCompletedScripts([]);
    setFirstTryCompletions(0);
    setScreen("loadingTransition");

    try {
      // Only generate level 1 — session starts as soon as it's ready (~5s)
      const res = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, chaosLevel: 1 as ChaosLevel, previousScripts: [], attemptNumber: 0 }),
      });
      if (!res.ok) throw new Error(await res.text());
      setFirstVideo(await res.json());
    } catch (err) {
      console.warn("[page] level 1 generation failed, using mock:", err);
    } finally {
      setIsSessionReady(true);
    }
  };

  // Background-generate a same-level remedial so failures are instant
  const prefetchRemedial = (topic: string, level: ChaosLevel, scripts: string[], attemptNumber: number, previousBackgroundUrl?: string) => {
    (async () => {
      try {
        const res = await fetch("/api/generate-video", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic, chaosLevel: level, previousScripts: scripts, attemptNumber, previousBackgroundUrl }),
        });
        if (!res.ok) return;
        const entry: VideoEntry = await res.json();
        setRemedialQueue((prev) => ({ ...prev, [level]: entryToVideoData(entry, Date.now()) }));
      } catch {
        // Silently fail
      }
    })();
  };

  // Background-generate levels 2–5 in parallel while user watches level 1
  const prefetchRemainingVideos = (topic: string, level1Script: string) => {
    const levels: ChaosLevel[] = [2, 3, 4, 5];
    levels.forEach(async (level) => {
      try {
        const res = await fetch("/api/generate-video", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ topic, chaosLevel: level, previousScripts: [level1Script], attemptNumber: 0 }),
        });
        if (!res.ok) return;
        const entry: VideoEntry = await res.json();
        setPrefetchQueue((prev) => ({ ...prev, [level]: entryToVideoData(entry, Date.now()) }));
      } catch {
        // Silently fail — on-demand generation handles the gap
      }
    });
    // Pre-generate a level 1 remedial so first-video failures are instant
    prefetchRemedial(topic, 1, [level1Script], 1);
  };

  const handleTransitionComplete = () => {
    const mocks = mockVideos(currentTopic);
    const video1 = firstVideo ? entryToVideoData(firstVideo, 1) : mocks[0];
    setVideos([video1]);
    setScreen("video");

    if (firstVideo) {
      // Real generation succeeded — prefetch remaining levels in background
      prefetchRemainingVideos(currentTopic, firstVideo.script);
    } else {
      // Generation failed — seed queue with mocks so there's no spinner
      const queueFromMocks: Partial<Record<ChaosLevel, VideoData>> = {};
      mocks.slice(1).forEach((v) => { queueFromMocks[v.chaosLevel] = v; });
      setPrefetchQueue(queueFromMocks);
    }
  };

  // ── on-demand video generation ────────────────────────────────────────────
  const generateVideo = async (
    topic: string,
    chaosLevel: ChaosLevel,
    previousScripts: string[],
    attemptNumber: number,
    previousBackgroundUrl?: string
  ): Promise<VideoData> => {
    try {
      const res = await fetch("/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, chaosLevel, previousScripts, attemptNumber, previousBackgroundUrl }),
      });
      if (!res.ok) throw new Error(await res.text());
      const entry: VideoEntry = await res.json();
      return entryToVideoData(entry, Date.now());
    } catch (err) {
      console.warn(`[page] generate-video failed for level ${chaosLevel}, using mock:`, err);
      const mock = mockVideos(topic).find((v) => v.chaosLevel === chaosLevel);
      return mock ?? mockVideos(topic)[0];
    }
  };

  // ── adaptive video progression ────────────────────────────────────────────
  const handleWatched = async () => {
    const passedVideo = videos[currentVideoIndex];
    const newCompletedScripts = [...completedScripts, passedVideo.caption];

    if (attemptsAtLevel === 0) setFirstTryCompletions((p) => p + 1);
    setCompletedScripts(newCompletedScripts);
    setAttemptsAtLevel(0);

    if (currentChaosLevel >= 5) {
      const totalTime = videos.reduce((s, v) => s + v.duration, 0);
      const longestVideo = Math.max(...videos.map((v) => v.duration));
      const finalFirstTry = attemptsAtLevel === 0 ? firstTryCompletions + 1 : firstTryCompletions;
      const attentionScore = Math.round((finalFirstTry / 5) * 100);
      setSessionStats({ totalTime, longestVideo, attentionScore });
      setScreen("attentionReset");
      return;
    }

    const nextLevel = (currentChaosLevel + 1) as ChaosLevel;

    const currentBg = passedVideo.backgroundVideoUrl;

    // Use pre-fetched video if ready — instant transition
    const prefetched = prefetchQueue[nextLevel];
    if (prefetched) {
      setPrefetchQueue((prev) => { const n = { ...prev }; delete n[nextLevel]; return n; });
      setVideos((prev) => [...prev, prefetched]);
      setCurrentChaosLevel(nextLevel);
      setCurrentVideoIndex((prev) => prev + 1);
      prefetchRemedial(currentTopic, nextLevel, newCompletedScripts, 1, prefetched.backgroundVideoUrl);
      return;
    }

    // Not ready yet — generate on demand
    setIsGeneratingNext(true);
    try {
      const next = await generateVideo(currentTopic, nextLevel, newCompletedScripts, 0, currentBg);
      setVideos((prev) => [...prev, next]);
      setCurrentChaosLevel(nextLevel);
      setCurrentVideoIndex((prev) => prev + 1);
      prefetchRemedial(currentTopic, nextLevel, [...newCompletedScripts, next.caption], 1, next.backgroundVideoUrl);
    } catch (err) {
      console.error("[page] failed to generate next video:", err);
    } finally {
      setIsGeneratingNext(false);
    }
  };

  const handleSkippedEarly = async (watchedFraction: number) => {
    const DROP_THRESHOLD = 0.25;

    const currentBg = videos[currentVideoIndex]?.backgroundVideoUrl;

    if (watchedFraction < DROP_THRESHOLD && currentChaosLevel > 1) {
      const lowerLevel = (currentChaosLevel - 1) as ChaosLevel;
      setCurrentChaosLevel(lowerLevel);
      setAttemptsAtLevel(0);
      setIsGeneratingNext(true);
      try {
        const priorScripts = completedScripts.slice(0, lowerLevel - 1);
        const demoted = await generateVideo(currentTopic, lowerLevel, priorScripts, 0, currentBg);
        setVideos((prev) => [...prev, demoted]);
        setCurrentVideoIndex((prev) => prev + 1);
      } catch (err) {
        console.error("[page] failed to generate demoted video:", err);
      } finally {
        setIsGeneratingNext(false);
      }
      return;
    }

    // Same level, different angle — check remedial queue first for instant transition
    const newAttempts = attemptsAtLevel + 1;
    setAttemptsAtLevel(newAttempts);

    const queued = remedialQueue[currentChaosLevel];
    if (queued) {
      setRemedialQueue((prev) => { const n = { ...prev }; delete n[currentChaosLevel]; return n; });
      setVideos((prev) => [...prev, queued]);
      setCurrentVideoIndex((prev) => prev + 1);
      prefetchRemedial(currentTopic, currentChaosLevel, completedScripts, newAttempts + 1, queued.backgroundVideoUrl);
      return;
    }

    setIsGeneratingNext(true);
    try {
      const remedial = await generateVideo(currentTopic, currentChaosLevel, completedScripts, newAttempts, currentBg);
      setVideos((prev) => [...prev, remedial]);
      setCurrentVideoIndex((prev) => prev + 1);
      prefetchRemedial(currentTopic, currentChaosLevel, [...completedScripts, remedial.caption], newAttempts + 1, remedial.backgroundVideoUrl);
    } catch (err) {
      console.error("[page] failed to generate remedial video:", err);
    } finally {
      setIsGeneratingNext(false);
    }
  };

  // ── learn more / restart ─────────────────────────────────────────────────
  const handleLearnMore = () => {
    setCurrentTopic("");
    setVideos([]);
    setCurrentVideoIndex(0);
    setCurrentChaosLevel(1);
    setAttemptsAtLevel(0);
    setCompletedScripts([]);
    setFirstTryCompletions(0);
    setSessionStats({ totalTime: 0, longestVideo: 0, attentionScore: 100 });
    setScreen("onboarding");
  };

  // ── dev navigation ────────────────────────────────────────────────────────
  const handleDevNavigate = (s: string, videoIndex?: number) => {
    setAttemptsAtLevel(0);
    setIsGeneratingNext(false);
    if (s === "video" && videoIndex !== undefined) {
      if (videos.length === 0) {
        const t = "Roman Empire";
        setCurrentTopic(t);
        setVideos(mockVideos(t));
      }
      setCurrentVideoIndex(videoIndex);
      setCurrentChaosLevel(((videoIndex % 5) + 1) as ChaosLevel);
      setScreen("video");
    } else if (s === "complete") {
      const t = currentTopic || "Roman Empire";
      if (!currentTopic) setCurrentTopic(t);
      if (videos.length === 0) setVideos(mockVideos(t));
      setSessionStats({ totalTime: 305, longestVideo: 120, attentionScore: 80 });
      setScreen("complete");
    } else {
      setScreen(s as Screen);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-start py-10 gap-6">
{/* Phone + level indicator */}
      <div className="flex flex-row items-center gap-8">
        <LevelIndicator currentLevel={currentChaosLevel} visible={screen === "video"} />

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
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 bg-black rounded-full" style={{ width: 120, height: 34 }} />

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

        <div className="h-full w-full">
          {screen === "loading" && <Loading onComplete={handleLoadingComplete} />}
          {screen === "onboarding" && <Onboarding onStart={handleStart} />}
          {screen === "loadingTransition" && (
            <LoadingTransition onComplete={handleTransitionComplete} isReady={isSessionReady} />
          )}
          {screen === "video" && !isGeneratingNext && (
            <button
              onClick={handleWatched}
              className="absolute top-20 right-3 z-50 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full border border-white/20 transition"
            >
              Next →
            </button>
          )}
          {screen === "video" && !isGeneratingNext && (
            <VideoFeed
              topic={currentTopic}
              videos={videos}
              currentVideoIndex={currentVideoIndex}
              retryKey={0}
              onWatched={handleWatched}
              onSkippedEarly={handleSkippedEarly}
            />
          )}
          {screen === "video" && isGeneratingNext && (
            <div className="h-full w-full bg-black flex flex-col items-center justify-center gap-4">
              <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
              <p className="text-white/60 text-sm tracking-wide">
                {attemptsAtLevel > 0 ? "finding a new angle..." : "building your next video..."}
              </p>
            </div>
          )}
          {screen === "attentionReset" && (
            <AttentionResetTransition onComplete={() => setScreen("complete")} />
          )}
          {screen === "complete" && (
            <SessionComplete
              totalTime={sessionStats.totalTime}
              topic={currentTopic}
              attentionScore={sessionStats.attentionScore}
              videos={videos}
              onLearnMore={handleLearnMore}
            />
          )}
        </div>

        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-50">
          <div className="w-32 h-1 bg-white/40 rounded-full" />
        </div>
      </div>
      </div>
    </div>
  );
}

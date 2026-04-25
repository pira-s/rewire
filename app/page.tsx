"use client";

import { useState } from "react";
import { Loading } from "./components/Loading";
import { Onboarding } from "./components/Onboarding";
import { LoadingTransition } from "./components/LoadingTransition";
import { VideoFeed } from "./components/VideoFeed";
import { SessionComplete } from "./components/SessionComplete";
import { DevNavigation } from "./components/DevNavigation";

type Screen = "loading" | "onboarding" | "loadingTransition" | "video" | "complete";

interface SessionStats {
  totalTime: number;
  longestVideo: number;
}

const generateVideos = (topic: string) => [
  {
    id: 1,
    chaosLevel: 1,
    duration: 15,
    caption: `Let's start with the basics of ${topic}. This is an introduction to help you understand the fundamental concepts that will build your knowledge.`,
    background: "subway-surfers",
  },
  {
    id: 2,
    chaosLevel: 2,
    duration: 30,
    caption: `Now we're diving deeper into ${topic}. Pay attention to these key details as they will help you connect the dots and see the bigger picture.`,
    background: "gameplay-medium",
  },
  {
    id: 3,
    chaosLevel: 3,
    duration: 50,
    caption: `This is where ${topic} gets really interesting. Notice how your focus is naturally settling as we explore these more complex ideas together.`,
    background: "minecraft-calm",
  },
  {
    id: 4,
    chaosLevel: 4,
    duration: 80,
    caption: `You're doing great. ${topic} has many layers, and you're building real understanding now. Take a moment to appreciate how much you've learned already.`,
    background: "minimal-motion",
  },
  {
    id: 5,
    chaosLevel: 5,
    duration: 130,
    caption: `This final piece about ${topic} brings everything together. You've successfully maintained focus for several minutes. This is the kind of deep attention that leads to genuine learning and insight.`,
    background: "gradient-still",
  },
];

export default function Home() {
  const [screen, setScreen] = useState<Screen>("loading");
  const [currentTopic, setCurrentTopic] = useState("");
  const [videos, setVideos] = useState<ReturnType<typeof generateVideos>>([]);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [sessionStats, setSessionStats] = useState<SessionStats>({
    totalTime: 0,
    longestVideo: 0,
  });

  const handleLoadingComplete = () => setScreen("onboarding");

  const handleStart = (topic: string) => {
    setCurrentTopic(topic);
    setVideos(generateVideos(topic));
    setCurrentVideoIndex(0);
    setScreen("loadingTransition");
  };

  const handleTransitionComplete = () => setScreen("video");

  const handleNextVideo = () => setCurrentVideoIndex((prev) => prev + 1);

  const handleComplete = (stats: SessionStats) => {
    setSessionStats(stats);
    setScreen("complete");
  };

  const handleDevNavigate = (s: string, videoIndex?: number) => {
    if (s === "video" && videoIndex !== undefined) {
      if (videos.length === 0) {
        const defaultTopic = "Roman Empire";
        setCurrentTopic(defaultTopic);
        setVideos(generateVideos(defaultTopic));
      }
      setCurrentVideoIndex(videoIndex);
      setScreen("video");
    } else if (s === "complete") {
      if (!currentTopic) {
        setCurrentTopic("Roman Empire");
        setVideos(generateVideos("Roman Empire"));
      }
      setSessionStats({ totalTime: 305, longestVideo: 130 });
      setScreen("complete");
    } else {
      setScreen(s as Screen);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-start py-10 gap-6">
      {/* Dev toolbar — sits above the phone */}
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
        <div
          className="absolute top-3 left-1/2 -translate-x-1/2 z-50 bg-black rounded-full"
          style={{ width: 120, height: 34 }}
        />

        {/* Status bar */}
        <div className="absolute top-0 left-0 right-0 z-40 flex justify-between items-start px-8 pt-4 pb-0 pointer-events-none">
          <span className="text-white text-[13px] font-semibold">9:41</span>
          <div className="flex items-center gap-[5px] mt-[3px]">
            {/* Signal */}
            <svg width="17" height="12" viewBox="0 0 17 12" fill="white">
              <rect x="0" y="6" width="3" height="6" rx="1" />
              <rect x="4.5" y="4" width="3" height="8" rx="1" />
              <rect x="9" y="2" width="3" height="10" rx="1" />
              <rect x="13.5" y="0" width="3" height="12" rx="1" opacity="0.3" />
            </svg>
            {/* Wifi */}
            <svg width="16" height="12" viewBox="0 0 16 12" fill="white">
              <path d="M8 9.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" />
              <path d="M3.5 6.5A6.5 6.5 0 0 1 8 5a6.5 6.5 0 0 1 4.5 1.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <path d="M1 3.5A10.5 10.5 0 0 1 8 1a10.5 10.5 0 0 1 7 2.5" stroke="white" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.5" />
            </svg>
            {/* Battery */}
            <div className="flex items-center gap-[2px]">
              <div className="w-[22px] h-[11px] rounded-[3px] border border-white/60 relative flex items-center px-[2px]">
                <div className="h-[7px] bg-white rounded-[2px]" style={{ width: "70%" }} />
              </div>
              <div className="w-[2px] h-[5px] bg-white/50 rounded-r-[2px]" />
            </div>
          </div>
        </div>

        {/* App content */}
        <div className="h-full w-full">
          {screen === "loading" && <Loading onComplete={handleLoadingComplete} />}
          {screen === "onboarding" && <Onboarding onStart={handleStart} />}
          {screen === "loadingTransition" && (
            <LoadingTransition onComplete={handleTransitionComplete} />
          )}
          {screen === "video" && (
            <VideoFeed
              topic={currentTopic}
              videos={videos}
              currentVideoIndex={currentVideoIndex}
              onNextVideo={handleNextVideo}
              onComplete={handleComplete}
            />
          )}
          {screen === "complete" && (
            <SessionComplete
              totalTime={sessionStats.totalTime}
              longestVideo={sessionStats.longestVideo}
              topic={currentTopic}
              videosCompleted={videos.length}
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

import { useState, useEffect, useRef } from "react";
import { ProgressArc } from "./ProgressArc";

const WATCH_THRESHOLD = 0.75;

const CHAOS_PLAYBACK_RATE: Record<number, number> = {
  1: 1.5,
  2: 1.25,
  3: 1.0,
  4: 0.85,
  5: 0.75,
};

interface Video {
  id: number;
  chaosLevel: number;
  duration: number;
  caption: string;
  background: string;
  audioUrl?: string;
  backgroundVideoUrl?: string;
}

interface VideoFeedProps {
  topic: string;
  videos: Video[];
  currentVideoIndex: number;
  retryKey: number;
  onWatched: () => void;
  onSkippedEarly: () => void;
  onComplete: (stats: { totalTime: number; longestVideo: number }) => void;
}

export function VideoFeed({
  topic,
  videos,
  currentVideoIndex,
  retryKey,
  onWatched,
  onSkippedEarly,
  onComplete,
}: VideoFeedProps) {
  const [progress, setProgress] = useState(0);
  const [highlightedWords, setHighlightedWords] = useState(0);
  const [showEarlyMsg, setShowEarlyMsg] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartY = useRef(0);
  const lastWheelTime = useRef(0);
  const fallbackTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef(0);

  const currentVideo = videos[currentVideoIndex];
  const words = currentVideo?.caption?.split(" ") ?? [];

  const shouldShowCard = (currentVideo?.chaosLevel ?? 0) < 5;
  const shouldShowEncouragement = currentVideo?.chaosLevel === 3;

  const clearFallback = () => {
    if (fallbackTimer.current) {
      clearInterval(fallbackTimer.current);
      fallbackTimer.current = null;
    }
  };

  const updateProgress = (frac: number) => {
    const pct = Math.min(frac * 100, 100);
    progressRef.current = pct;
    setProgress(pct);
    setHighlightedWords(Math.floor(frac * words.length));
    setUnlocked(frac >= WATCH_THRESHOLD);
  };

  const handleWatched = () => {
    clearFallback();
    if (currentVideoIndex < videos.length - 1) {
      onWatched();
    } else {
      const totalTime = videos.reduce((s, v) => s + v.duration, 0);
      const longestVideo = Math.max(...videos.map((v) => v.duration));
      onComplete({ totalTime, longestVideo });
    }
  };

  const tryAdvance = () => {
    if (progressRef.current / 100 >= WATCH_THRESHOLD) {
      handleWatched();
    } else {
      setShowEarlyMsg(true);
      setTimeout(() => setShowEarlyMsg(false), 1800);
      onSkippedEarly();
    }
  };

  // Reset + load media on video change or retry
  useEffect(() => {
    if (!currentVideo) return;

    setProgress(0);
    setHighlightedWords(0);
    setUnlocked(false);
    setShowEarlyMsg(false);
    progressRef.current = 0;
    clearFallback();

    if (videoRef.current) {
      if (currentVideo.backgroundVideoUrl) {
        videoRef.current.src = currentVideo.backgroundVideoUrl;
        videoRef.current.currentTime = 0;
        videoRef.current.playbackRate = CHAOS_PLAYBACK_RATE[currentVideo.chaosLevel] ?? 1;
        videoRef.current.play().catch(() => {});
      } else {
        videoRef.current.removeAttribute("src");
      }
    }

    if (audioRef.current) {
      if (currentVideo.audioUrl) {
        audioRef.current.src = currentVideo.audioUrl;
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      } else {
        audioRef.current.removeAttribute("src");
        const totalMs = currentVideo.duration * 1000;
        const tickMs = 100;
        let elapsed = 0;
        fallbackTimer.current = setInterval(() => {
          elapsed += tickMs;
          const frac = Math.min(elapsed / totalMs, 1);
          updateProgress(frac);
          if (frac >= 1) {
            clearFallback();
            handleWatched();
          }
        }, tickMs);
      }
    }

    return clearFallback;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentVideoIndex, retryKey]);

  const handleTimeUpdate = () => {
    const el = audioRef.current;
    if (!el || !el.duration) return;
    updateProgress(el.currentTime / el.duration);
  };

  const handleAudioEnded = () => handleWatched();

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartY.current - e.changedTouches[0].clientY;
    if (diff > 50) tryAdvance();
  };

  // Teammate's wheel scroll — same threshold logic
  const handleWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now - lastWheelTime.current < 800) return;
    if (e.deltaY > 30) {
      lastWheelTime.current = now;
      tryAdvance();
    }
  };

  const handleClick = () => tryAdvance();

  const getBgClass = () => {
    const c = currentVideo?.chaosLevel ?? 1;
    if (c === 1) return "bg-gradient-to-br from-purple-900 via-pink-800 to-orange-700";
    if (c === 2) return "bg-gradient-to-br from-blue-900 via-teal-800 to-green-700";
    if (c === 3) return "bg-gradient-to-br from-slate-800 via-slate-700 to-slate-600";
    if (c === 4) return "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700";
    return "bg-gradient-to-b from-[#0f1419] to-[#0A0A0F]";
  };

  const getFrostedOpacity = () => {
    const c = currentVideo?.chaosLevel ?? 1;
    if (c <= 2) return "bg-white/10 backdrop-blur-md";
    if (c === 3) return "bg-white/15 backdrop-blur-lg";
    return "bg-white/5 backdrop-blur-sm";
  };

  if (!currentVideo) {
    return (
      <div className="h-full w-full bg-black flex items-center justify-center">
        <p className="text-white/60">Loading...</p>
      </div>
    );
  }

  return (
    <div
      className={`h-full w-full relative ${currentVideo.backgroundVideoUrl ? "bg-black" : getBgClass()} transition-all duration-1000`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
      onClick={handleClick}
    >
      {currentVideo.backgroundVideoUrl && (
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      <audio ref={audioRef} onTimeUpdate={handleTimeUpdate} onEnded={handleAudioEnded} />

      <div className="absolute inset-0 bg-black/30 z-[1]" />

      {showEarlyMsg && (
        <div className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
          <div className="bg-black/80 backdrop-blur-md rounded-2xl px-6 py-3 flex items-center gap-2 animate-bounce-in">
            <span className="text-2xl">🔒</span>
            <p className="text-white font-medium tracking-wide">keep watching to level up</p>
          </div>
        </div>
      )}

      <div className="absolute top-0 left-0 right-0 p-5 flex justify-between items-start z-10">
        <div className="px-3 py-1.5 bg-white/10 backdrop-blur-sm rounded-full">
          <span className="text-white/90 text-sm tracking-wide">{topic}</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <ProgressArc current={currentVideoIndex} total={videos.length} />
          <span className="text-xs">{unlocked ? "✅" : "🔒"}</span>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-5 z-10">
        {shouldShowEncouragement && (
          <p className="text-white/50 text-center mb-3 text-sm tracking-wide">
            your focus is building
          </p>
        )}

        {shouldShowCard ? (
          <div className={`${getFrostedOpacity()} rounded-2xl p-5`}>
            <p className="text-white text-sm leading-relaxed tracking-wide">
              {words.map((word, i) => (
                <span key={i} className={`transition-colors duration-200 ${i < highlightedWords ? "text-amber-400" : "text-white/80"}`}>
                  {word}{" "}
                </span>
              ))}
            </p>
          </div>
        ) : (
          <p className="text-white text-sm text-center leading-relaxed tracking-wide px-4">
            {words.map((word, i) => (
              <span key={i} className={`transition-colors duration-200 ${i < highlightedWords ? "text-amber-400" : "text-white/80"}`}>
                {word}{" "}
              </span>
            ))}
          </p>
        )}

        <div className="mt-4 relative h-1.5 rounded-full bg-white/20 overflow-visible">
          <div
            className={`h-full rounded-full transition-all duration-100 ${unlocked ? "bg-green-400" : "bg-amber-400"}`}
            style={{ width: `${progress}%` }}
          />
          <div className="absolute top-1/2 -translate-y-1/2 w-[2px] h-3 rounded-full bg-white/60" style={{ left: "75%" }} />
          <span className="absolute -top-5 text-[9px] text-white/40 -translate-x-1/2" style={{ left: "75%" }}>
            {unlocked ? "✓" : "75%"}
          </span>
        </div>

        <div className="mt-3 flex justify-center gap-1">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="w-1 bg-amber-400/40 rounded-full animate-pulse"
              style={{ height: `${Math.random() * 14 + 6}px`, animationDelay: `${i * 0.05}s`, animationDuration: "0.8s" }}
            />
          ))}
        </div>
      </div>

      {unlocked && (
        <div className="absolute bottom-28 left-1/2 -translate-x-1/2 z-10">
          <div className="flex flex-col items-center gap-1 opacity-70">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-white animate-bounce">
              <path d="M12 5L12 19M12 5L7 10M12 5L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-white/60 text-[10px] tracking-widest uppercase">swipe up</span>
          </div>
        </div>
      )}

      <style>{`
        @keyframes bounce-in {
          0% { transform: scale(0.8); opacity: 0; }
          60% { transform: scale(1.05); opacity: 1; }
          100% { transform: scale(1); }
        }
        .animate-bounce-in { animation: bounce-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
}

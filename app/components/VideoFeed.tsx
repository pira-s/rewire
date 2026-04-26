import { useState, useEffect, useRef, useMemo } from "react";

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
  onSkippedEarly: (watchedFraction: number) => void;
}

export function VideoFeed({
  topic,
  videos,
  currentVideoIndex,
  retryKey,
  onWatched,
  onSkippedEarly,
}: VideoFeedProps) {
  const [progress, setProgress] = useState(0);
  const [highlightedWords, setHighlightedWords] = useState(0);
  const [showEarlyMsg, setShowEarlyMsg] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const touchStartY = useRef(0);
  const lastWheelTime = useRef(0);
  const lastClickTime = useRef(0);
  const lastTouchAdvanceTime = useRef(0);
  const fallbackTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const currentVideo = videos[currentVideoIndex];
  const shouldShowEncouragement = currentVideo?.chaosLevel === 3;

  const captionChunks = useMemo(() => {
    const text = currentVideo?.caption ?? "";
    const rawParts = text.split(/(?<=[.!?,])\s+/);
    const chunks: string[] = [];
    for (const part of rawParts) {
      const partWords = part.trim().split(" ");
      if (partWords.length <= 6) {
        chunks.push(part.trim());
      } else {
        for (let i = 0; i < partWords.length; i += 6) {
          chunks.push(partWords.slice(i, i + 6).join(" "));
        }
      }
    }
    let wordIdx = 0;
    return chunks.map((chunk) => {
      const chunkWords = chunk.split(" ");
      const start = wordIdx;
      wordIdx += chunkWords.length;
      return { chunkWords, start, end: wordIdx };
    });
  }, [currentVideo?.caption]);

  const clearFallback = () => {
    if (fallbackTimer.current) {
      clearInterval(fallbackTimer.current);
      fallbackTimer.current = null;
    }
  };

  const stopRaf = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const startRaf = () => {
    stopRaf();
    const tick = () => {
      const el = audioRef.current;
      if (el && !el.paused && el.duration) {
        updateProgress(el.currentTime / el.duration);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const updateProgress = (frac: number) => {
    const pct = Math.min(frac * 100, 100);
    progressRef.current = pct;
    setProgress(pct);
    const totalWords = currentVideo?.caption?.split(" ").length ?? 0;
    setHighlightedWords(Math.floor(frac * totalWords));
    setUnlocked(frac >= WATCH_THRESHOLD);
  };

  const handleWatched = () => {
    clearFallback();
    onWatched();
  };

  const tryPlayAudio = () => {
    const el = audioRef.current;
    if (el && el.src && el.paused) {
      el.play()
        .then(() => clearFallback())
        .catch((e) => console.warn("[audio] play blocked:", e));
    }
  };

  const tryAdvance = () => {
    if (showEarlyMsg) return;
    if (progressRef.current / 100 >= WATCH_THRESHOLD) {
      handleWatched();
    } else {
      setShowEarlyMsg(true);
      setTimeout(() => setShowEarlyMsg(false), 1200);
      onSkippedEarly(progressRef.current / 100);
    }
  };

  // Prime the browser cache for the next video's background while the current one plays.
  // Audio is base64 so it's already in memory; only the Cloudinary video URL needs warming.
  useEffect(() => {
    const next = videos[currentVideoIndex + 1];
    if (!next?.backgroundVideoUrl) return;
    const vid = document.createElement("video");
    vid.preload = "auto";
    vid.src = next.backgroundVideoUrl;
    return () => { vid.src = ""; };
  }, [videos, currentVideoIndex]);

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

    const startFallbackTimer = (durationSec: number) => {
      clearFallback();
      const totalMs = durationSec * 1000;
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
    };

    if (audioRef.current) {
      if (currentVideo.audioUrl) {
        audioRef.current.src = currentVideo.audioUrl;
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {
          // Autoplay blocked — fallback timer drives progress until user taps
          console.warn("[audio] autoplay blocked, starting fallback timer");
          startFallbackTimer(currentVideo.duration);
        });
      } else {
        audioRef.current.removeAttribute("src");
        startFallbackTimer(currentVideo.duration);
      }
    }

    return () => { clearFallback(); stopRaf(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentVideoIndex, retryKey]);

  const handleAudioEnded = () => { stopRaf(); handleWatched(); };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStartY.current - e.changedTouches[0].clientY;
    if (diff > 50) {
      lastTouchAdvanceTime.current = Date.now();
      tryPlayAudio();
      tryAdvance();
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now - lastWheelTime.current < 800) return;
    if (e.deltaY > 30) {
      lastWheelTime.current = now;
      tryPlayAudio();
      tryAdvance();
    }
  };

  const handleClick = () => {
    const now = Date.now();
    if (now - lastClickTime.current < 800) return;
    if (now - lastTouchAdvanceTime.current < 500) return;
    lastClickTime.current = now;
    tryPlayAudio();
    tryAdvance();
  };

  const getBgClass = () => {
    const c = currentVideo?.chaosLevel ?? 1;
    if (c === 1) return "bg-gradient-to-br from-purple-900 via-pink-800 to-orange-700";
    if (c === 2) return "bg-gradient-to-br from-blue-900 via-teal-800 to-green-700";
    if (c === 3) return "bg-gradient-to-br from-slate-800 via-slate-700 to-slate-600";
    if (c === 4) return "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700";
    return "bg-gradient-to-b from-[#0f1419] to-[#0A0A0F]";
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

      <audio
        ref={audioRef}
        onEnded={handleAudioEnded}
        onPlay={() => { clearFallback(); startRaf(); }}
        onPause={() => stopRaf()}
        onCanPlayThrough={() => {
          audioRef.current?.play().then(() => { clearFallback(); startRaf(); }).catch(() => {});
        }}
      />

      <div className="absolute inset-0 bg-black/20 z-[1]" />
      <div className="absolute bottom-0 left-0 right-0 h-[42vh] bg-gradient-to-t from-black/85 via-black/40 to-transparent z-[2] pointer-events-none" />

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
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-10 flex flex-col justify-end px-5 pb-8" style={{ minHeight: "33vh" }}>
        {unlocked && (
          <div className="flex flex-col items-center gap-1 mb-4 opacity-70">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-white animate-bounce">
              <path d="M12 5L12 19M12 5L7 10M12 5L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-white/60 text-[10px] tracking-widest uppercase">swipe up</span>
          </div>
        )}

        {shouldShowEncouragement && (
          <p className="text-white/50 text-center mb-3 text-sm tracking-wide">
            your focus is building
          </p>
        )}

        {(() => {
          let chunkIdx = captionChunks.findIndex((s) => s.end > highlightedWords);
          if (chunkIdx === -1) chunkIdx = captionChunks.length - 1;
          chunkIdx = Math.max(0, chunkIdx);
          const chunk = captionChunks[chunkIdx];
          if (!chunk) return null;
          return (
            <p className="text-center mb-5" style={{ lineHeight: 1.45 }}>
              {chunk.chunkWords.map((word, i) => {
                return (
                  <span
                    key={i}
                    className="font-extrabold"
                    style={{
                      fontSize: "clamp(1.6rem, 6vw, 2.25rem)",
                      color: "#FFFFFF",
                      textShadow: "0 2px 10px rgba(0,0,0,1), 0 0 4px rgba(0,0,0,1)",
                      display: "inline",
                      wordBreak: "break-word",
                    }}
                  >
                    {i > 0 ? " " : ""}{word}
                  </span>
                );
              })}
            </p>
          );
        })()}

        <div className="relative h-[3px] rounded-full bg-white/20">
          <div
            className={`h-full rounded-full transition-none ${unlocked ? "bg-green-400" : "bg-white"}`}
            style={{ width: `${progress}%` }}
          />
          <div className="absolute top-1/2 -translate-y-1/2 w-[2px] h-3 rounded-full bg-white/40" style={{ left: "75%" }} />
        </div>
      </div>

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

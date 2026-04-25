import { useState, useEffect, useRef } from "react";
import { ProgressArc } from "./ProgressArc";

interface Video {
  id: number;
  chaosLevel: number;
  duration: number; // in seconds
  caption: string;
  background: string;
}

interface VideoFeedProps {
  topic: string;
  videos: Video[];
  currentVideoIndex: number;
  onNextVideo: () => void;
  onComplete: (stats: { totalTime: number; longestVideo: number }) => void;
}

export function VideoFeed({
  topic,
  videos,
  currentVideoIndex,
  onNextVideo,
  onComplete,
}: VideoFeedProps) {
  const [progress, setProgress] = useState(0);
  const [highlightedWords, setHighlightedWords] = useState<number>(0);
  const touchStartY = useRef<number>(0);
  const lastWheelTime = useRef<number>(0);
  const currentVideo = videos[currentVideoIndex];
  const words = currentVideo?.caption?.split(" ") || [];

  useEffect(() => {
    if (!currentVideo) return;

    setProgress(0);
    setHighlightedWords(0);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + (100 / (currentVideo.duration * 10));
      });
    }, 100);

    const wordInterval = setInterval(() => {
      setHighlightedWords((prev) => {
        if (prev >= words.length) {
          clearInterval(wordInterval);
          return words.length;
        }
        return prev + 1;
      });
    }, (currentVideo.duration * 1000) / words.length);

    return () => {
      clearInterval(progressInterval);
      clearInterval(wordInterval);
    };
  }, [currentVideo, words.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchEndY;

    if (diff > 50) {
      if (currentVideoIndex < videos.length - 1) {
        onNextVideo();
      } else {
        const totalTime = videos.reduce((sum, v) => sum + v.duration, 0);
        const longestVideo = Math.max(...videos.map((v) => v.duration));
        onComplete({ totalTime, longestVideo });
      }
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now - lastWheelTime.current < 800) return;
    if (e.deltaY > 30) {
      lastWheelTime.current = now;
      if (currentVideoIndex < videos.length - 1) {
        onNextVideo();
      } else {
        const totalTime = videos.reduce((sum, v) => sum + v.duration, 0);
        const longestVideo = Math.max(...videos.map((v) => v.duration));
        onComplete({ totalTime, longestVideo });
      }
    }
  };

  const getBackgroundStyle = () => {
    if (!currentVideo) return "bg-black";
    if (currentVideo.chaosLevel === 1) {
      return "bg-gradient-to-br from-purple-900 via-pink-800 to-orange-700";
    } else if (currentVideo.chaosLevel === 2) {
      return "bg-gradient-to-br from-blue-900 via-teal-800 to-green-700";
    } else if (currentVideo.chaosLevel === 3) {
      return "bg-gradient-to-br from-slate-800 via-slate-700 to-slate-600";
    } else if (currentVideo.chaosLevel === 4) {
      return "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700";
    } else {
      return "bg-gradient-to-b from-[#0f1419] to-[#0A0A0F]";
    }
  };

  const getFrostedOpacity = () => {
    if (!currentVideo) return "bg-white/10 backdrop-blur-md";
    if (currentVideo.chaosLevel <= 2) return "bg-white/10 backdrop-blur-md";
    if (currentVideo.chaosLevel === 3) return "bg-white/15 backdrop-blur-lg";
    if (currentVideo.chaosLevel === 4) return "bg-white/5 backdrop-blur-sm";
    return "";
  };

  const shouldShowCard = currentVideo?.chaosLevel ? currentVideo.chaosLevel < 5 : false;
  const shouldShowEncouragement = currentVideo?.chaosLevel === 3;

  // Safety check - if no video data, show loading state
  if (!currentVideo) {
    return (
      <div className="h-full w-full bg-black flex items-center justify-center">
        <p className="text-white/60">Loading video...</p>
      </div>
    );
  }

  return (
    <div
      className={`h-full w-full relative ${getBackgroundStyle()} transition-all duration-1000`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onWheel={handleWheel}
    >
      {/* Top UI */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-10">
        <div className="px-4 py-2 bg-white/10 backdrop-blur-sm rounded-full">
          <span className="text-white/90 tracking-wide">{topic}</span>
        </div>
        <ProgressArc current={currentVideoIndex} total={videos.length} />
      </div>

      {/* Caption Card or Direct Text */}
      <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
        {shouldShowEncouragement && (
          <p className="text-white/50 text-center mb-4 tracking-wide">
            your focus is building
          </p>
        )}

        {shouldShowCard ? (
          <div className={`${getFrostedOpacity()} rounded-2xl p-6`}>
            <p className="text-white leading-relaxed tracking-wide">
              {words.map((word, index) => (
                <span
                  key={index}
                  className={`transition-colors duration-200 ${
                    index < highlightedWords ? "text-amber-400" : "text-white/80"
                  }`}
                >
                  {word}{" "}
                </span>
              ))}
            </p>
          </div>
        ) : (
          <p className="text-white text-center leading-relaxed tracking-wide px-4">
            {words.map((word, index) => (
              <span
                key={index}
                className={`transition-colors duration-200 ${
                  index < highlightedWords ? "text-amber-400" : "text-white/80"
                }`}
              >
                {word}{" "}
              </span>
            ))}
          </p>
        )}

        {/* Waveform indicator */}
        <div className="mt-4 flex justify-center gap-1">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="w-1 bg-amber-400/40 rounded-full animate-pulse"
              style={{
                height: `${Math.random() * 16 + 8}px`,
                animationDelay: `${i * 0.05}s`,
                animationDuration: "0.8s",
              }}
            />
          ))}
        </div>
      </div>

      {/* Swipe hint */}
      <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 opacity-50">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          className="text-white animate-bounce"
        >
          <path
            d="M12 5L12 19M12 5L7 10M12 5L17 10"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

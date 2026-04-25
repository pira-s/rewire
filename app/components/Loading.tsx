import { useState, useEffect } from "react";

interface LoadingProps {
  onComplete: () => void;
}

const FULL_TEXT = "Rewire";

export function Loading({ onComplete }: LoadingProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [typingDone, setTypingDone] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(false);

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index++;
      setDisplayedText(FULL_TEXT.slice(0, index));
      if (index >= FULL_TEXT.length) {
        clearInterval(interval);
        setTypingDone(true);
        setTimeout(() => setShowScrollHint(true), 400);
      }
    }, 150);
    return () => clearInterval(interval);
  }, []);

  const handleWheel = (e: React.WheelEvent) => {
    if (showScrollHint && e.deltaY > 30) onComplete();
  };

  return (
    <div
      className="h-full w-full bg-[#225482] flex flex-col items-center justify-center gap-8"
      onWheel={handleWheel}
    >
      <h1 className="text-7xl tracking-tighter text-white">
        {displayedText}
        {!typingDone && <span className="animate-blink">|</span>}
      </h1>

      <div
        className={`flex flex-col items-center gap-2 transition-opacity duration-700 ${
          showScrollHint ? "opacity-100" : "opacity-0"
        }`}
      >
        <p className="text-white/70 tracking-widest text-sm uppercase">scroll to start</p>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          className="text-white/50 animate-bounce"
        >
          <path
            d="M12 5L12 19M12 19L7 14M12 19L17 14"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        .animate-blink {
          animation: blink 0.7s step-end infinite;
        }
      `}</style>
    </div>
  );
}

import { useEffect, useState } from "react";

interface LoadingTransitionProps {
  onComplete: () => void;
}

export function LoadingTransition({ onComplete }: LoadingTransitionProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 3000; // 3 seconds
    const interval = 50; // Update every 50ms
    const increment = (interval / duration) * 100;

    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = prev + increment;
        if (next >= 100) {
          clearInterval(timer);
          setTimeout(() => onComplete(), 500);
          return 100;
        }
        return next;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [onComplete]);

  const isComplete = progress >= 100;

  return (
    <div className="h-full w-full bg-[#225482] flex items-center justify-center">
      <svg
        width="800"
        height="600"
        viewBox="0 0 800 600"
        fill="none"
        className={`${isComplete ? 'complete-glow' : 'pulse-animation'}`}
        style={{ maxWidth: '100%', height: 'auto' }}
      >
        <defs>
          <clipPath id="brain-fill-clip">
            <path d="M90 235 C45 225 28 185 48 152 C30 118 52 78 92 68 C120 38 180 35 220 56 C255 28 330 28 375 56 C410 38 462 50 482 88 C520 105 535 148 515 180 C530 220 505 270 460 278 C438 305 388 310 352 292 C320 312 260 312 225 292 C190 308 135 300 115 270 C102 265 95 250 90 235Z" />
          </clipPath>

          <linearGradient id="brain-gradient" x1="0%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#F46F91" />
            <stop offset="50%" stopColor="#F8A6B8" />
            <stop offset="100%" stopColor="#FFD1DC" />
          </linearGradient>
        </defs>

        {/* Brain logo group, scaled and centered */}
        <g transform="translate(155 115) scale(0.86)">
          {/* Main brain shape */}
          <path
            d="M90 235 C45 225 28 185 48 152 C30 118 52 78 92 68 C120 38 180 35 220 56 C255 28 330 28 375 56 C410 38 462 50 482 88 C520 105 535 148 515 180 C530 220 505 270 460 278 C438 305 388 310 352 292 C320 312 260 312 225 292 C190 308 135 300 115 270 C102 265 95 250 90 235Z"
            fill="#F8A6B8"
            stroke="#D93F70"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Animated gradient fill */}
          <rect
            x="28"
            y={370 - (progress * 3.4)}
            width="485"
            height={progress * 3.4}
            fill="url(#brain-gradient)"
            clipPath="url(#brain-fill-clip)"
            className="transition-all duration-100"
          />

          {/* Simple brain folds */}
          <path
            d="M135 120 C170 95 220 98 245 132"
            stroke="#D93F70"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M270 95 C315 72 372 84 405 126"
            stroke="#D93F70"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M125 190 C185 176 240 188 290 176"
            stroke="#D93F70"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M300 200 C355 175 415 185 460 220"
            stroke="#D93F70"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M185 245 C245 228 320 228 395 238"
            stroke="#D93F70"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Cerebellum */}
          <path
            d="M350 255 C388 238 438 244 463 276 C484 304 468 340 430 346 C390 352 352 330 342 300 C336 282 340 264 350 255Z"
            fill="#F46F91"
            stroke="#D93F70"
            strokeWidth="12"
            strokeLinejoin="round"
          />

          {/* Cerebellum lines */}
          <path
            d="M368 278 C398 268 430 274 448 292"
            stroke="#FFD1DC"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M362 302 C392 292 423 298 442 315"
            stroke="#FFD1DC"
            strokeWidth="7"
            strokeLinecap="round"
          />

          {/* Brainstem */}
          <path
            d="M305 280 C315 305 325 338 334 370 C338 385 360 383 360 365 C360 334 350 304 338 274Z"
            fill="#F8A6B8"
            stroke="#D93F70"
            strokeWidth="12"
            strokeLinejoin="round"
          />

          {/* Soft highlight */}
          <path
            d="M130 85 C180 64 245 66 285 80"
            stroke="#FFD1DC"
            strokeWidth="8"
            strokeLinecap="round"
            opacity="0.75"
          />
        </g>

        {/* Loading text */}
        <text
          x="400"
          y="485"
          textAnchor="middle"
          fill="white"
          fontFamily="Inter, Arial, sans-serif"
          fontSize="44"
          fontWeight="700"
        >
          Loading...
        </text>

        {/* Progress percentage */}
        <text
          x="400"
          y="535"
          textAnchor="middle"
          fill="white"
          opacity="0.75"
          fontFamily="Inter, Arial, sans-serif"
          fontSize="28"
          fontWeight="500"
        >
          {Math.round(progress)}%
        </text>
      </svg>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.03);
          }
        }

        @keyframes glow {
          0%, 100% {
            filter: drop-shadow(0 0 10px #FFD1DC);
          }
          50% {
            filter: drop-shadow(0 0 25px #FFD1DC);
          }
        }

        .pulse-animation {
          animation: pulse 1.5s ease-in-out infinite;
        }

        .complete-glow {
          animation: glow 0.8s ease-in-out 2;
        }
      `}</style>
    </div>
  );
}

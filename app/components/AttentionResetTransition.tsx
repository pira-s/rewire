"use client";
import { useEffect, useState } from "react";

interface Props {
  onComplete: () => void;
}

export function AttentionResetTransition({ onComplete }: Props) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setVisible(true), 80);
    const t2 = setTimeout(() => setExiting(true), 2700);
    const t3 = setTimeout(onComplete, 3300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div
      className="h-full w-full bg-black flex flex-col items-center justify-center gap-10 px-10"
      style={{
        opacity: exiting ? 0 : 1,
        transition: "opacity 0.6s ease",
      }}
    >
      {/* Pulsing rings */}
      <div className="relative flex items-center justify-center" style={{ width: 80, height: 80 }}>
        <div
          className="absolute rounded-full border border-white/10 animate-ping"
          style={{ width: 100, height: 100, animationDuration: "2s" }}
        />
        <div
          className="absolute rounded-full border border-white/6 animate-ping"
          style={{ width: 150, height: 150, animationDuration: "2.8s", animationDelay: "0.4s" }}
        />
        {/* Icon */}
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: visible ? 1 : 0,
            transform: visible ? "scale(1)" : "scale(0.6)",
            transition: "all 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)",
          }}
        >
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 3C9.24 3 7 5.24 7 8c0 1.09.35 2.1.94 2.93C6.22 11.52 5 13.11 5 15c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4 0-1.89-1.22-3.48-2.94-4.07C16.65 10.1 17 9.09 17 8c0-2.76-2.24-5-5-5z"
              stroke="white"
              strokeWidth="1.4"
              strokeOpacity="0.6"
              fill="none"
            />
            <circle cx="9" cy="8" r="1" fill="white" fillOpacity="0.5" />
            <circle cx="15" cy="8" r="1" fill="white" fillOpacity="0.5" />
            <path d="M9 13h6" stroke="white" strokeWidth="1.4" strokeOpacity="0.3" strokeLinecap="round" />
          </svg>
        </div>
      </div>

      {/* Text */}
      <div
        className="text-center"
        style={{
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(20px)",
          transition:
            "opacity 0.8s ease 0.2s, transform 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.2s",
        }}
      >
        <p
          className="text-white/40 uppercase mb-5"
          style={{ fontSize: 10, letterSpacing: "0.3em" }}
        >
          session complete
        </p>
        <p
          className="text-white font-medium leading-snug"
          style={{ fontSize: 28, letterSpacing: "-0.02em" }}
        >
          Your attention span
          <br />
          has been reset.
        </p>
      </div>
    </div>
  );
}

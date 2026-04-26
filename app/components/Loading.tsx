import { useState, useEffect, useRef } from "react";

interface LoadingProps {
  onComplete: () => void;
}

const FULL_TEXT = "Rewire";

interface SynapseNode {
  x: number;
  y: number;
  r: number;
  threshold: number; // reveals when typing progress crosses this value
  alpha: number;
}

export function Loading({ onComplete }: LoadingProps) {
  const [displayedText, setDisplayedText] = useState("");
  const [typingDone, setTypingDone] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const nodesRef = useRef<SynapseNode[]>([]);
  const progressRef = useRef(0);
  const doneRef = useRef(false);

  const handleWheel = (e: React.WheelEvent) => {
    if (showScrollHint && e.deltaY > 30) onComplete();
  };

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index++;
      setDisplayedText(FULL_TEXT.slice(0, index));
      progressRef.current = index / FULL_TEXT.length;
      if (index >= FULL_TEXT.length) {
        clearInterval(interval);
        setTypingDone(true);
        doneRef.current = true;
        setTimeout(() => setShowScrollHint(true), 600);
      }
    }, 150);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = container.clientWidth || 390;
    const H = container.clientHeight || 844;

    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;

    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);

    // Spread nodes across the full canvas
    nodesRef.current = Array.from({ length: 90 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.4 + 0.5,
      threshold: Math.random(),
      alpha: 0,
    }));

    const MAX_DIST2 = 110 * 110;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const nodes = nodesRef.current;
      const progress = progressRef.current;
      const done = doneRef.current;

      const nodeMax = done ? 0.30 : 0.14;
      const connMax = done ? 0.14 : 0.07;

      // Fade each node toward its target alpha
      nodes.forEach((n) => {
        const target = progress >= n.threshold ? nodeMax : 0;
        n.alpha += (target - n.alpha) * 0.035;
      });

      // Connections — batched into one path
      const visibleNodes = nodes.filter((n) => n.alpha > 0.01);
      const connAlpha = Math.min(
        visibleNodes.reduce((s, n) => s + n.alpha, 0) /
          Math.max(visibleNodes.length, 1) * 0.55,
        connMax
      );

      if (connAlpha > 0.004) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(200, 230, 255, ${connAlpha.toFixed(3)})`;
        ctx.lineWidth = 0.6;
        for (let i = 0; i < nodes.length; i++) {
          if (nodes[i].alpha < 0.01) continue;
          for (let j = i + 1; j < nodes.length; j++) {
            if (nodes[j].alpha < 0.01) continue;
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            if (dx * dx + dy * dy < MAX_DIST2) {
              ctx.moveTo(nodes[i].x, nodes[i].y);
              ctx.lineTo(nodes[j].x, nodes[j].y);
            }
          }
        }
        ctx.stroke();
      }

      // Nodes
      nodes.forEach((n) => {
        if (n.alpha < 0.005) return;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 240, 255, ${n.alpha.toFixed(3)})`;
        ctx.fill();
      });

      rafRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-full w-full bg-[#225482] flex flex-col items-center justify-center gap-8 relative overflow-hidden"
      onWheel={handleWheel}
    >
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      <h1
        className="text-7xl tracking-tighter text-white relative z-10"
        style={{
          transition: "text-shadow 0.9s ease",
          textShadow: typingDone
            ? "0 0 18px rgba(255,255,255,0.85), 0 0 40px rgba(255,255,255,0.45), 0 0 70px rgba(160,215,255,0.35)"
            : "none",
        }}
      >
        {displayedText}
        {!typingDone && <span className="animate-blink">|</span>}
      </h1>

      <div
        className={`flex flex-col items-center gap-2 relative z-10 transition-opacity duration-700 ${
          showScrollHint ? "opacity-100" : "opacity-0"
        }`}
        style={{
          transition: "opacity 0.7s ease, filter 0.9s ease",
          filter: showScrollHint
            ? "drop-shadow(0 0 8px rgba(255,255,255,0.55)) drop-shadow(0 0 18px rgba(160,215,255,0.3))"
            : "none",
        }}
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

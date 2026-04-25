"use client";

import { useState, useEffect, useRef } from "react";

interface LoadingProps {
  onComplete: () => void;
}

interface Neuron {
  x: number;
  y: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  twinklePhase: number;
}

const CLUSTER_MS = 2600;
const FORM_MS = 2200;

export function Loading({ onComplete }: LoadingProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const rafRef = useRef<number>(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const neuronsRef = useRef<Neuron[]>([]);
  const phaseRef = useRef<"cluster" | "forming" | "formed">("cluster");

  const handleWheel = (e: React.WheelEvent) => {
    if (showScrollHint && e.deltaY > 30) onComplete();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = container.clientWidth || 390;
    const H = container.clientHeight || 844;
    const cx = W / 2;
    const cy = H / 2;

    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;

    const ctx = canvas.getContext("2d")!;
    ctx.scale(dpr, dpr);

    // Render "REWIRE" on offscreen canvas and sample pixel positions as targets
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const octx = off.getContext("2d")!;
    const fontSize = Math.round(W * 0.185); // ~72px at 390px width
    octx.font = `900 ${fontSize}px system-ui, Arial, sans-serif`;
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    octx.fillStyle = "white";
    octx.fillText("REWIRE", cx, cy);

    const { data } = octx.getImageData(0, 0, W, H);
    const pts: { x: number; y: number }[] = [];
    for (let y = 0; y < H; y += 4) {
      for (let x = 0; x < W; x += 4) {
        if (data[(y * W + x) * 4 + 3] > 128) {
          pts.push({
            x: x + (Math.random() - 0.5) * 1.5,
            y: y + (Math.random() - 0.5) * 1.5,
          });
        }
      }
    }

    // Fisher-Yates shuffle
    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }

    const N = Math.min(200, pts.length);
    const targets = pts.slice(0, N);

    // Initialize neurons in a tight cluster at center
    neuronsRef.current = targets.map((t) => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 52 + 4;
      return {
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        tx: t.x,
        ty: t.y,
        vx: (Math.random() - 0.5) * 0.9,
        vy: (Math.random() - 0.5) * 0.9,
        r: Math.random() * 1.3 + 0.7,
        alpha: 0,
        twinklePhase: Math.random() * Math.PI * 2,
      };
    });

    // Phase transitions
    const t1 = setTimeout(() => {
      phaseRef.current = "forming";
      const t2 = setTimeout(() => {
        phaseRef.current = "formed";
        const t3 = setTimeout(() => setShowScrollHint(true), 450);
        timersRef.current.push(t3);
      }, FORM_MS);
      timersRef.current.push(t2);
    }, CLUSTER_MS);
    timersRef.current.push(t1);

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const ns = neuronsRef.current;
      const phase = phaseRef.current;
      const t = Date.now() * 0.001;

      // Update positions
      if (phase === "cluster") {
        ns.forEach((n) => {
          // Fade in
          n.alpha = Math.min(n.alpha + 0.025, 0.88);

          // Random drift + spring back to cluster center
          n.vx += (Math.random() - 0.5) * 0.2;
          n.vy += (Math.random() - 0.5) * 0.2;
          const dx = cx - n.x;
          const dy = cy - n.y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d > 55) {
            n.vx += (dx / d) * 0.14;
            n.vy += (dy / d) * 0.14;
          }
          n.vx *= 0.91;
          n.vy *= 0.91;
          n.x += n.vx;
          n.y += n.vy;
        });
      } else {
        ns.forEach((n) => {
          // Spring toward letter target
          n.vx += (n.tx - n.x) * 0.055;
          n.vy += (n.ty - n.y) * 0.055;
          n.vx *= 0.80;
          n.vy *= 0.80;
          n.x += n.vx;
          n.y += n.vy;

          if (phase === "formed") {
            // Gentle twinkling
            n.alpha = 0.62 + Math.sin(t * 1.6 + n.twinklePhase) * 0.17;
          }
        });
      }

      // Draw connections (batched into one path per phase)
      const maxD = phase === "cluster" ? 42 : 19;
      const maxD2 = maxD * maxD;
      ctx.beginPath();
      ctx.strokeStyle =
        phase === "cluster"
          ? "rgba(160, 215, 255, 0.22)"
          : "rgba(160, 215, 255, 0.09)";
      ctx.lineWidth = 0.5;
      for (let i = 0; i < ns.length; i++) {
        for (let j = i + 1; j < ns.length; j++) {
          const dx = ns[i].x - ns[j].x;
          const dy = ns[i].y - ns[j].y;
          if (dx * dx + dy * dy < maxD2) {
            ctx.moveTo(ns[i].x, ns[i].y);
            ctx.lineTo(ns[j].x, ns[j].y);
          }
        }
      }
      ctx.stroke();

      // Draw glow halos
      ctx.fillStyle = "rgba(140, 205, 255, 0.07)";
      ns.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Draw neuron cores
      ns.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${n.alpha.toFixed(2)})`;
        ctx.fill();
      });

      rafRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(rafRef.current);
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-full w-full bg-[#225482] relative overflow-hidden"
      onWheel={handleWheel}
    >
      <canvas ref={canvasRef} className="absolute inset-0" />

      <div
        className={`absolute bottom-16 left-0 right-0 flex flex-col items-center gap-2 transition-opacity duration-700 ${
          showScrollHint ? "opacity-100" : "opacity-0"
        }`}
      >
        <p className="text-white/70 tracking-widest text-sm uppercase">
          scroll to start
        </p>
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
    </div>
  );
}

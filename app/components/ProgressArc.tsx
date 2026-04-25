interface ProgressArcProps {
  current: number;
  total: number;
}

export function ProgressArc({ current, total }: ProgressArcProps) {
  return (
    <div className="flex gap-2">
      {Array.from({ length: total }).map((_, index) => (
        <div
          key={index}
          className={`w-2 h-2 rounded-full transition-all duration-500 ${
            index < current
              ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]"
              : index === current
              ? "bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.8)] scale-125"
              : "bg-white/20"
          }`}
        />
      ))}
    </div>
  );
}

interface SessionCompleteProps {
  totalTime: number; // in seconds
  longestVideo: number; // in seconds
  topic: string;
  videosCompleted: number;
  attentionScore: number; // 0–100
}

export function SessionComplete({
  totalTime,
  longestVideo,
  topic,
  videosCompleted,
  attentionScore,
}: SessionCompleteProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins} min ${secs} sec`;
  };

  const sessionLengths = [15, 30, 50, 80, 130]; // Mock progressive session lengths
  const averageTimePerVideo = totalTime / videosCompleted;
  const averageSwipeTime = 2.3; // Mock average time between swipes in seconds

  return (
    <div className="h-full w-full bg-[#225482] flex flex-col items-center justify-center px-6 overflow-y-auto py-12">
      <div className="max-w-md w-full flex flex-col items-center gap-6">
        {/* Topic learned */}
        <div className="text-center">
          <p className="text-white/50 mb-2 tracking-wide">you learned about</p>
          <p className="text-white text-3xl tracking-tight capitalize">
            {topic}
          </p>
        </div>

        {/* Main stat */}
        <div className="text-center">
          <p className="text-white/90 mb-2 tracking-wide">total focus time</p>
          <p className="text-white text-5xl tracking-tight">
            {formatTime(totalTime)}
          </p>
        </div>

        {/* Progress graph */}
        <div className="w-full bg-white/10 rounded-2xl p-6">
          <div className="flex items-end justify-between h-32 gap-2">
            {sessionLengths.map((length, index) => (
              <div
                key={index}
                className="flex-1 bg-gradient-to-t from-white to-blue-100 rounded-t-lg transition-all duration-500"
                style={{
                  height: `${(length / Math.max(...sessionLengths)) * 100}%`,
                  opacity: 0.5 + (index / sessionLengths.length) * 0.5,
                }}
              />
            ))}
          </div>
          <div className="mt-4 flex justify-between text-white/60 tracking-wide">
            <span>1</span>
            <span>5</span>
          </div>
        </div>

        {/* Attention score — hero stat */}
        <div className="w-full bg-white/10 rounded-2xl p-5 text-center">
          <p className="text-white/60 text-sm mb-2 tracking-wide">attention score</p>
          <p className={`text-6xl tracking-tight font-semibold ${attentionScore >= 80 ? "text-green-400" : attentionScore >= 50 ? "text-amber-400" : "text-red-400"}`}>
            {attentionScore}%
          </p>
          <p className="text-white/40 text-xs mt-2">
            {attentionScore === 100
              ? "flawless — every level on the first try"
              : attentionScore >= 80
              ? "great focus — almost no replays needed"
              : attentionScore >= 50
              ? "good effort — a few levels needed extra time"
              : "keep practicing — rewiring takes time"}
          </p>
        </div>

        {/* Stats grid */}
        <div className="w-full grid grid-cols-2 gap-4">
          <div className="bg-white/5 rounded-xl p-4 text-center">
            <p className="text-white/60 text-sm mb-1 tracking-wide">videos watched</p>
            <p className="text-white text-3xl tracking-tight">{videosCompleted}</p>
          </div>

          <div className="bg-white/5 rounded-xl p-4 text-center">
            <p className="text-white/60 text-sm mb-1 tracking-wide">avg per video</p>
            <p className="text-white text-3xl tracking-tight">{Math.round(averageTimePerVideo)}s</p>
          </div>

          <div className="bg-white/5 rounded-xl p-4 text-center">
            <p className="text-white/60 text-sm mb-1 tracking-wide">longest video</p>
            <p className="text-white text-3xl tracking-tight">{formatTime(longestVideo)}</p>
          </div>

          <div className="bg-white/5 rounded-xl p-4 text-center">
            <p className="text-white/60 text-sm mb-1 tracking-wide">avg swipe time</p>
            <p className="text-white text-3xl tracking-tight">{averageSwipeTime}s</p>
          </div>
        </div>
      </div>
    </div>
  );
}

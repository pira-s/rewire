import { useState, useEffect } from "react";

interface OnboardingProps {
  onStart: (topic: string) => void;
}

const EXAMPLE_TOPICS = [
  "the Roman Empire",
  "black holes",
  "stoicism",
  "the Cold War",
  "quantum mechanics",
  "ancient Egypt",
  "consciousness",
  "the Renaissance"
];

export function Onboarding({ onStart }: OnboardingProps) {
  const [topic, setTopic] = useState("");
  const [placeholderIndex, setPlaceholderIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % EXAMPLE_TOPICS.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (topic.trim()) {
      onStart(topic.trim());
    }
  };

  return (
    <div className="h-full w-full flex items-center justify-center relative overflow-hidden px-6 bg-[#225482]">
      {/* Falling school supplies */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Pencils */}
        <div className="falling-item" style={{ left: '10%', animationDelay: '0s', animationDuration: '8s' }}>✏️</div>
        <div className="falling-item" style={{ left: '25%', animationDelay: '2s', animationDuration: '10s' }}>✏️</div>
        <div className="falling-item" style={{ left: '70%', animationDelay: '4s', animationDuration: '9s' }}>✏️</div>

        {/* Books */}
        <div className="falling-item" style={{ left: '20%', animationDelay: '1s', animationDuration: '11s' }}>📚</div>
        <div className="falling-item" style={{ left: '80%', animationDelay: '3s', animationDuration: '10s' }}>📚</div>
        <div className="falling-item" style={{ left: '50%', animationDelay: '5s', animationDuration: '12s' }}>📚</div>

        {/* Rulers */}
        <div className="falling-item" style={{ left: '15%', animationDelay: '1.5s', animationDuration: '9s' }}>📏</div>
        <div className="falling-item" style={{ left: '60%', animationDelay: '3.5s', animationDuration: '11s' }}>📏</div>

        {/* Backpacks */}
        <div className="falling-item" style={{ left: '35%', animationDelay: '2.5s', animationDuration: '10s' }}>🎒</div>
        <div className="falling-item" style={{ left: '75%', animationDelay: '4.5s', animationDuration: '12s' }}>🎒</div>

        {/* Lightbulbs */}
        <div className="falling-item" style={{ left: '45%', animationDelay: '1s', animationDuration: '10s' }}>💡</div>
        <div className="falling-item" style={{ left: '85%', animationDelay: '3s', animationDuration: '11s' }}>💡</div>

        {/* Calculators */}
        <div className="falling-item" style={{ left: '30%', animationDelay: '0.5s', animationDuration: '9s' }}>🧮</div>
        <div className="falling-item" style={{ left: '65%', animationDelay: '2.5s', animationDuration: '10s' }}>🧮</div>

        {/* Scissors */}
        <div className="falling-item" style={{ left: '40%', animationDelay: '1.5s', animationDuration: '11s' }}>✂️</div>
        <div className="falling-item" style={{ left: '90%', animationDelay: '4s', animationDuration: '9s' }}>✂️</div>
      </div>

      <style>{`
        @keyframes fall {
          0% {
            transform: translateY(-100px) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 0.7;
          }
          90% {
            opacity: 0.7;
          }
          100% {
            transform: translateY(100vh) rotate(360deg);
            opacity: 0;
          }
        }

        .falling-item {
          position: absolute;
          top: -100px;
          font-size: 2rem;
          opacity: 0.3;
          animation: fall linear infinite;
        }
      `}</style>

      <form onSubmit={handleSubmit} className="w-full max-w-md flex flex-col items-center gap-8 relative z-10">
        <div className="w-full">
          <label htmlFor="topic" className="block text-center mb-4 text-white/90 tracking-wide">
            what do you want to learn today?
          </label>

          <div className="relative">
            <input
              id="topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={EXAMPLE_TOPICS[placeholderIndex] + "..."}
              className="w-full bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-6 py-4 pr-14 text-white placeholder:text-white/40 focus:outline-none focus:border-white/30 focus:bg-white/15 transition-all"
              autoFocus
            />
            <button
              type="submit"
              disabled={!topic.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white/20 hover:bg-white/30 disabled:bg-white/5 disabled:opacity-50 rounded-xl transition-all disabled:cursor-not-allowed"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>

          {/* Input options */}
          <div className="flex gap-3 mt-4 justify-center">
            <button
              type="button"
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/20 rounded-full text-white/70 text-sm transition-all"
              onClick={() => {/* File upload handler */}}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                <polyline points="13 2 13 9 20 9" />
              </svg>
              Files
            </button>

            <button
              type="button"
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/20 rounded-full text-white/70 text-sm transition-all"
              onClick={() => {/* Photo upload handler */}}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
              Photos
            </button>

            <button
              type="button"
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/15 border border-white/20 rounded-full text-white/70 text-sm transition-all"
              onClick={() => {/* Voice input handler */}}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
              Voice
            </button>
          </div>
        </div>
      </form>

    </div>
  );
}

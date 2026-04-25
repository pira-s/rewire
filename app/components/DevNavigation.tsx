interface DevNavigationProps {
  onNavigate: (screen: string, videoIndex?: number) => void;
  currentScreen: string;
  currentVideoIndex: number;
}

export function DevNavigation({
  onNavigate,
  currentScreen,
  currentVideoIndex,
}: DevNavigationProps) {
  const screens = [
    { id: "loading", label: "Loading" },
    { id: "onboarding", label: "Onboarding" },
    { id: "loadingTransition", label: "Brain Fill" },
    { id: "video-0", label: "Video 1 (Chaos 1)" },
    { id: "video-1", label: "Video 2 (Chaos 2)" },
    { id: "video-2", label: "Video 3 (Chaos 3)" },
    { id: "video-3", label: "Video 4 (Chaos 4)" },
    { id: "video-4", label: "Video 5 (Chaos 5)" },
    { id: "complete", label: "Complete" },
  ];

  return (
    <div className="bg-black/90 backdrop-blur-lg rounded-full px-4 py-2 border border-white/20 inline-flex">
      <div className="flex gap-2 items-center">
        <span className="text-white/60 text-xs mr-2">Navigate:</span>
        {screens.map((screen) => {
          const isVideo = screen.id.startsWith("video-");
          const videoIndex = isVideo ? parseInt(screen.id.split("-")[1]) : 0;
          const isActive = isVideo
            ? currentScreen === "video" && currentVideoIndex === videoIndex
            : currentScreen === screen.id;

          return (
            <button
              key={screen.id}
              onClick={() =>
                onNavigate(isVideo ? "video" : screen.id, videoIndex)
              }
              className={`px-3 py-1 rounded-full text-xs transition-all ${
                isActive
                  ? "bg-amber-400 text-black"
                  : "bg-white/10 text-white/70 hover:bg-white/20"
              }`}
            >
              {screen.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

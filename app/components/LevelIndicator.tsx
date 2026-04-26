"use client";

interface Props {
  currentLevel: number;
  visible: boolean;
}

const LEVELS = [
  { n: 1, label: "chaotic",  speed: "1.5×" },
  { n: 2, label: "punchy",   speed: "1.25×" },
  { n: 3, label: "balanced", speed: "1.0×" },
  { n: 4, label: "calm",     speed: "0.85×" },
  { n: 5, label: "focused",  speed: "0.75×" },
];

export function LevelIndicator({ currentLevel, visible }: Props) {
  return (
    <div
      style={{
        width: 148,
        opacity: visible ? 1 : 0,
        transition: "opacity 0.5s ease",
        pointerEvents: "none",
        flexShrink: 0,
      }}
    >
      <p
        style={{
          color: "rgba(255,255,255,0.25)",
          fontSize: 10,
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          marginBottom: 20,
          fontWeight: 500,
        }}
      >
        chaos level
      </p>

      <div style={{ display: "flex", flexDirection: "column" }}>
        {LEVELS.map(({ n, label, speed }, i) => {
          const isActive = n === currentLevel;
          const isDone = n < currentLevel;

          return (
            <div key={n} style={{ display: "flex", flexDirection: "column" }}>
              {/* Row */}
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {/* Dot column — fixed width so labels align */}
                <div style={{ width: 12, display: "flex", justifyContent: "center", flexShrink: 0 }}>
                  <div
                    style={{
                      width: isActive ? 11 : 7,
                      height: isActive ? 11 : 7,
                      borderRadius: "50%",
                      background: isActive
                        ? "#f59e0b"
                        : isDone
                        ? "rgba(245,158,11,0.45)"
                        : "rgba(255,255,255,0.12)",
                      boxShadow: isActive
                        ? "0 0 0 3px rgba(245,158,11,0.15), 0 0 12px rgba(245,158,11,0.5)"
                        : "none",
                      transition: "all 0.35s ease",
                    }}
                  />
                </div>

                {/* Text */}
                <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span
                      style={{
                        color: isActive
                          ? "white"
                          : isDone
                          ? "rgba(255,255,255,0.45)"
                          : "rgba(255,255,255,0.18)",
                        fontSize: 13,
                        fontWeight: isActive ? 600 : 400,
                        letterSpacing: "-0.01em",
                        transition: "all 0.35s ease",
                      }}
                    >
                      {label}
                    </span>
                    {isActive && (
                      <span
                        style={{
                          background: "rgba(245,158,11,0.18)",
                          color: "#f59e0b",
                          fontSize: 9,
                          fontWeight: 700,
                          letterSpacing: "0.05em",
                          padding: "1px 6px",
                          borderRadius: 4,
                          textTransform: "uppercase",
                        }}
                      >
                        now
                      </span>
                    )}
                  </div>
                  <span
                    style={{
                      color: isActive
                        ? "rgba(245,158,11,0.65)"
                        : "rgba(255,255,255,0.15)",
                      fontSize: 11,
                      transition: "all 0.35s ease",
                    }}
                  >
                    {speed} speed
                  </span>
                </div>
              </div>

              {/* Connector line */}
              {i < LEVELS.length - 1 && (
                <div
                  style={{
                    width: 1,
                    height: 22,
                    marginLeft: 5.5,
                    background: isDone
                      ? "rgba(245,158,11,0.25)"
                      : "rgba(255,255,255,0.07)",
                    transition: "background 0.35s ease",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export type ChaosLevel = 1 | 2 | 3 | 4 | 5;
export type VideoIndex = 0 | 1 | 2 | 3 | 4;

// /api/generate-script
export interface GenerateScriptRequest {
  topic: string;
  chaosLevel: ChaosLevel;
  videoIndex: VideoIndex;
}
export interface GenerateScriptResponse {
  script: string;
  chaosLevel: ChaosLevel;
  estimatedDuration: number;
}

// /api/generate-audio
export interface GenerateAudioRequest {
  script: string;
  chaosLevel: ChaosLevel;
}
export interface GenerateAudioResponse {
  audioUrl: string;
  duration: number;
}

// /api/get-background-video
export interface GetBackgroundVideoRequest {
  chaosLevel: ChaosLevel;
}
export interface GetBackgroundVideoResponse {
  videoUrl: string;
  chaosLevel: ChaosLevel;
}

// /api/generate-session
export interface GenerateSessionRequest {
  topic: string;
}
export interface VideoEntry {
  videoIndex: VideoIndex;
  chaosLevel: ChaosLevel;
  script: string;
  audioUrl: string;
  backgroundVideoUrl: string;
  estimatedDuration: number;
}
export interface GenerateSessionResponse {
  topic: string;
  videos: VideoEntry[];
  totalDuration: number;
}

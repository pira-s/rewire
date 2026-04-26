export type ChaosLevel = 1 | 2 | 3 | 4 | 5;

// /api/generate-script
export interface GenerateScriptRequest {
  topic: string;
  chaosLevel: ChaosLevel;
  previousScripts?: string[];  // scripts from earlier levels (for content coherence)
  attemptNumber?: number;      // 0 = first try, 1+ = retry at same level
  documentContext?: string;    // extracted summary from user-uploaded file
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

// /api/generate-video  (on-demand single video)
export interface GenerateVideoRequest {
  topic: string;
  chaosLevel: ChaosLevel;
  previousScripts?: string[];
  attemptNumber?: number;
  previousBackgroundUrl?: string; // excluded from random pick to avoid back-to-back repeats
  documentContext?: string;       // extracted summary from user-uploaded file
}
export interface GenerateVideoResponse {
  script: string;
  audioUrl: string;
  backgroundVideoUrl: string;
  estimatedDuration: number;
  chaosLevel: ChaosLevel;
}

// /api/generate-session
export interface GenerateSessionRequest {
  topic: string;
}
export interface VideoEntry {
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

export type MediaType = "text" | "image" | "video" | "music" | "full-video";

export type GenerationStatus = "idle" | "generating" | "success" | "error" | "cancelled";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  mediaType?: MediaType;
  mediaUrl?: string;
  coverImage?: string;
  lyrics?: string;
  timestamp: number;
  status?: GenerationStatus;
}

export interface GenerationRequest {
  prompt: string;
  type: MediaType;
  context?: string;
}

export interface GenerationResponse {
  url: string;
  type: MediaType;
  prompt: string;
}

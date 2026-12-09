export type Platform = "youtube" | "instagram";

export type MediaKind = "video" | "audio";

export type JobStatus =
  | "queued"
  | "downloading"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

export interface FormatOption {
  id: string;
  kind: MediaKind;
  label: string;
  quality: string;
  ext: string;
  height?: number;
  filesize: number | null;
  note: string;
}

export interface MediaInfo {
  url: string;
  platform: Platform;
  id: string;
  title: string;
  description: string | null;
  thumbnail: string | null;
  duration: number | null;
  uploader: string | null;
  viewCount: number | null;
  uploadDate: string | null;
  isLive: boolean;
  formats: FormatOption[];
}

export interface JobMeta {
  title: string;
  thumbnail: string | null;
  platform: Platform;
  quality: string;
  ext: string;
  duration: number | null;
  url: string;
  kind: MediaKind;
  height: number | null;
}

export interface JobState {
  id: string;
  status: JobStatus;
  statusText: string;
  progress: number;
  downloadedBytes: number;
  totalBytes: number | null;
  speed: number | null;
  eta: number | null;
  meta: JobMeta;
  filename: string | null;
  filesize: number | null;
  error: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface ApiError {
  error: string;
  code?: string;
}

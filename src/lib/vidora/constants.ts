import os from "node:os";
import path from "node:path";

export const YTDLP_PATH = process.env.YTDLP_PATH || "yt-dlp";
export const FFMPEG_LOCATION = process.env.FFMPEG_PATH || "/usr/local/bin";

export const TEMP_ROOT = path.join(os.tmpdir(), "vidora");

export const MAX_URL_LENGTH = 2048;
export const MAX_FILE_BYTES = 1_500 * 1024 * 1024;

export const INFO_TIMEOUT_MS = 60_000;
export const DOWNLOAD_IDLE_TIMEOUT_MS = 180_000;

export const MAX_CONCURRENT_JOBS = 4;
export const MAX_ACTIVE_JOBS_PER_IP = 2;

export const JOB_TTL_MS = 30 * 60 * 1000;
export const FAILED_JOB_TTL_MS = 5 * 60 * 1000;

export const RATE_LIMITS = {
  info: { limit: 12, windowMs: 60_000 },
  download: { limit: 6, windowMs: 60_000 },
} as const;

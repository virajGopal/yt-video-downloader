import type { FormatOption, MediaInfo, Platform } from "./types";

interface RawFormat {
  format_id?: string;
  ext?: string;
  vcodec?: string;
  acodec?: string;
  height?: number | null;
  width?: number | null;
  filesize?: number | null;
  filesize_approx?: number | null;
  abr?: number | null;
  tbr?: number | null;
  protocol?: string | null;
  format_note?: string | null;
}

interface RawInfo {
  id?: string;
  title?: string;
  description?: string | null;
  thumbnail?: string | null;
  thumbnails?: Array<{ url?: string; preference?: number }> | null;
  duration?: number | null;
  uploader?: string | null;
  channel?: string | null;
  view_count?: number | null;
  upload_date?: string | null;
  is_live?: boolean;
  live_status?: string | null;
  webpage_url?: string | null;
  formats?: RawFormat[] | null;
}

function sizeOf(format: RawFormat): number | null {
  const value = format.filesize || format.filesize_approx;
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
}

function isVideo(format: RawFormat) {
  return Boolean(format.vcodec && format.vcodec !== "none" && format.height);
}

function isAudio(format: RawFormat) {
  return Boolean(format.acodec && format.acodec !== "none") && (!format.vcodec || format.vcodec === "none");
}

function bestAudio(formats: RawFormat[]): RawFormat | null {
  const audios = formats.filter(isAudio);
  if (!audios.length) return null;
  return audios.sort((a, b) => (b.abr || b.tbr || 0) - (a.abr || a.tbr || 0))[0];
}

function pickThumbnail(info: RawInfo): string | null {
  if (info.thumbnail) return info.thumbnail;
  const thumbs = (info.thumbnails || []).filter((t) => t.url);
  if (!thumbs.length) return null;
  return thumbs.sort((a, b) => (b.preference || 0) - (a.preference || 0))[0].url || null;
}

function scoreVideo(format: RawFormat): number {
  let score = 0;
  if (format.ext === "mp4") score += 5;
  if (format.vcodec?.startsWith("avc1")) score += 4;
  if (format.protocol?.startsWith("https")) score += 2;
  if (format.protocol === "m3u8" || format.protocol === "m3u8_native") score -= 2;
  if (format.filesize) score += 1;
  return score;
}

function representativeByHeight(formats: RawFormat[]) {
  const map = new Map<number, RawFormat>();
  for (const format of formats) {
    if (!isVideo(format) || !format.height) continue;
    const height = Math.round(format.height);
    const current = map.get(height);
    if (!current || scoreVideo(format) > scoreVideo(current)) {
      map.set(height, format);
    }
  }
  return map;
}

export function buildFormats(raw: RawInfo): FormatOption[] {
  const formats = raw.formats || [];
  const audio = bestAudio(formats);
  const audioSize = audio ? sizeOf(audio) : null;
  const byHeight = representativeByHeight(formats);
  const heights = [...byHeight.keys()].filter((h) => h >= 144 && h <= 4320).sort((a, b) => b - a);
  const options: FormatOption[] = [];

  const maxHeight = heights[0];
  if (maxHeight) {
    const top = byHeight.get(maxHeight);
    const topSize = top ? sizeOf(top) : null;
    options.push({
      id: "best",
      kind: "video",
      label: "Best quality",
      quality: `${maxHeight}p`,
      ext: "mp4",
      height: maxHeight,
      filesize: topSize && audioSize ? topSize + audioSize : topSize,
      note: `Up to ${maxHeight}p · MP4`,
    });
  } else {
    options.push({
      id: "best",
      kind: "video",
      label: "Best quality",
      quality: "Auto",
      ext: "mp4",
      filesize: null,
      note: "Best available · MP4",
    });
  }

  for (const height of heights) {
    if (height === maxHeight) continue;
    const format = byHeight.get(height);
    const videoSize = format ? sizeOf(format) : null;
    options.push({
      id: `video-${height}`,
      kind: "video",
      label: `${height}p`,
      quality: `${height}p`,
      ext: "mp4",
      height,
      filesize: videoSize && audioSize ? videoSize + audioSize : videoSize,
      note: "MP4",
    });
  }

  const duration = typeof raw.duration === "number" ? raw.duration : null;
  const audioEstimate =
    audioSize || (duration ? Math.round((duration * 192 * 1000) / 8) : null);

  options.push({
    id: "audio-mp3",
    kind: "audio",
    label: "MP3 audio",
    quality: "Audio",
    ext: "mp3",
    filesize: audioEstimate,
    note: "320 kbps · MP3",
  });

  return options;
}

export function toMediaInfo(raw: RawInfo, platform: Platform, url: string): MediaInfo {
  const duration = typeof raw.duration === "number" && raw.duration > 0 ? Math.round(raw.duration) : null;
  return {
    url,
    platform,
    id: String(raw.id || "media"),
    title: (raw.title || "Untitled media").trim(),
    description: raw.description ? String(raw.description).slice(0, 600) : null,
    thumbnail: pickThumbnail(raw),
    duration,
    uploader: raw.uploader || raw.channel || null,
    viewCount: typeof raw.view_count === "number" ? raw.view_count : null,
    uploadDate: raw.upload_date || null,
    isLive: Boolean(raw.is_live) || raw.live_status === "is_live",
    formats: buildFormats(raw),
  };
}

export interface ResolvedFormat {
  kind: "video" | "audio";
  height: number | null;
  label: string;
  ext: string;
  selector: string;
}

const ALLOWED_HEIGHTS = new Set([
  144, 240, 360, 480, 540, 720, 1080, 1440, 2160, 4320,
]);

export function resolveFormat(formatId: string): ResolvedFormat {
  if (formatId === "audio-mp3") {
    return {
      kind: "audio",
      height: null,
      label: "MP3 audio",
      ext: "mp3",
      selector: "bestaudio/best",
    };
  }

  if (formatId === "best") {
    return {
      kind: "video",
      height: null,
      label: "Best quality",
      ext: "mp4",
      selector: "bestvideo+bestaudio/best",
    };
  }

  const match = /^video-(\d{3,4})$/.exec(formatId);
  if (match) {
    const height = Number(match[1]);
    if (ALLOWED_HEIGHTS.has(height)) {
      return {
        kind: "video",
        height,
        label: `${height}p`,
        ext: "mp4",
        selector: `bestvideo[height<=${height}]+bestaudio/best[height<=${height}]/best`,
      };
    }
  }

  throw new Error("Unknown format selected.");
}

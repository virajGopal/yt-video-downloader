import type { Platform } from "./types";

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
  "www.youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

const INSTAGRAM_HOSTS = new Set([
  "instagram.com",
  "www.instagram.com",
  "m.instagram.com",
  "instagr.am",
  "www.instagr.am",
]);

export interface UrlValidation {
  ok: boolean;
  url?: string;
  platform?: Platform;
  error?: string;
}

function hostMatches(hostname: string, hosts: Set<string>) {
  return hosts.has(hostname.toLowerCase().replace(/\.$/, ""));
}

export function detectPlatform(input: string): Platform | null {
  try {
    const parsed = new URL(input.trim());
    const host = parsed.hostname.toLowerCase();
    if (hostMatches(host, YOUTUBE_HOSTS)) return "youtube";
    if (hostMatches(host, INSTAGRAM_HOSTS)) return "instagram";
    return null;
  } catch {
    return null;
  }
}

function isValidYouTubePath(parsed: URL): boolean {
  const host = parsed.hostname.toLowerCase();
  const pathname = parsed.pathname;
  if (host === "youtu.be" || host === "www.youtu.be") {
    return /^\/[A-Za-z0-9_-]{6,20}\/?$/.test(pathname);
  }
  if (/^\/watch\/?$/.test(pathname)) {
    return Boolean(parsed.searchParams.get("v"));
  }
  if (/^\/(shorts|embed|live|v)\/[A-Za-z0-9_-]{6,20}\/?$/.test(pathname)) {
    return true;
  }
  return false;
}

function isValidInstagramPath(parsed: URL): boolean {
  return /^\/(reel|reels|p|tv)\/[A-Za-z0-9_-]+\/?$/.test(parsed.pathname);
}

function normalizeYouTube(parsed: URL): string {
  const host = parsed.hostname.toLowerCase();
  if (host === "youtu.be" || host === "www.youtu.be") {
    const id = parsed.pathname.split("/").filter(Boolean)[0];
    return `https://www.youtube.com/watch?v=${id}`;
  }
  const shorts = parsed.pathname.match(/^\/shorts\/([A-Za-z0-9_-]+)/);
  if (shorts) {
    return `https://www.youtube.com/watch?v=${shorts[1]}`;
  }
  const id = parsed.searchParams.get("v");
  if (id) {
    const normalized = new URL("https://www.youtube.com/watch");
    normalized.searchParams.set("v", id);
    const t = parsed.searchParams.get("t");
    if (t) normalized.searchParams.set("t", t);
    return normalized.toString();
  }
  return `https://www.youtube.com${parsed.pathname}`;
}

function normalizeInstagram(parsed: URL): string {
  return `https://www.instagram.com${parsed.pathname.replace(/\/?$/, "/")}`;
}

export function validateMediaUrl(input: string): UrlValidation {
  const raw = (input || "").trim();
  if (!raw) return { ok: false, error: "Paste a YouTube or Instagram link to continue." };
  if (raw.length > 2048) return { ok: false, error: "That link is too long." };

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return { ok: false, error: "That doesn't look like a valid link." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: "Only http and https links are supported." };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: "Links with embedded credentials are not allowed." };
  }

  const host = parsed.hostname.toLowerCase();

  if (hostMatches(host, YOUTUBE_HOSTS)) {
    if (!isValidYouTubePath(parsed)) {
      return {
        ok: false,
        error: "Use a link to a YouTube video or Short (not a channel or playlist).",
      };
    }
    return { ok: true, platform: "youtube", url: normalizeYouTube(parsed) };
  }

  if (hostMatches(host, INSTAGRAM_HOSTS)) {
    if (!isValidInstagramPath(parsed)) {
      return {
        ok: false,
        error: "Use a link to an Instagram reel, post or video.",
      };
    }
    return { ok: true, platform: "instagram", url: normalizeInstagram(parsed) };
  }

  return {
    ok: false,
    error: "Unsupported link. VIDORA supports YouTube and Instagram.",
  };
}

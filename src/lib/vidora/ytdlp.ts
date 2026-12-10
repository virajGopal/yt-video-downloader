import { spawn, type ChildProcess } from "node:child_process";
import { INFO_TIMEOUT_MS, YTDLP_PATH } from "./constants";
import { toMediaInfo } from "./formats";
import type { MediaInfo, Platform } from "./types";

export class MediaError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 400, code = "media_error") {
    super(message);
    this.name = "MediaError";
    this.status = status;
    this.code = code;
  }
}

const MAX_OUTPUT_BYTES = 16 * 1024 * 1024;

interface RunOptions {
  timeoutMs: number;
  onLine?: (line: string, stream: "stdout" | "stderr") => void;
}

interface RunResult {
  code: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  spawnError: string | null;
}

export function spawnYtDlp(args: string[]): ChildProcess {
  return spawn(YTDLP_PATH, args, {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, LC_ALL: "C.UTF-8", PYTHONIOENCODING: "utf-8" },
  });
}

function attachLineReader(
  stream: NodeJS.ReadableStream,
  streamName: "stdout" | "stderr",
  onLine?: (line: string, stream: "stdout" | "stderr") => void,
  onChunk?: (chunk: string) => void,
) {
  let buffer = "";
  stream.setEncoding("utf8");
  stream.on("data", (chunk: string) => {
    onChunk?.(chunk);
    buffer += chunk;
    const lines = buffer.split(/\r?\n|\r/);
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (line.trim()) onLine?.(line, streamName);
    }
  });
  stream.on("end", () => {
    if (buffer.trim()) onLine?.(buffer, streamName);
    buffer = "";
  });
}

export function runYtDlp(args: string[], options: RunOptions): Promise<RunResult> {
  return new Promise((resolve) => {
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let settled = false;
    let spawnError: string | null = null;

    let child: ChildProcess;
    try {
      child = spawnYtDlp(args);
    } catch (error) {
      resolve({
        code: null,
        stdout: "",
        stderr: "",
        timedOut: false,
        spawnError: error instanceof Error ? error.message : "Failed to start yt-dlp.",
      });
      return;
    }

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, options.timeoutMs);
    if (typeof timer.unref === "function") timer.unref();

    const finish = (code: number | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ code, stdout, stderr, timedOut, spawnError });
    };

    if (child.stdout) {
      attachLineReader(
        child.stdout,
        "stdout",
        options.onLine,
        (chunk) => {
          if (stdout.length < MAX_OUTPUT_BYTES) stdout += chunk;
        },
      );
    }
    if (child.stderr) {
      attachLineReader(
        child.stderr,
        "stderr",
        options.onLine,
        (chunk) => {
          if (stderr.length < MAX_OUTPUT_BYTES) stderr += chunk;
        },
      );
    }

    child.on("error", (error: NodeJS.ErrnoException) => {
      spawnError =
        error.code === "ENOENT"
          ? "The media engine (yt-dlp) is not available on this server."
          : error.message;
      finish(null);
    });

    child.on("close", (code) => finish(code));
  });
}

function lastErrorLine(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    if (/^ERROR:/i.test(lines[i])) return lines[i].replace(/^ERROR:\s*/i, "");
  }
  return lines[lines.length - 1] || "";
}

export function friendlyError(raw: string): string {
  const text = raw.toLowerCase();
  if (!raw.trim()) return "We couldn't read that media. Please try another link.";
  if (text.includes("private video") || text.includes("this video is private")) {
    return "This video is private. VIDORA only works with publicly available media.";
  }
  if (
    text.includes("sign in") ||
    text.includes("login required") ||
    text.includes("cookies") ||
    text.includes("authentication") ||
    text.includes("rate-limit reached")
  ) {
    return "This media needs a signed-in session, which VIDORA doesn't support. Try public content instead.";
  }
  if (text.includes("age") && text.includes("restrict")) {
    return "This media is age-restricted and can't be accessed without signing in.";
  }
  if (
    text.includes("not available in your country") ||
    text.includes("video unavailable") ||
    text.includes("this video is unavailable") ||
    text.includes("has been removed")
  ) {
    return "This media is unavailable. It may be removed, region-locked or restricted.";
  }
  if (text.includes("unsupported url")) {
    return "That link isn't supported. Use a YouTube video or Instagram reel.";
  }
  if (text.includes("no video formats found")) {
    return "No downloadable formats were found for this media.";
  }
  if (text.includes("requested format is not available")) {
    return "That quality isn't available for this media. Pick another format.";
  }
  if (text.includes("http error 429") || text.includes("too many requests")) {
    return "The platform is rate-limiting requests right now. Please try again in a minute.";
  }
  if (text.includes("timed out") || text.includes("timeout")) {
    return "The platform took too long to respond. Please try again.";
  }
  if (text.includes("unable to extract")) {
    return "We couldn't read this media. The platform may have changed or the link is invalid.";
  }
  if (text.includes("is live") || text.includes("live event")) {
    return "Live streams can't be downloaded. Try again once the stream has ended.";
  }
  const line = lastErrorLine(raw).replace(/^\[[^\]]+\]\s*/, "");
  const clean = line.length > 180 ? `${line.slice(0, 177)}...` : line;
  return clean || "Something went wrong while reading this media.";
}

export async function fetchMediaInfo(url: string, platform: Platform): Promise<MediaInfo> {
  const args = [
    "--no-warnings",
    "--no-playlist",
    "--no-progress",
    "--no-colors",
    "--socket-timeout",
    "25",
    "--retries",
    "2",
    "--dump-single-json",
    url,
  ];

  const result = await runYtDlp(args, { timeoutMs: INFO_TIMEOUT_MS });

  if (result.spawnError) {
    throw new MediaError(result.spawnError, 503, "engine_unavailable");
  }
  if (result.timedOut) {
    throw new MediaError("The platform took too long to respond. Please try again.", 504, "timeout");
  }
 if (result.code !== 0) {
  console.error("[VIDORA YT-DLP ERROR]", {
    exitCode: result.code,
    stderr: result.stderr.slice(-4000),
    stdout: result.stdout.slice(-1000),
    timedOut: result.timedOut,
  });

  throw new MediaError(
    friendlyError(`${result.stderr}\n${result.stdout}`),
    422,
    "extract_failed"
  );
}

  let raw: unknown;
  try {
    raw = JSON.parse(result.stdout);
  } catch {
    throw new MediaError("We couldn't read this media. Please try another link.", 422, "invalid_response");
  }

  const data = raw as {
    is_live?: boolean;
    live_status?: string | null;
    _type?: string;
    entries?: unknown[];
  };

  if (data._type === "playlist" || Array.isArray(data.entries)) {
    throw new MediaError(
      "Playlists aren't supported. Paste a link to a single video or reel.",
      422,
      "playlist",
    );
  }
  if (data.is_live || data.live_status === "is_live") {
    throw new MediaError(
      "Live streams can't be downloaded. Try again once the stream has ended.",
      422,
      "live",
    );
  }

  const info = toMediaInfo(data as Parameters<typeof toMediaInfo>[0], platform, url);

  if (!info.formats.length) {
    throw new MediaError("No downloadable formats were found for this media.", 422, "no_formats");
  }

  return info;
}

export function sanitizeFilename(name: string, ext: string): string {
  const base = (name || "vidora-media")
    .normalize("NFKD")
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 90)
    .replace(/[.\s]+$/, "");
  const safe = base || "vidora-media";
  return `${safe}.${ext}`;
}

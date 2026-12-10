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

interface RunTiming {
  spawnMs: number | null;
  firstOutputMs: number | null;
  firstStdoutMs: number | null;
  processMs: number;
}

interface RunResult {
  code: number | null;
  stdout: string;
  stderr: string;
  timedOut: boolean;
  spawnError: string | null;
  timing: RunTiming;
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
    const startedAt = performance.now();
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let settled = false;
    let spawnError: string | null = null;
    let spawnMs: number | null = null;
    let firstOutputMs: number | null = null;
    let firstStdoutMs: number | null = null;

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
        timing: {
          spawnMs: null,
          firstOutputMs: null,
          firstStdoutMs: null,
          processMs: Math.round(performance.now() - startedAt),
        },
      });
      return;
    }

    child.on("spawn", () => {
      spawnMs = Math.round(performance.now() - startedAt);
    });

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, options.timeoutMs);
    if (typeof timer.unref === "function") timer.unref();

    const finish = (code: number | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        code,
        stdout,
        stderr,
        timedOut,
        spawnError,
        timing: {
          spawnMs,
          firstOutputMs,
          firstStdoutMs,
          processMs: Math.round(performance.now() - startedAt),
        },
      });
    };

    if (child.stdout) {
      attachLineReader(
        child.stdout,
        "stdout",
        options.onLine,
        (chunk) => {
          const elapsed = Math.round(performance.now() - startedAt);
          if (firstOutputMs === null) firstOutputMs = elapsed;
          if (firstStdoutMs === null) firstStdoutMs = elapsed;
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
          if (firstOutputMs === null) firstOutputMs = Math.round(performance.now() - startedAt);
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

function isRateLimitError(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes("http error 429") ||
    lower.includes("429: too many requests") ||
    lower.includes("status code 429") ||
    lower.includes("too many requests") ||
    lower.includes("rate-limit reached") ||
    lower.includes("rate limit")
  );
}

function isAccessDeniedError(text: string): boolean {
  const lower = text.toLowerCase();
  return (
    lower.includes("http error 403") ||
    lower.includes("403: forbidden") ||
    lower.includes("status code 403") ||
    lower.includes("access denied")
  );
}

export function friendlyError(raw: string): string {
  const text = raw.toLowerCase();
  if (!raw.trim()) return "We couldn't read that media. Please try another link.";
  if (text.includes("private video") || text.includes("this video is private")) {
    return "This video is private. VIDORA only works with publicly available media.";
  }
  if (isRateLimitError(text)) {
    return "The platform is rate-limiting requests from this server right now (HTTP 429). Please wait a moment and try again.";
  }
  if (isAccessDeniedError(text)) {
    return "Access was denied by the platform (HTTP 403). This media may be temporarily restricted from this server.";
  }
  if (
    text.includes("sign in") ||
    text.includes("login required") ||
    text.includes("cookies") ||
    text.includes("authentication")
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
  if (text.includes("timed out") || text.includes("timeout")) {
    return "The platform took too long to respond. Please try again.";
  }
  if (
    text.includes("failed to extract any player response") ||
    text.includes("all player responses are invalid")
  ) {
    return "YouTube blocked or returned an empty player response from this server. Please try again in a moment.";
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

const YOUTUBE_FALLBACK_CLIENTS = "ios_producer,android_vr,web_embedded";
const SOCKET_TIMEOUT_SEC = 12;
const INFO_RETRIES = 1;
const EXTRACTOR_RETRIES = 1;

const globalInflight = globalThis as unknown as {
  __vidoraInflightInfo?: Map<string, Promise<MediaInfo>>;
};

function inflightInfoMap(): Map<string, Promise<MediaInfo>> {
  if (!globalInflight.__vidoraInflightInfo) {
    globalInflight.__vidoraInflightInfo = new Map();
  }
  return globalInflight.__vidoraInflightInfo;
}

let cachedYtDlpVersion: Promise<string | null> | null = null;

function getYtDlpVersion(): Promise<string | null> {
  if (!cachedYtDlpVersion) {
    cachedYtDlpVersion = runYtDlp(["--version"], { timeoutMs: 10_000 })
      .then((res) => (res.code === 0 ? res.stdout.trim() || null : null))
      .catch(() => null);
  }
  return cachedYtDlpVersion;
}

function detectJsRuntime(): "bun" | "node" {
  return (process.versions as Record<string, string | undefined>).bun ? "bun" : "node";
}

function summarizeUrlHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "unknown";
  }
}

function shouldRetryWithFallbackClient(
  stderr: string,
  stdout: string,
  elapsedMs: number,
): { retry: boolean; skipReason: string | null } {
  const combined = `${stderr}\n${stdout}`;
  if (isRateLimitError(combined)) {
    return { retry: false, skipReason: "rate_limited_429" };
  }
  if (isAccessDeniedError(combined)) {
    return { retry: false, skipReason: "access_denied_403" };
  }
  if (elapsedMs > INFO_TIMEOUT_MS * 0.6) {
    return { retry: false, skipReason: "time_budget_exceeded" };
  }
  const lower = combined.toLowerCase();
  const extractableFailure =
    lower.includes("failed to extract any player response") ||
    lower.includes("all player responses are invalid") ||
    lower.includes("unable to extract");
  return {
    retry: extractableFailure,
    skipReason: extractableFailure ? null : "non_retryable_error",
  };
}

interface AttemptRecord {
  attempt: string;
  result: RunResult;
}

async function runInfoAttempt(
  url: string,
  platform: Platform,
  attempt: string,
  extraArgs: string[] = [],
): Promise<AttemptRecord> {
  const jsRuntime = detectJsRuntime();
  const args = [
    "--no-playlist",
    "--no-progress",
    "--no-colors",
    "--js-runtimes",
    jsRuntime,
    "--socket-timeout",
    String(SOCKET_TIMEOUT_SEC),
    "--retries",
    String(INFO_RETRIES),
    "--extractor-retries",
    String(EXTRACTOR_RETRIES),
    ...extraArgs,
    "--dump-single-json",
    "--",
    url,
  ];

  const result = await runYtDlp(args, { timeoutMs: INFO_TIMEOUT_MS });

  if (result.spawnError || result.timedOut || result.code !== 0) {
    console.error("[VIDORA YT-DLP DIAGNOSTIC]", {
      platform,
      host: summarizeUrlHost(url),
      attempt,
      ytdlpPath: YTDLP_PATH,
      jsRuntime,
      nodeEnv: process.env.NODE_ENV ?? "unknown",
      args: args.slice(0, -1).concat("<url>"),
      timing: result.timing,
      exitCode: result.code,
      timedOut: result.timedOut,
      spawnError: result.spawnError,
      stderr: result.stderr.trim(),
      stdoutSnippet: result.stdout.slice(-500),
    });
  }

  return { attempt, result };
}

function logFetchMetrics(params: {
  url: string;
  platform: Platform;
  ytDlpVersion: string | null;
  versionLookupMs: number;
  totalMs: number;
  parseMs: number | null;
  attempts: AttemptRecord[];
  finalAttempt: AttemptRecord;
  skippedFallbackReason?: string | null;
  outcome: "success" | "error";
}) {
  const { finalAttempt, attempts } = params;
  const { result } = finalAttempt;
  const stderr = result.stderr.trim();
  const lowerStderr = stderr.toLowerCase();
  const combined = `${result.stderr}\n${result.stdout}`;

  console.info("[VIDORA YT-DLP METRICS]", {
    outcome: params.outcome,
    platform: params.platform,
    host: summarizeUrlHost(params.url),
    nodeEnv: process.env.NODE_ENV ?? "unknown",
    ytDlpVersion: params.ytDlpVersion ?? "unknown",
    totalExecutionMs: params.totalMs,
    versionLookupMs: params.versionLookupMs,
    startup: {
      spawnMs: result.timing.spawnMs,
      firstOutputMs: result.timing.firstOutputMs,
    },
    metadata: {
      firstStdoutMs: result.timing.firstStdoutMs,
      processMs: result.timing.processMs,
      parseMs: params.parseMs,
    },
    exitCode: result.code,
    spawnError: result.spawnError,
    timeout: {
      socketTimeoutSec: SOCKET_TIMEOUT_SEC,
      retries: INFO_RETRIES,
      extractorRetries: EXTRACTOR_RETRIES,
      infoTimeoutMs: INFO_TIMEOUT_MS,
      timedOut: result.timedOut,
      timeoutInStderr: lowerStderr.includes("timed out") || lowerStderr.includes("timeout"),
      rateLimitedInStderr: isRateLimitError(combined),
      accessDeniedInStderr: isAccessDeniedError(combined),
    },
    skippedFallbackReason: params.skippedFallbackReason ?? null,
    attempts: attempts.map((a) => ({
      attempt: a.attempt,
      exitCode: a.result.code,
      timedOut: a.result.timedOut,
      ...a.result.timing,
    })),
    stderr,
  });
}

export function fetchMediaInfo(url: string, platform: Platform): Promise<MediaInfo> {
  const inflight = inflightInfoMap();
  const key = `${platform}:${url}`;
  const existing = inflight.get(key);
  if (existing) {
    console.info("[VIDORA YT-DLP] Deduplicating simultaneous metadata request", {
      platform,
      host: summarizeUrlHost(url),
    });
    return existing;
  }

  const promise = executeFetchMediaInfo(url, platform).finally(() => {
    inflight.delete(key);
  });
  inflight.set(key, promise);
  return promise;
}

async function executeFetchMediaInfo(url: string, platform: Platform): Promise<MediaInfo> {
  const totalStart = performance.now();

  const versionStart = performance.now();
  const ytDlpVersion = await getYtDlpVersion();
  const versionLookupMs = Math.round(performance.now() - versionStart);

  const attempts: AttemptRecord[] = [];
  let current = await runInfoAttempt(url, platform, "default");
  attempts.push(current);

  let skippedFallbackReason: string | null = null;
  if (platform === "youtube" && current.result.code !== 0) {
    const firstCombined = `${current.result.stderr}\n${current.result.stdout}`;
    if (current.result.spawnError) {
      skippedFallbackReason = "spawn_error";
    } else if (current.result.timedOut) {
      skippedFallbackReason = isRateLimitError(firstCombined)
        ? "timed_out_rate_limited_429"
        : isAccessDeniedError(firstCombined)
          ? "timed_out_access_denied_403"
          : "timed_out";
      console.warn("[VIDORA YT-DLP] Skipping fallback player clients", {
        host: summarizeUrlHost(url),
        reason: skippedFallbackReason,
      });
    } else {
      const fallbackDecision = shouldRetryWithFallbackClient(
        current.result.stderr,
        current.result.stdout,
        Math.round(performance.now() - totalStart),
      );
      if (fallbackDecision.retry) {
        console.warn("[VIDORA YT-DLP] Retrying YouTube metadata extraction with fallback player clients", {
          host: summarizeUrlHost(url),
          clients: YOUTUBE_FALLBACK_CLIENTS,
        });
        current = await runInfoAttempt(url, platform, `fallback:${YOUTUBE_FALLBACK_CLIENTS}`, [
          "--extractor-args",
          `youtube:player_client=${YOUTUBE_FALLBACK_CLIENTS}`,
        ]);
        attempts.push(current);
      } else {
        skippedFallbackReason = fallbackDecision.skipReason;
        console.warn("[VIDORA YT-DLP] Skipping fallback player clients", {
          host: summarizeUrlHost(url),
          reason: skippedFallbackReason,
        });
      }
    }
  }

  const { result } = current;
  const logErrorMetrics = (parseMs: number | null = null) =>
    logFetchMetrics({
      url,
      platform,
      ytDlpVersion,
      versionLookupMs,
      totalMs: Math.round(performance.now() - totalStart),
      parseMs,
      attempts,
      finalAttempt: current,
      skippedFallbackReason,
      outcome: "error",
    });

  if (result.spawnError) {
    logErrorMetrics();
    throw new MediaError(result.spawnError, 503, "engine_unavailable");
  }

  if (result.timedOut || result.code !== 0) {
    const combined = `${result.stderr}\n${result.stdout}`;
    logErrorMetrics();
    if (isRateLimitError(combined)) {
      throw new MediaError(friendlyError(combined), 429, "rate_limited");
    }
    if (isAccessDeniedError(combined)) {
      throw new MediaError(friendlyError(combined), 403, "access_denied");
    }
    if (result.timedOut) {
      throw new MediaError("The platform took too long to respond. Please try again.", 504, "timeout");
    }
    throw new MediaError(friendlyError(combined), 422, "extract_failed");
  }

  const parseStart = performance.now();
  let raw: unknown;
  try {
    raw = JSON.parse(result.stdout);
  } catch {
    logFetchMetrics({
      url,
      platform,
      ytDlpVersion,
      versionLookupMs,
      totalMs: Math.round(performance.now() - totalStart),
      parseMs: Math.round(performance.now() - parseStart),
      attempts,
      finalAttempt: current,
      outcome: "error",
    });
    throw new MediaError("We couldn't read this media. Please try another link.", 422, "invalid_response");
  }

  const data = raw as {
    is_live?: boolean;
    live_status?: string | null;
    _type?: string;
    entries?: unknown[];
  };

  if (data._type === "playlist" || Array.isArray(data.entries)) {
    logFetchMetrics({
      url,
      platform,
      ytDlpVersion,
      versionLookupMs,
      totalMs: Math.round(performance.now() - totalStart),
      parseMs: Math.round(performance.now() - parseStart),
      attempts,
      finalAttempt: current,
      outcome: "error",
    });
    throw new MediaError(
      "Playlists aren't supported. Paste a link to a single video or reel.",
      422,
      "playlist",
    );
  }
  if (data.is_live || data.live_status === "is_live") {
    logFetchMetrics({
      url,
      platform,
      ytDlpVersion,
      versionLookupMs,
      totalMs: Math.round(performance.now() - totalStart),
      parseMs: Math.round(performance.now() - parseStart),
      attempts,
      finalAttempt: current,
      outcome: "error",
    });
    throw new MediaError(
      "Live streams can't be downloaded. Try again once the stream has ended.",
      422,
      "live",
    );
  }

  const info = toMediaInfo(data as Parameters<typeof toMediaInfo>[0], platform, url);
  const parseMs = Math.round(performance.now() - parseStart);

  if (!info.formats.length) {
    logFetchMetrics({
      url,
      platform,
      ytDlpVersion,
      versionLookupMs,
      totalMs: Math.round(performance.now() - totalStart),
      parseMs,
      attempts,
      finalAttempt: current,
      outcome: "error",
    });
    throw new MediaError("No downloadable formats were found for this media.", 422, "no_formats");
  }

  logFetchMetrics({
    url,
    platform,
    ytDlpVersion,
    versionLookupMs,
    totalMs: Math.round(performance.now() - totalStart),
    parseMs,
    attempts,
    finalAttempt: current,
    outcome: "success",
  });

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

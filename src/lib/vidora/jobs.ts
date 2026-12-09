import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { ChildProcess } from "node:child_process";
import {
  DOWNLOAD_IDLE_TIMEOUT_MS,
  FAILED_JOB_TTL_MS,
  FFMPEG_LOCATION,
  JOB_TTL_MS,
  MAX_ACTIVE_JOBS_PER_IP,
  MAX_CONCURRENT_JOBS,
  TEMP_ROOT,
} from "./constants";
import { resolveFormat } from "./formats";
import type { JobState, MediaKind, Platform } from "./types";
import { MediaError, friendlyError, sanitizeFilename, spawnYtDlp } from "./ytdlp";

interface InternalJob {
  state: JobState;
  dir: string;
  filePath: string | null;
  child: ChildProcess | null;
  cancelled: boolean;
  subscribers: Set<(state: JobState) => void>;
  cleanupTimer: NodeJS.Timeout | null;
  bytesFromPrevious: number;
  lastDownloaded: number;
  lastTotal: number;
  lastNotify: number;
  ip: string;
  idleTimer: NodeJS.Timeout | null;
}

interface JobStore {
  jobs: Map<string, InternalJob>;
  sweeper: NodeJS.Timeout | null;
}

const globalStore = globalThis as unknown as { __vidoraJobs?: JobStore };

function store(): JobStore {
  if (!globalStore.__vidoraJobs) {
    globalStore.__vidoraJobs = { jobs: new Map(), sweeper: null };
  }
  const s = globalStore.__vidoraJobs;

  if (!s.sweeper) {
    s.sweeper = setInterval(() => {
      const now = Date.now();
      for (const [id, job] of s.jobs) {
        const age = now - job.state.updatedAt;
        const terminal = ["completed", "failed", "cancelled"].includes(job.state.status);
        if (!terminal) continue;
        const ttl = job.state.status === "completed" ? JOB_TTL_MS : FAILED_JOB_TTL_MS;
        if (age > ttl) {
          void removeJob(id);
        }
      }
    }, 60_000);
    if (typeof s.sweeper.unref === "function") s.sweeper.unref();
  }

  return s;
}

function publicState(job: InternalJob): JobState {
  return {
    ...job.state,
    meta: { ...job.state.meta },
  };
}

function notify(job: InternalJob, force = false) {
  const now = Date.now();
  if (!force && now - job.lastNotify < 200) return;
  job.lastNotify = now;
  const snapshot = publicState(job);
  for (const subscriber of job.subscribers) {
    try {
      subscriber(snapshot);
    } catch {
      // ignore broken subscribers
    }
  }
}

export function getJob(id: string): JobState | null {
  const job = store().jobs.get(id);
  return job ? publicState(job) : null;
}

export function getJobFile(id: string): { filePath: string; filename: string; filesize: number | null } | null {
  const job = store().jobs.get(id);
  if (!job || job.state.status !== "completed" || !job.filePath) return null;
  return {
    filePath: job.filePath,
    filename: job.state.filename || path.basename(job.filePath),
    filesize: job.state.filesize,
  };
}

export function subscribeJob(id: string, callback: (state: JobState) => void): () => void {
  const job = store().jobs.get(id);
  if (!job) return () => {};
  job.subscribers.add(callback);
  return () => {
    job.subscribers.delete(callback);
  };
}

function activeCount(): number {
  let count = 0;
  for (const job of store().jobs.values()) {
    if (["queued", "downloading", "processing"].includes(job.state.status)) count += 1;
  }
  return count;
}

function activeCountForIp(ip: string): number {
  let count = 0;
  for (const job of store().jobs.values()) {
    if (job.ip === ip && ["queued", "downloading", "processing"].includes(job.state.status)) {
      count += 1;
    }
  }
  return count;
}

export interface CreateJobInput {
  url: string;
  platform: Platform;
  formatId: string;
  ip: string;
  title: string;
  thumbnail: string | null;
  duration: number | null;
}

function parseNumber(value: string | undefined): number | null {
  if (!value) return null;
  const cleaned = value.trim().replace(/%/g, "");
  if (!cleaned || cleaned === "NA" || cleaned === "N/A" || cleaned === "None") return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function parseBytes(value: string | undefined): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  const match = /^([\d.]+)\s*([KMGTP]?i?B)?$/i.exec(trimmed);
  if (!match) return parseNumber(trimmed);
  const amount = Number(match[1]);
  if (!Number.isFinite(amount)) return null;
  const unit = (match[2] || "B").toUpperCase();
  const factors: Record<string, number> = {
    B: 1,
    KB: 1e3,
    MB: 1e6,
    GB: 1e9,
    KIB: 1024,
    MIB: 1024 ** 2,
    GIB: 1024 ** 3,
  };
  return Math.round(amount * (factors[unit] || 1));
}

function handleProgressLine(job: InternalJob, line: string) {
  if (job.cancelled) return;
  const payload = line.slice(line.indexOf("@@P@@") + 5);
  const parts = payload.split("|");
  const downloaded = parseNumber(parts[0]);
  const total = parseNumber(parts[1]) ?? parseNumber(parts[2]);
  const speed = parseNumber(parts[3]);
  const eta = parseNumber(parts[4]);
  const reportedPercent = parseNumber(parts[5]);

  if (downloaded !== null) {
    if (
      job.lastDownloaded > 0 &&
      downloaded < job.lastDownloaded * 0.4 &&
      job.lastTotal > 0
    ) {
      job.bytesFromPrevious += job.lastTotal;
      job.lastTotal = 0;
    }
    job.lastDownloaded = downloaded;
  }
  if (total && total > 0) job.lastTotal = total;

  const overallTotal = job.lastTotal > 0 ? job.bytesFromPrevious + job.lastTotal : null;
  const overallDownloaded = job.bytesFromPrevious + (downloaded ?? 0);
  let progress = reportedPercent ?? 0;
  if (overallTotal && overallTotal > 0) {
    progress = (overallDownloaded / overallTotal) * 100;
  }

  job.state.status = "downloading";
  job.state.statusText = "Downloading...";
  job.state.progress = Math.max(0, Math.min(99.4, Math.round(progress * 10) / 10));
  job.state.downloadedBytes = overallDownloaded;
  job.state.totalBytes = overallTotal;
  job.state.speed = speed;
  job.state.eta = eta;
  job.state.updatedAt = Date.now();
  notify(job);
}

function handleLogLine(job: InternalJob, line: string) {
  if (job.cancelled) return;
  if (line.includes("@@P@@")) {
    handleProgressLine(job, line);
    return;
  }
  if (
    /\[(Merger|ExtractAudio|VideoConvertor|FixupM3u8|FixupM4a|VideoRemuxer|Metadata|EmbedThumbnail)\]/i.test(
      line,
    )
  ) {
    job.state.status = "processing";
    job.state.statusText = "Processing media...";
    job.state.progress = Math.max(job.state.progress, 99);
    job.state.speed = null;
    job.state.eta = null;
    job.state.updatedAt = Date.now();
    notify(job, true);
  }
}

async function finalizeFile(job: InternalJob, resolvedExt: string, title: string) {
  const entries = await fs.readdir(job.dir, { withFileTypes: true });
  const candidates: Array<{ name: string; size: number }> = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    if (/\.(part|ytdl|temp|jpg|jpeg|png|webp|json)$/i.test(entry.name)) continue;
    const stat = await fs.stat(path.join(job.dir, entry.name));
    if (stat.size > 0) candidates.push({ name: entry.name, size: stat.size });
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => b.size - a.size);
  const chosen = candidates[0];
  const ext = path.extname(chosen.name).replace(".", "").toLowerCase() || resolvedExt;
  return {
    filePath: path.join(job.dir, chosen.name),
    filename: sanitizeFilename(title, ext),
    filesize: chosen.size,
  };
}

function scheduleCleanup(id: string, delay: number) {
  const job = store().jobs.get(id);
  if (!job) return;
  if (job.cleanupTimer) clearTimeout(job.cleanupTimer);
  job.cleanupTimer = setTimeout(() => {
    void removeJob(id);
  }, delay);
  if (typeof job.cleanupTimer.unref === "function") job.cleanupTimer.unref();
}

export async function removeJob(id: string): Promise<void> {
  const s = store();
  const job = s.jobs.get(id);
  if (!job) return;
  if (job.cleanupTimer) clearTimeout(job.cleanupTimer);
  if (job.idleTimer) clearTimeout(job.idleTimer);
  if (job.child && !job.child.killed) {
    try {
      job.child.kill("SIGKILL");
    } catch {
      // ignore
    }
  }
  job.subscribers.clear();
  s.jobs.delete(id);
  try {
    await fs.rm(job.dir, { recursive: true, force: true });
  } catch {
    // ignore
  }
}

export async function cancelJob(id: string): Promise<boolean> {
  const job = store().jobs.get(id);
  if (!job) return false;
  if (["completed", "failed", "cancelled"].includes(job.state.status)) return true;

  job.cancelled = true;
  job.state.status = "cancelled";
  job.state.statusText = "Download cancelled";
  job.state.speed = null;
  job.state.eta = null;
  job.state.updatedAt = Date.now();
  notify(job, true);

  if (job.idleTimer) clearTimeout(job.idleTimer);
  const child = job.child;
  if (child && child.exitCode === null && child.signalCode === null) {
    try {
      child.kill("SIGTERM");
    } catch {
      // ignore
    }
    setTimeout(() => {
      try {
        if (child.exitCode === null && child.signalCode === null) child.kill("SIGKILL");
      } catch {
        // ignore
      }
    }, 3000);
  }
  scheduleCleanup(id, 10_000);
  return true;
}

export async function createJob(input: CreateJobInput): Promise<JobState> {
  if (activeCount() >= MAX_CONCURRENT_JOBS) {
    throw new MediaError(
      "VIDORA is handling too many downloads right now. Please try again in a moment.",
      429,
      "busy",
    );
  }
  if (activeCountForIp(input.ip) >= MAX_ACTIVE_JOBS_PER_IP) {
    throw new MediaError(
      "You already have downloads in progress. Wait for them to finish or cancel one.",
      429,
      "ip_busy",
    );
  }

  let resolved;
  try {
    resolved = resolveFormat(input.formatId);
  } catch (error) {
    throw new MediaError(error instanceof Error ? error.message : "Unknown format.", 400, "format");
  }

  const id = randomUUID();
  const dir = path.join(TEMP_ROOT, id);
  await fs.mkdir(dir, { recursive: true });

  const kind: MediaKind = resolved.kind;
  const state: JobState = {
    id,
    status: "queued",
    statusText: "Preparing download...",
    progress: 0,
    downloadedBytes: 0,
    totalBytes: null,
    speed: null,
    eta: null,
    meta: {
      title: input.title.slice(0, 200) || "Untitled media",
      thumbnail: input.thumbnail,
      platform: input.platform,
      quality: resolved.label,
      ext: resolved.ext,
      duration: input.duration,
      url: input.url,
      kind,
      height: resolved.height,
    },
    filename: null,
    filesize: null,
    error: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };

  const job: InternalJob = {
    state,
    dir,
    filePath: null,
    child: null,
    cancelled: false,
    subscribers: new Set(),
    cleanupTimer: null,
    bytesFromPrevious: 0,
    lastDownloaded: 0,
    lastTotal: 0,
    lastNotify: 0,
    ip: input.ip,
    idleTimer: null,
  };

  store().jobs.set(id, job);

  const args = [
    "--no-warnings",
    "--no-colors",
    "--newline",
    "--no-playlist",
    "--socket-timeout",
    "30",
    "--retries",
    "3",
    "--fragment-retries",
    "3",
    "--max-filesize",
    "1500M",
    "--ffmpeg-location",
    FFMPEG_LOCATION,
    "--progress-template",
    "download:@@P@@%(progress.downloaded_bytes)s|%(progress.total_bytes)s|%(progress.total_bytes_estimate)s|%(progress.speed)s|%(progress.eta)s|%(progress._percent_str)s|%(info.format_id)s",
    "-o",
    path.join(dir, "media.%(ext)s"),
    "-f",
    resolved.selector,
  ];

  if (kind === "audio") {
    args.push("-x", "--audio-format", "mp3", "--audio-quality", "0");
  } else {
    args.push("--merge-output-format", "mp4");
  }

  args.push("--", input.url);

  let child: ChildProcess;
  try {
    child = spawnYtDlp(args);
  } catch {
    await fs.rm(dir, { recursive: true, force: true });
    store().jobs.delete(id);
    throw new MediaError("The media engine could not start. Please try again.", 503, "engine");
  }
  job.child = child;

  let stdout = "";
  let stderr = "";
  let outBuffer = "";
  let errBuffer = "";

  const resetIdle = () => {
    if (job.idleTimer) clearTimeout(job.idleTimer);
    job.idleTimer = setTimeout(() => {
      if (job.cancelled) return;
      if (!["queued", "downloading", "processing"].includes(job.state.status)) return;
      job.cancelled = true;
      job.state.status = "failed";
      job.state.error = "The download stalled and was stopped. Please try again.";
      job.state.statusText = "Download failed";
      job.state.speed = null;
      job.state.eta = null;
      job.state.updatedAt = Date.now();
      notify(job, true);
      try {
        job.child?.kill("SIGKILL");
      } catch {
        // ignore
      }
      scheduleCleanup(id, FAILED_JOB_TTL_MS);
    }, DOWNLOAD_IDLE_TIMEOUT_MS);
    if (typeof job.idleTimer.unref === "function") job.idleTimer.unref();
  };

  const feed = (chunk: string, stream: "stdout" | "stderr") => {
    if (stream === "stdout") {
      stdout = (stdout + chunk).slice(-20_000);
      outBuffer += chunk;
      const lines = outBuffer.split(/\r?\n|\r/);
      outBuffer = lines.pop() || "";
      for (const line of lines) {
        if (line.trim()) handleLogLine(job, line.trim());
      }
    } else {
      stderr = (stderr + chunk).slice(-20_000);
      errBuffer += chunk;
      const lines = errBuffer.split(/\r?\n|\r/);
      errBuffer = lines.pop() || "";
      for (const line of lines) {
        if (line.trim()) handleLogLine(job, line.trim());
      }
    }
    resetIdle();
  };

  child.stdout?.setEncoding("utf8");
  child.stderr?.setEncoding("utf8");
  child.stdout?.on("data", (chunk: string) => feed(chunk, "stdout"));
  child.stderr?.on("data", (chunk: string) => feed(chunk, "stderr"));

  resetIdle();

  child.on("error", (error: NodeJS.ErrnoException) => {
    if (job.cancelled) return;
    job.state.status = "failed";
    job.state.statusText = "Download failed";
    job.state.error =
      error.code === "ENOENT"
        ? "The media engine (yt-dlp) is not available on this server."
        : error.message;
    job.state.updatedAt = Date.now();
    notify(job, true);
    scheduleCleanup(id, FAILED_JOB_TTL_MS);
  });

  child.on("close", (code) => {
    void (async () => {
      if (job.idleTimer) clearTimeout(job.idleTimer);
      if (job.cancelled) {
        if (!job.cleanupTimer) scheduleCleanup(id, 5_000);
        return;
      }
      if (code === 0) {
        try {
          const finalized = await finalizeFile(job, resolved.ext, state.meta.title);
          if (finalized) {
            job.filePath = finalized.filePath;
            job.state.filename = finalized.filename;
            job.state.filesize = finalized.filesize;
            job.state.totalBytes = finalized.filesize;
            job.state.downloadedBytes = finalized.filesize;
            job.state.progress = 100;
            job.state.speed = null;
            job.state.eta = 0;
            job.state.status = "completed";
            job.state.statusText = "Download completed!";
            job.state.updatedAt = Date.now();
            notify(job, true);
            scheduleCleanup(id, JOB_TTL_MS);
            return;
          }
          job.state.status = "failed";
          job.state.statusText = "Download failed";
          job.state.error = "The download finished but no file was produced. Please try again.";
        } catch {
          job.state.status = "failed";
          job.state.statusText = "Download failed";
          job.state.error = "We couldn't prepare the file. Please try again.";
        }
        job.state.updatedAt = Date.now();
        notify(job, true);
        scheduleCleanup(id, FAILED_JOB_TTL_MS);
        return;
      }

      job.state.status = "failed";
      job.state.statusText = "Download failed";
      job.state.speed = null;
      job.state.eta = null;
      const raw = `${stderr}\n${stdout}`;
      job.state.error = /max-filesize/i.test(raw)
        ? "This file exceeds the 1.5 GB limit. Try a lower quality."
        : friendlyError(raw);
      job.state.updatedAt = Date.now();
      notify(job, true);
      scheduleCleanup(id, FAILED_JOB_TTL_MS);
    })();
  });

  return publicState(job);
}

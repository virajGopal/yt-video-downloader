"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Ban,
  Clock3,
  Download,
  ExternalLink,
  Film,
  HardDrive,
  History,
  Instagram,
  Loader2,
  RotateCcw,
  Trash2,
  X,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";
import { useHistory, type HistoryEntry } from "@/components/providers/history-provider";
import { useJobStream } from "@/hooks/use-job-stream";
import {
  ApiRequestError,
  cancelDownload,
  fileUrl,
  startDownload,
} from "@/lib/client/download-client";
import {
  PLATFORM_LABELS,
  formatBytes,
  formatDate,
  formatDuration,
} from "@/lib/format-utils";
import { cn } from "@/lib/utils";

function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass relative overflow-hidden rounded-[28px] px-6 py-16 text-center sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-56 w-[28rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.28),transparent_65%)] blur-2xl"
      />
      <div className="relative mx-auto grid size-20 place-items-center">
        <span className="absolute inset-0 rounded-[24px] border border-[var(--glass-border)] bg-[var(--glass)] backdrop-blur-xl" />
        <span className="absolute inset-2 rounded-[18px] bg-gradient-to-br from-violet-500/20 to-blue-500/10" />
        <History className="relative size-7 text-violet-200" />
        <span className="absolute -right-1 -top-1 size-2 rounded-full bg-violet-400/80" />
        <span className="absolute -bottom-1 -left-2 size-1.5 rounded-full bg-blue-400/70" />
      </div>
      <h2 className="relative mt-6 text-[20px] font-semibold tracking-[-0.02em] text-foreground">
        Nothing saved yet
      </h2>
      <p className="relative mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
        Completed downloads will appear here for this browser session. Your first one
        is only a link away.
      </p>
      <Link
        href="/#downloader"
        className="btn-primary relative mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-[13px] font-semibold"
      >
        <Download className="size-4" />
        Download your first video
      </Link>
    </motion.div>
  );
}

function HistoryCard({ entry, index }: { entry: HistoryEntry; index: number }) {
  const { addHistory, removeHistory } = useHistory();
  const [jobId, setJobId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const recordedRef = useRef(false);

  const { job } = useJobStream(jobId);
  const PlatformIcon = entry.platform === "youtube" ? Youtube : Instagram;
  const active = Boolean(job) && ["queued", "downloading", "processing"].includes(job!.status);
  const completed = job?.status === "completed";
  const failed = job?.status === "failed";

  useEffect(() => {
    if (!job || job.status !== "completed" || !jobId || recordedRef.current) return;
    recordedRef.current = true;
    addHistory({
      ...entry,
      id: job.id,
      jobId: job.id,
      filesize: job.filesize,
      createdAt: Date.now(),
    });
    toast.success("Download ready", { description: entry.title });
  }, [addHistory, entry, job, jobId]);

  useEffect(() => {
    if (!job || (job.status !== "failed" && job.status !== "cancelled")) return;
    if (job.status === "failed") {
      toast.error("Download failed", { description: job.error || "Please try again." });
    }
    const timer = setTimeout(() => {
      setJobId(null);
      recordedRef.current = false;
    }, 1200);
    return () => clearTimeout(timer);
  }, [job]);

  const handleCancel = async () => {
    if (!job) return;
    setCancelling(true);
    try {
      await cancelDownload(job.id);
      toast("Download cancelled");
    } catch {
      toast.error("Couldn't cancel the download.");
    } finally {
      setCancelling(false);
    }
  };

  const handleRedownload = async () => {
    if (starting || active) return;
    setStarting(true);
    recordedRef.current = false;
    try {
      const result = await startDownload({
        url: entry.url,
        formatId: entry.formatId,
        title: entry.title,
        thumbnail: entry.thumbnail,
        duration: entry.duration,
        platform: entry.platform,
      });
      setJobId(result.jobId);
      toast("Preparing download...", { description: entry.title });
    } catch (caught) {
      const message =
        caught instanceof ApiRequestError
          ? caught.message
          : "Couldn't start the download. Please try again.";
      toast.error(message);
    } finally {
      setStarting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.3) }}
      className="glass rounded-[22px] p-3.5 sm:p-4"
    >
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center">
        <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-violet-950/50 to-blue-950/40 sm:h-[68px] sm:w-[116px]">
          {entry.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={entry.thumbnail}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-white/40">
              <Film className="size-5" />
            </div>
          )}
          <span className="absolute bottom-1 right-1 rounded bg-black/60 px-1 py-0.5 text-[9px] font-semibold text-white backdrop-blur-sm">
            {entry.ext.toUpperCase()}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <PlatformIcon className="size-3" />
              {PLATFORM_LABELS[entry.platform]}
            </span>
            <span className="size-0.5 rounded-full bg-current opacity-60" />
            <span>{entry.quality}</span>
            <span className="size-0.5 rounded-full bg-current opacity-60" />
            <span>{entry.ext.toUpperCase()}</span>
            <span className="size-0.5 rounded-full bg-current opacity-60" />
            <span className="inline-flex items-center gap-1 normal-case tracking-normal">
              <Clock3 className="size-3" />
              {formatDate(entry.createdAt)}
            </span>
          </div>

          <h3 className="mt-1 line-clamp-1 text-[13.5px] font-semibold text-foreground">
            {entry.title}
          </h3>

          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <HardDrive className="size-3" />
              {formatBytes(entry.filesize)}
            </span>
            {entry.duration ? (
              <span className="inline-flex items-center gap-1">
                <Clock3 className="size-3" />
                {formatDuration(entry.duration)}
              </span>
            ) : null}
            {active && job ? (
              <span className="inline-flex items-center gap-1 text-violet-300">
                <Loader2 className="size-3 animate-spin" />
                {job.statusText} · {Math.round(job.progress)}%
              </span>
            ) : completed ? (
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <span className="size-1.5 rounded-full bg-emerald-400" />
                File ready
              </span>
            ) : failed ? (
              <span className="text-rose-400">Download failed</span>
            ) : (
              <span className="inline-flex items-center gap-1 text-emerald-400/80">
                <span className="size-1.5 rounded-full bg-emerald-400/70" />
                Completed
              </span>
            )}
          </div>

          {active && job ? (
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-blue-500 transition-[width] duration-500"
                style={{ width: `${Math.max(2, job.progress)}%` }}
              />
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:ml-2">
          <a
            href={entry.url}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="Open source"
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--glass-border)] bg-[var(--glass)] text-muted-foreground transition-colors hover:text-foreground sm:size-9"
          >
            <ExternalLink className="size-3.5" />
          </a>
          <button
            type="button"
            onClick={() => {
              removeHistory(entry.jobId);
              toast("Removed from history");
            }}
            disabled={active}
            aria-label="Remove from history"
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--glass-border)] bg-[var(--glass)] text-muted-foreground transition-colors hover:text-rose-300 disabled:opacity-40 sm:size-9"
          >
            <X className="size-3.5" />
          </button>
          {completed && job ? (
            <a
              href={fileUrl(job.id)}
              download={job.filename || undefined}
              className="btn-primary inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 text-[12px] font-semibold sm:h-9 sm:flex-initial"
            >
              <Download className="size-3.5" />
              Save file
            </a>
          ) : active && job ? (
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancelling}
              className="btn-ghost inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 text-[12px] font-medium disabled:opacity-60 sm:h-9 sm:flex-initial"
            >
              {cancelling ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Ban className="size-3.5" />
              )}
              Cancel
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRedownload}
              disabled={starting || active}
              className="btn-ghost inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 text-[12px] font-medium disabled:opacity-60 sm:h-9 sm:flex-initial"
            >
              {starting ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <RotateCcw className="size-3.5" />
              )}
              Download again
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function HistoryClient() {
  const { history, hydrated, clearHistory } = useHistory();
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setConfirming(false), 4000);
    return () => clearTimeout(timer);
  }, [confirming]);

  const totalSize = history.reduce((sum, entry) => sum + (entry.filesize || 0), 0);
  const platforms = new Set(history.map((entry) => entry.platform)).size;

  const handleClear = () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    clearHistory();
    setConfirming(false);
    toast.success("History cleared");
  };

  return (
    <section className="mx-auto mt-10 w-full max-w-4xl px-4 sm:mt-14 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid grid-cols-3 gap-2 sm:flex sm:gap-2.5">
          <div className="glass rounded-2xl px-3 py-3 sm:px-4">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Downloads
            </p>
            <p className="mt-0.5 text-[18px] font-semibold tabular-nums text-foreground sm:text-[20px]">
              {history.length}
            </p>
          </div>
          <div className="glass rounded-2xl px-3 py-3 sm:px-4">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Total size
            </p>
            <p className="mt-0.5 text-[18px] font-semibold tabular-nums text-foreground sm:text-[20px]">
              {formatBytes(totalSize)}
            </p>
          </div>
          <div className="glass rounded-2xl px-3 py-3 sm:px-4">
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
              Platforms
            </p>
            <p className="mt-0.5 text-[18px] font-semibold tabular-nums text-foreground sm:text-[20px]">
              {platforms}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleClear}
          disabled={history.length === 0}
          className={cn(
            "inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border px-4 text-[12px] font-medium transition-all duration-300 sm:self-auto",
            confirming
              ? "border-rose-400/40 bg-rose-500/15 text-rose-200"
              : "border-[var(--glass-border)] bg-[var(--glass)] text-muted-foreground hover:text-foreground disabled:opacity-40",
          )}
        >
          <Trash2 className="size-3.5" />
          {confirming ? "Confirm clear" : "Clear history"}
        </button>
      </div>

      <div className="mt-6">
        {!hydrated ? (
          <div className="space-y-3">
            {[0, 1, 2].map((index) => (
              <div key={index} className="glass h-[108px] rounded-[22px] shimmer" />
            ))}
          </div>
        ) : history.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3">
            {history.map((entry, index) => (
              <HistoryCard key={`${entry.jobId}-${entry.createdAt}`} entry={entry} index={index} />
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col items-center gap-3 text-center">
        <p className="max-w-md text-[11px] leading-relaxed text-muted-foreground">
          History is stored only in this browser session. Files expire from temporary
          storage after 30 minutes — re-download if a link is still available.
        </p>
        <Link
          href="/#downloader"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-violet-300 transition-colors hover:text-violet-200"
        >
          Download something new
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </section>
  );
}

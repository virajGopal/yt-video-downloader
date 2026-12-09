"use client";

import { motion } from "framer-motion";
import {
  Ban,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Download,
  Film,
  Gauge,
  HardDrive,
  Instagram,
  Loader2,
  RotateCcw,
  Youtube,
} from "lucide-react";
import type { JobState } from "@/lib/vidora/types";
import {
  PLATFORM_LABELS,
  formatBytes,
  formatEta,
  formatSpeed,
} from "@/lib/format-utils";
import { fileUrl } from "@/lib/client/download-client";
import { cn } from "@/lib/utils";

export function JobProgress({
  job,
  onCancel,
  onRetry,
  onReset,
  cancelling,
}: {
  job: JobState;
  onCancel: () => void;
  onRetry: () => void;
  onReset: () => void;
  cancelling: boolean;
}) {
  const completed = job.status === "completed";
  const failed = job.status === "failed";
  const cancelled = job.status === "cancelled";
  const active = !completed && !failed && !cancelled;
  const percent = completed ? 100 : Math.max(0, Math.min(100, job.progress));
  const PlatformIcon = job.meta.platform === "youtube" ? Youtube : Instagram;
  const size = job.totalBytes ?? job.downloadedBytes;

  const StatusIcon = completed
    ? CheckCircle2
    : failed
      ? CircleAlert
      : cancelled
        ? Ban
        : Loader2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      className="mt-4 rounded-[22px] border border-[var(--glass-border)] bg-[var(--glass)] p-4 backdrop-blur-xl sm:p-5"
    >
      <div className="flex items-start gap-3">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-violet-950/60 to-blue-950/40 sm:size-16">
          {job.meta.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={job.meta.thumbnail}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-white/40">
              <Film className="size-6" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            <PlatformIcon className="size-3" />
            {PLATFORM_LABELS[job.meta.platform]}
            <span className="size-0.5 rounded-full bg-current opacity-60" />
            {job.meta.quality}
            <span className="size-0.5 rounded-full bg-current opacity-60" />
            {job.meta.ext.toUpperCase()}
          </div>
          <h3 className="mt-1 line-clamp-2 text-[14.5px] font-semibold leading-snug text-foreground">
            {job.meta.title}
          </h3>
          <p
            className={cn(
              "mt-1.5 flex items-center gap-1.5 text-[12px] font-medium",
              completed
                ? "text-emerald-400"
                : failed
                  ? "text-rose-400"
                  : cancelled
                    ? "text-muted-foreground"
                    : "text-violet-300",
            )}
          >
            <StatusIcon className={cn("size-3.5", active && "animate-spin")} />
            {job.statusText}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-xl font-semibold tabular-nums tracking-tight text-foreground sm:text-2xl">
            {Math.round(percent)}
            <span className="ml-0.5 text-[11px] font-medium text-muted-foreground">%</span>
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="relative h-2.5 w-full overflow-hidden rounded-full border border-white/5 bg-white/[0.06] dark:bg-white/[0.05]">
          <motion.div
            className="relative h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-500 to-blue-500 shadow-[0_0_18px_-2px_rgba(139,92,246,0.9)]"
            initial={false}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            {active ? <span className="absolute inset-0 shimmer rounded-full" /> : null}
          </motion.div>
        </div>
        <div className="mt-2 flex items-center justify-between text-[10.5px] font-medium text-muted-foreground">
          <span className="tabular-nums">
            {formatBytes(job.downloadedBytes)} of {formatBytes(size)}
          </span>
          <span>
            {completed
              ? "Saved"
              : active
                ? job.status === "processing"
                  ? "Finishing up"
                  : "In progress"
                : job.status === "cancelled"
                  ? "Cancelled"
                  : "Stopped"}
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { icon: HardDrive, label: "File size", value: formatBytes(size) },
          {
            icon: Gauge,
            label: "Speed",
            value: active ? formatSpeed(job.speed) : completed ? "Complete" : "—",
          },
          {
            icon: Clock3,
            label: active ? "Remaining" : "Status",
            value: active
              ? job.status === "processing"
                ? "Processing"
                : formatEta(job.eta)
              : completed
                ? "Ready"
                : cancelled
                  ? "Cancelled"
                  : "Failed",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass)] px-2.5 py-2"
          >
            <div className="flex items-center gap-1.5 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <stat.icon className="size-3" />
              <span className="truncate">{stat.label}</span>
            </div>
            <p className="mt-0.5 truncate text-[12px] font-semibold text-foreground tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {failed && job.error ? (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2.5 text-[12px] leading-relaxed text-rose-200">
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
          <span>{job.error}</span>
        </div>
      ) : null}

      {completed ? (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <a
            href={fileUrl(job.id)}
            download={job.filename || undefined}
            className="btn-primary inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-[13.5px] font-semibold sm:h-11"
          >
            <Download className="size-4" />
            Download file
          </a>
          <button
            type="button"
            onClick={onReset}
            className="btn-ghost inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-[13px] font-medium sm:w-auto"
          >
            <RotateCcw className="size-3.5" />
            New download
          </button>
        </div>
      ) : null}

      {active ? (
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="hidden text-[10.5px] text-muted-foreground sm:block">
            Keep this tab open while VIDORA finishes processing.
          </p>
          <button
            type="button"
            onClick={onCancel}
            disabled={cancelling}
            className="btn-ghost inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-[12.5px] font-medium text-muted-foreground hover:text-foreground disabled:opacity-60 sm:ml-auto sm:h-10 sm:w-auto"
          >
            {cancelling ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Ban className="size-3.5" />
            )}
            Cancel download
          </button>
        </div>
      ) : null}

      {failed || cancelled ? (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={onRetry}
            className="btn-primary inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-[13.5px] font-semibold sm:h-11"
          >
            <RotateCcw className="size-4" />
            Try again
          </button>
          <button
            type="button"
            onClick={onReset}
            className="btn-ghost inline-flex h-11 w-full items-center justify-center rounded-xl px-4 text-[13px] font-medium sm:w-auto"
          >
            Back
          </button>
        </div>
      ) : null}
    </motion.div>
  );
}

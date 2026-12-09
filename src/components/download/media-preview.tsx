"use client";

import { motion } from "framer-motion";
import {
  ArrowDownToLine,
  Clock3,
  Eye,
  Film,
  Instagram,
  Loader2,
  ShieldCheck,
  Youtube,
} from "lucide-react";
import type { MediaInfo } from "@/lib/vidora/types";
import { PLATFORM_LABELS, formatCount, formatDuration } from "@/lib/format-utils";
import { FormatOptions } from "@/components/download/format-options";

export function MediaPreview({
  info,
  selected,
  onSelect,
  onDownload,
  onReset,
  starting,
}: {
  info: MediaInfo;
  selected: string;
  onSelect: (id: string) => void;
  onDownload: () => void;
  onReset?: () => void;
  starting: boolean;
}) {
  const PlatformIcon = info.platform === "youtube" ? Youtube : Instagram;
  const selectedFormat = info.formats.find((format) => format.id === selected);
  const views = formatCount(info.viewCount);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      className="mt-4 rounded-[22px] border border-[var(--glass-border)] bg-[var(--glass)] p-4 backdrop-blur-xl sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-violet-950/60 via-slate-950 to-blue-950/50 sm:w-[236px]">
          {info.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={info.thumbnail}
              alt=""
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-white/40">
              <Film className="size-10" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/10" />
          <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur-md">
            <PlatformIcon className="size-3" />
            {PLATFORM_LABELS[info.platform]}
          </span>
          {info.duration ? (
            <span className="absolute bottom-2 right-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-white backdrop-blur-md">
              {formatDuration(info.duration)}
            </span>
          ) : null}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-muted-foreground">
            {info.uploader ? <span className="truncate">{info.uploader}</span> : null}
            {info.uploader && (views || info.duration) ? (
              <span className="size-0.5 rounded-full bg-current opacity-60" />
            ) : null}
            {views ? (
              <span className="inline-flex items-center gap-1">
                <Eye className="size-3" />
                {views} views
              </span>
            ) : null}
            {info.duration ? (
              <span className="inline-flex items-center gap-1">
                <Clock3 className="size-3" />
                {formatDuration(info.duration)}
              </span>
            ) : null}
          </div>

          <h3 className="mt-2 line-clamp-2 text-[17px] font-semibold leading-snug tracking-[-0.02em] text-foreground sm:text-lg">
            {info.title}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground">
            {info.description || "Media is ready. Choose a format below to continue."}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              Available now
            </span>
            <span className="rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground">
              {info.formats.filter((format) => format.kind === "video").length} video options
            </span>
            <span className="rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground">
              MP3 audio
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Choose a format
          </p>
          <p className="text-[10.5px] font-medium text-muted-foreground">
            {selectedFormat?.note || "Best available"}
          </p>
        </div>
        <FormatOptions formats={info.formats} value={selected} onChange={onSelect} />
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-[var(--glass-border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-3.5 shrink-0 text-emerald-400" />
          Download only content you own or are authorized to save.
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          {onReset ? (
            <button
              type="button"
              onClick={onReset}
              disabled={starting}
              className="btn-ghost inline-flex h-11 w-full items-center justify-center rounded-xl px-4 text-[13px] font-medium sm:w-auto"
            >
              Change link
            </button>
          ) : null}
          <button
            type="button"
            onClick={onDownload}
            disabled={starting || !selectedFormat}
            className="btn-primary inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-[13.5px] font-semibold sm:h-11 sm:w-auto"
          >
            {starting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ArrowDownToLine className="size-4" />
            )}
            {starting ? "Preparing..." : `Download ${selectedFormat?.label || ""}`}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

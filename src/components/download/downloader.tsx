"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  CircleAlert,
  ClipboardPaste,
  Film,
  Instagram,
  Link2,
  Loader2,
  ShieldCheck,
  Sparkles,
  X,
  Youtube,
} from "lucide-react";
import { toast } from "sonner";
import { PlatformTabs } from "@/components/download/platform-tabs";
import { MediaPreview } from "@/components/download/media-preview";
import { JobProgress } from "@/components/download/job-progress";
import { useHistory } from "@/components/providers/history-provider";
import { useJobStream } from "@/hooks/use-job-stream";
import {
  ApiRequestError,
  cancelDownload,
  fetchMediaInfo,
  startDownload,
} from "@/lib/client/download-client";
import type { MediaInfo, Platform } from "@/lib/vidora/types";
import { detectPlatform, validateMediaUrl } from "@/lib/vidora/url";
import { cn } from "@/lib/utils";

type Stage = "idle" | "loading" | "preview" | "job";

function LoadingPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3 }}
      className="mt-4 rounded-[22px] border border-[var(--glass-border)] bg-[var(--glass)] p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="shimmer aspect-video w-full shrink-0 rounded-2xl bg-white/[0.05] sm:w-[236px]" />
        <div className="flex-1 space-y-3">
          <div className="shimmer h-3 w-32 rounded-full bg-white/[0.06]" />
          <div className="shimmer h-5 w-4/5 rounded-lg bg-white/[0.07]" />
          <div className="shimmer h-3 w-2/3 rounded-full bg-white/[0.05]" />
          <div className="flex gap-2 pt-2">
            <div className="shimmer h-6 w-24 rounded-full bg-white/[0.05]" />
            <div className="shimmer h-6 w-20 rounded-full bg-white/[0.05]" />
          </div>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((index) => (
          <div key={index} className="shimmer h-[52px] rounded-xl bg-white/[0.04]" />
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-[11.5px] text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin" />
        Fetching media information...
      </p>
    </motion.div>
  );
}

export function Downloader() {
  const router = useRouter();
  const { addHistory } = useHistory();

  const [platform, setPlatform] = useState<Platform>("youtube");
  const [url, setUrl] = useState("");
  const [stage, setStage] = useState<Stage>("idle");
  const [info, setInfo] = useState<MediaInfo | null>(null);
  const [selected, setSelected] = useState("best");
  const [jobId, setJobId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const recordedRef = useRef<Set<string>>(new Set());
  const failedRef = useRef<Set<string>>(new Set());

  const { job } = useJobStream(jobId);
  const jobActive =
    Boolean(job) && ["queued", "downloading", "processing"].includes(job!.status);
  const locked = stage === "loading" || jobActive;

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 430px)");
    const sync = () => setIsNarrow(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const onSelectPlatform = (event: Event) => {
      const detail = (event as CustomEvent<{ platform?: Platform; focus?: boolean }>).detail;
      if (detail?.platform && !locked) {
        setPlatform(detail.platform);
        setError(null);
      }
      if (detail?.focus !== false) {
        setTimeout(() => {
          inputRef.current?.focus();
        }, 350);
      }
    };
    window.addEventListener("vidora:select-platform", onSelectPlatform);
    return () => window.removeEventListener("vidora:select-platform", onSelectPlatform);
  }, [locked]);

  const handlePlatformChange = useCallback(
    (next: Platform) => {
      setPlatform(next);
      setError(null);
      if (stage === "idle") {
        inputRef.current?.focus();
      }
    },
    [stage],
  );

  const updateUrl = useCallback((next: string) => {
    setUrl(next);
    setError(null);
    const detected = detectPlatform(next);
    if (detected) setPlatform(detected);
    setInfo(null);
    setJobId(null);
    setStage("idle");
  }, []);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        toast.error("Your clipboard is empty.");
        return;
      }
      updateUrl(text.trim());
      inputRef.current?.focus();
      toast.success("Link pasted");
    } catch {
      toast.error("Clipboard access is blocked. Paste the link manually.");
      inputRef.current?.focus();
    }
  }, [updateUrl]);

  const handleSubmit = useCallback(
    async (event?: React.FormEvent) => {
      event?.preventDefault();
      if (stage === "loading" || starting) return;

      const validation = validateMediaUrl(url);
      if (!validation.ok || !validation.url || !validation.platform) {
        const message = validation.error || "Enter a valid link.";
        setError(message);
        toast.error(message);
        inputRef.current?.focus();
        return;
      }

      setPlatform(validation.platform);
      setError(null);
      setInfo(null);
      setJobId(null);
      setStage("loading");

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const data = await fetchMediaInfo(validation.url, controller.signal);
        setInfo(data);
        setSelected(data.formats[0]?.id ?? "best");
        setStage("preview");
      } catch (caught) {
        if (controller.signal.aborted) return;
        const message =
          caught instanceof ApiRequestError
            ? caught.message
            : "Something went wrong while reading this media.";
        setError(message);
        setStage("idle");
        toast.error(message);
      }
    },
    [starting, stage, url],
  );

  const handleDownload = useCallback(async () => {
    if (!info || !selected || starting) return;
    setStarting(true);
    setError(null);
    try {
      const result = await startDownload({
        url: info.url,
        formatId: selected,
        title: info.title,
        thumbnail: info.thumbnail,
        duration: info.duration,
        platform: info.platform,
      });
      setJobId(result.jobId);
      setStage("job");
    } catch (caught) {
      const message =
        caught instanceof ApiRequestError
          ? caught.message
          : "Couldn't start the download. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setStarting(false);
    }
  }, [info, selected, starting]);

  const handleCancel = useCallback(async () => {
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
  }, [job]);

  const handleNewDownload = useCallback(() => {
    abortRef.current?.abort();
    setStage("idle");
    setInfo(null);
    setSelected("best");
    setJobId(null);
    setUrl("");
    setError(null);
    setStarting(false);
    setCancelling(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);

  const handleBack = useCallback(() => {
    setJobId(null);
    setStage(info ? "preview" : "idle");
    setError(null);
  }, [info]);

  useEffect(() => {
    if (!job || job.status !== "completed" || !info) return;
    if (recordedRef.current.has(job.id)) return;
    recordedRef.current.add(job.id);

    const format = info.formats.find((option) => option.id === selected);
    addHistory({
      id: job.id,
      jobId: job.id,
      title: job.meta.title,
      thumbnail: job.meta.thumbnail,
      platform: job.meta.platform,
      formatId: selected,
      quality: format?.label ?? job.meta.quality,
      ext: job.meta.ext,
      kind: job.meta.kind,
      duration: job.meta.duration,
      url: info.url,
      filesize: job.filesize,
      createdAt: Date.now(),
    });

    toast.success("Download ready", {
      description: job.meta.title,
      action: {
        label: "History",
        onClick: () => router.push("/history"),
      },
    });
  }, [addHistory, info, job, router, selected]);

  useEffect(() => {
    if (!job || job.status !== "failed") return;
    if (failedRef.current.has(job.id)) return;
    failedRef.current.add(job.id);
    toast.error("Download failed", {
      description: job.error || "Please try again.",
    });
  }, [job]);

  const selectedFormat = info?.formats.find((format) => format.id === selected);

  return (
    <div className="relative mx-auto w-full max-w-3xl">
      <div
        aria-hidden="true"
        className="absolute -inset-x-10 -top-16 -z-10 h-56 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.28),transparent_70%)] blur-2xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.15, ease: [0.2, 0.8, 0.2, 1] }}
        className="glass rounded-[28px] p-2.5 sm:p-3"
      >
        <div className="rounded-[22px] border border-[var(--glass-border)] bg-black/[0.06] p-3.5 sm:p-5 dark:bg-black/20">
          <PlatformTabs value={platform} onChange={handlePlatformChange} disabled={locked} />

          <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <div
              className={cn(
                "focus-glow flex h-[52px] flex-1 items-center gap-2 rounded-2xl border border-[var(--glass-border)] bg-[var(--glass)] px-3 sm:px-3.5",
                locked && "opacity-80",
              )}
            >
              <Link2 className="size-[17px] shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                value={url}
                onChange={(event) => updateUrl(event.target.value)}
                disabled={locked}
                type="url"
                inputMode="url"
                spellCheck={false}
                autoComplete="off"
                placeholder={
                  isNarrow
                    ? "Paste video or reel URL..."
                    : "Paste your video or reel URL here..."
                }
                aria-label="Video or reel URL"
                className="h-full min-w-0 flex-1 bg-transparent text-[14px] text-foreground outline-none placeholder:text-muted-foreground/80 disabled:cursor-not-allowed"
              />
              <AnimatePresence initial={false}>
                {url ? (
                  <motion.button
                    key="clear"
                    type="button"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={() => {
                      updateUrl("");
                      inputRef.current?.focus();
                    }}
                    disabled={locked}
                    aria-label="Clear link"
                    className="grid size-8 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground active:scale-95 disabled:opacity-40"
                  >
                    <X className="size-3.5" />
                  </motion.button>
                ) : null}
              </AnimatePresence>
              <button
                type="button"
                onClick={handlePaste}
                disabled={locked}
                aria-label="Paste link from clipboard"
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--glass-border)] bg-[var(--glass)] px-2.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:text-foreground active:scale-95 disabled:opacity-40"
              >
                <ClipboardPaste className="size-3.5" />
                <span className="hidden min-[380px]:inline">Paste</span>
              </button>
            </div>

            <button
              type="submit"
              disabled={locked || starting}
              className="btn-primary inline-flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-2xl px-6 text-[14px] font-semibold"
            >
              {stage === "loading" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {stage === "loading" ? "Fetching..." : "Download"}
            </button>
          </form>

          <AnimatePresence initial={false}>
            {error ? (
              <motion.div
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: "auto", marginTop: 10 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2.5 text-[12px] leading-relaxed text-rose-200">
                  <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
                  <span>{error}</span>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10.5px] text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Youtube className="size-3" /> YouTube videos & Shorts
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Instagram className="size-3" /> Instagram reels & posts
            </span>
            <span className="ml-auto hidden items-center gap-1.5 sm:inline-flex">
              <Film className="size-3" /> MP4 · MP3 · up to 4K
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {stage === "loading" ? <LoadingPreview key="loading" /> : null}
            {stage === "preview" && info ? (
              <MediaPreview
                key="preview"
                info={info}
                selected={selected}
                onSelect={setSelected}
                onDownload={handleDownload}
                onReset={handleNewDownload}
                starting={starting}
              />
            ) : null}
            {stage === "job" && job ? (
              <JobProgress
                key="job"
                job={job}
                onCancel={handleCancel}
                onRetry={handleDownload}
                onReset={job.status === "completed" ? handleNewDownload : handleBack}
                cancelling={cancelling}
              />
            ) : null}
            {stage === "job" && !job ? <LoadingPreview key="preparing" /> : null}
          </AnimatePresence>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-3 py-3 text-[10.5px] font-medium text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-emerald-400" />
            No account needed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1 rounded-full bg-violet-400" />
            Files auto-deleted
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-1 rounded-full bg-blue-400" />
            {selectedFormat ? `Selected: ${selectedFormat.label}` : "Private by design"}
          </span>
        </div>
      </motion.div>
    </div>
  );
}

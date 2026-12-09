import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Cpu,
  Download,
  Gauge,
  HardDrive,
  Layers,
  Lock,
  Music2,
  ShieldCheck,
  Sparkles,
  Timer,
  Zap,
} from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Original quality downloads, live progress, MP3 extraction, session history and a privacy-first backend built on yt-dlp and FFmpeg.",
};

const FEATURES = [
  {
    icon: Sparkles,
    title: "Quality that matches the source",
    description:
      "VIDORA reads the real formats the platform exposes and lets you pick from 144p to 4K, or simply take the best available.",
  },
  {
    icon: Gauge,
    title: "Genuine live progress",
    description:
      "Progress is parsed from the download engine in real time: bytes transferred, speed, ETA and processing status.",
  },
  {
    icon: Music2,
    title: "One-tap MP3 extraction",
    description:
      "Select audio and FFmpeg converts the best audio stream to a clean MP3 — ideal for talks, music and podcasts.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    description:
      "No accounts, no permanent media library, no profiling. Downloads are temporary and expire automatically.",
  },
  {
    icon: HardDrive,
    title: "Session history",
    description:
      "Completed downloads appear in a tidy history with format, size and date — and can be re-downloaded while available.",
  },
  {
    icon: Timer,
    title: "Auto-cleanup",
    description:
      "Temporary files are removed after a short window, and cancelled or failed jobs clean up after themselves.",
  },
  {
    icon: Lock,
    title: "Safe by construction",
    description:
      "Strict URL validation, domain allowlists and argument-based process execution. User input never reaches a shell.",
  },
  {
    icon: Layers,
    title: "A focused interface",
    description:
      "Glass surfaces, soft gradients and considered motion. No ads, popups or dark patterns between you and the file.",
  },
  {
    icon: Zap,
    title: "Fast, honest workflow",
    description:
      "Preview before you commit, choose a format, then watch the real download. Nothing is faked or hardcoded.",
  },
];

const SAFEGUARDS = [
  "Only YouTube and Instagram hosts are accepted, with per-path validation.",
  "URLs are normalized and passed as separate process arguments — never a shell string.",
  "Media is processed with yt-dlp and FFmpeg in isolated temporary directories.",
  "Request and concurrency limits protect the service from abuse.",
  "DRM, private, age-restricted and live content is never bypassed.",
  "Finished files and job metadata expire automatically.",
];

const STACK = [
  { name: "Next.js", detail: "App Router" },
  { name: "TypeScript", detail: "End to end" },
  { name: "Tailwind CSS", detail: "Design system" },
  { name: "Framer Motion", detail: "Microinteractions" },
  { name: "yt-dlp", detail: "Media engine" },
  { name: "FFmpeg", detail: "Merge & convert" },
];

export default function FeaturesPage() {
  return (
    <div className="flex-1 pb-4">
      <PageHero
        eyebrow="Features"
        title={
          <>
            A small tool, considered to the <span className="text-gradient">last pixel.</span>
          </>
        }
        description="Everything here exists for one reason: to make saving the media you're allowed to keep feel effortless and safe."
      />

      <section className="mx-auto mt-12 w-full max-w-6xl px-4 sm:mt-16 sm:px-6">
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={(index % 3) * 0.05}>
                <div className="glass glass-hover h-full rounded-[22px] p-5 sm:p-6">
                  <span className="grid size-10 place-items-center rounded-xl border border-[var(--glass-border)] bg-gradient-to-br from-violet-500/15 to-blue-500/10 text-violet-300">
                    <Icon className="size-[18px]" />
                  </span>
                  <h2 className="mt-4 text-[14.5px] font-semibold tracking-[-0.01em] text-foreground">
                    {feature.title}
                  </h2>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="mx-auto mt-20 w-full max-w-6xl px-4 sm:mt-28 sm:px-6">
        <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <div className="glass h-full rounded-[26px] p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl border border-[var(--glass-border)] bg-[var(--glass)] text-blue-300">
                  <Cpu className="size-[18px]" />
                </span>
                <div>
                  <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-foreground">
                    A serious engine, quietly contained
                  </h2>
                  <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                    yt-dlp + FFmpeg
                  </p>
                </div>
              </div>

              <ul className="mt-6 space-y-3">
                {SAFEGUARDS.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
                    <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-300">
                      <Check className="size-2.5" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="glass h-full rounded-[26px] p-6 sm:p-8">
              <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-foreground">
                Under the hood
              </h2>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                A modern, typed stack chosen for clarity rather than novelty.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-2">
                {STACK.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass)] px-3 py-2.5"
                  >
                    <p className="text-[12.5px] font-semibold text-foreground">{item.name}</p>
                    <p className="text-[10.5px] text-muted-foreground">{item.detail}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-xl border border-[var(--glass-border)] bg-black/15 p-4 dark:bg-black/25">
                <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <Download className="size-3" />
                  Download pipeline
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground">
                  {["validate", "extract", "select", "fetch", "merge", "cleanup"].map(
                    (step, index) => (
                      <span key={step} className="flex items-center gap-1.5">
                        <span className="rounded-md border border-[var(--glass-border)] bg-[var(--glass)] px-2 py-1">
                          {step}
                        </span>
                        {index < 5 ? <ArrowRight className="size-2.5 opacity-50" /> : null}
                      </span>
                    ),
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto mt-20 w-full max-w-6xl px-4 sm:mt-28 sm:px-6">
        <Reveal>
          <div className="glass relative overflow-hidden rounded-[26px] p-6 sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 size-56 rounded-full bg-[radial-gradient(circle,rgba(96,165,250,0.22),transparent_65%)] blur-2xl"
            />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-xl">
                <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  <ShieldCheck className="size-3.5 text-emerald-400" />
                  Responsible use
                </div>
                <h2 className="mt-3 text-[20px] font-semibold tracking-[-0.025em] text-foreground">
                  Built for content you have the right to keep.
                </h2>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
                  VIDORA doesn't bypass DRM, authentication or platform access controls.
                  Always respect copyright, creators and each platform's terms of service.
                </p>
              </div>
              <Link
                href="/privacy"
                className="btn-ghost inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-[12.5px] font-medium"
              >
                Read privacy policy
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto mt-16 flex w-full max-w-6xl justify-center px-4 sm:px-6">
        <Link
          href="/#downloader"
          className="btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-[13.5px] font-semibold"
        >
          <Sparkles className="size-4" />
          Try it now
        </Link>
      </section>
    </div>
  );
}

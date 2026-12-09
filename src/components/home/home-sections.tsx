"use client";

import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  History,
  Instagram,
  Layers,
  Music2,
  ShieldCheck,
  Sparkles,
  Youtube,
  Zap,
} from "lucide-react";
import type { Platform } from "@/lib/vidora/types";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

function jumpToDownloader(platform?: Platform) {
  const target = document.getElementById("downloader");
  target?.scrollIntoView({ behavior: "smooth", block: "start" });
  window.dispatchEvent(
    new CustomEvent("vidora:select-platform", {
      detail: { platform, focus: true },
    }),
  );
}

const PLATFORMS = [
  {
    id: "youtube" as Platform,
    name: "YouTube",
    icon: Youtube,
    tint: "from-rose-500/25 to-orange-400/10",
    iconColor: "text-rose-300",
    description:
      "Full videos and Shorts, from 144p all the way to 4K. Preview first, then keep the exact quality you need.",
    chips: ["Videos", "Shorts", "4K", "MP3"],
    sample: "youtube.com/watch?v=…",
  },
  {
    id: "instagram" as Platform,
    name: "Instagram",
    icon: Instagram,
    tint: "from-fuchsia-500/25 to-violet-400/10",
    iconColor: "text-fuchsia-300",
    description:
      "Public reels, posts and videos. Clean previews and a one-tap download when the source allows it.",
    chips: ["Reels", "Posts", "Videos", "MP3"],
    sample: "instagram.com/reel/…",
  },
];

const FEATURES = [
  {
    icon: Sparkles,
    title: "Original quality",
    description:
      "Keep video up to the best resolution the source offers, with clean audio extracted when you need it.",
  },
  {
    icon: Zap,
    title: "Real, live progress",
    description:
      "Actual bytes, speed and time remaining streamed from the download engine — never a fake progress bar.",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    description:
      "No accounts, no tracking pixels, no permanent library. Downloads live in temporary storage and expire.",
  },
  {
    icon: Cpu,
    title: "Built on yt-dlp",
    description:
      "A battle-tested media engine paired with FFmpeg handles extraction, merging and MP3 conversion.",
  },
  {
    icon: Music2,
    title: "MP3 when you need it",
    description:
      "Choose an audio-only format and VIDORA converts the best available audio stream to MP3 in one step.",
  },
  {
    icon: History,
    title: "Session history",
    description:
      "Every completed download stays within your session, with re-download available while the file is fresh.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Paste a link",
    description:
      "Drop a YouTube video, Short, or Instagram reel into the panel. VIDORA detects the platform for you.",
  },
  {
    step: "02",
    title: "Preview & choose",
    description:
      "Review the thumbnail, title, duration and every available format before committing.",
  },
  {
    step: "03",
    title: "Download",
    description:
      "Watch genuine progress as the media is fetched and processed, then save the finished file.",
  },
];

const FAQS = [
  {
    question: "Is VIDORA free to use?",
    answer:
      "Yes. VIDORA is free for content you own or are authorized to download. There are no accounts, paywalls or hidden steps.",
  },
  {
    question: "Which links are supported?",
    answer:
      "YouTube videos, Shorts and youtu.be links, plus public Instagram reels, posts and videos. Playlists, channels and live streams are not supported.",
  },
  {
    question: "Do you keep my downloads?",
    answer:
      "No permanent copies are kept. Finished files sit in temporary storage for a short window so you can save them, then they are deleted automatically.",
  },
  {
    question: "Why can't I download a specific video?",
    answer:
      "Private, age-restricted, DRM-protected, region-locked or live content cannot be accessed. VIDORA never bypasses platform access controls.",
  },
  {
    question: "Can I choose the resolution?",
    answer:
      "Yes. VIDORA lists the resolutions the source actually provides, plus a best-quality option and MP3 audio extraction.",
  },
  {
    question: "Is downloading videos legal?",
    answer:
      "It depends on the content and your local rules. Only download media you own or have explicit permission to save, and respect each platform's terms.",
  },
];

export function PlatformSection() {
  return (
    <section className="mx-auto mt-24 w-full max-w-6xl px-4 sm:mt-32 sm:px-6">
      <Reveal>
        <SectionHeading
          eyebrow="Two platforms, one flow"
          title={
            <>
              Made for the links you
              <br className="hidden sm:block" /> actually use.
            </>
          }
          description="YouTube and Instagram, handled with the same calm, glassy interface. No extra tabs, no download managers, no noise."
        />
      </Reveal>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        {PLATFORMS.map((platform, index) => {
          const Icon = platform.icon;
          return (
            <Reveal key={platform.name} delay={index * 0.08}>
              <div className="glass glass-hover group relative overflow-hidden rounded-[26px] p-6 sm:p-8">
                <div
                  className={`pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-gradient-to-br ${platform.tint} blur-2xl transition-opacity duration-500 group-hover:opacity-90`}
                />
                <div className="relative flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl border border-[var(--glass-border)] bg-[var(--glass)]">
                    <Icon className={`size-5 ${platform.iconColor}`} />
                  </span>
                  <div>
                    <h3 className="text-[17px] font-semibold tracking-[-0.02em] text-foreground">
                      {platform.name}
                    </h3>
                    <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                      Supported
                    </p>
                  </div>
                </div>

                <p className="relative mt-5 text-[13.5px] leading-relaxed text-muted-foreground">
                  {platform.description}
                </p>

                <div className="relative mt-5 flex flex-wrap gap-1.5">
                  {platform.chips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => jumpToDownloader(platform.id)}
                  className="relative mt-6 flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--glass-border)] bg-black/15 px-3.5 py-2.5 text-left transition-colors hover:border-[var(--glass-border-strong)] hover:bg-black/25 active:scale-[0.99] dark:bg-black/25"
                >
                  <code className="truncate font-mono text-[11px] text-muted-foreground">
                    {platform.sample}
                  </code>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-foreground/80">
                    Use {platform.name}
                    <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                  </span>
                </button>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function FeatureSection() {
  return (
    <section className="mx-auto mt-24 w-full max-w-6xl px-4 sm:mt-32 sm:px-6">
      <Reveal>
        <SectionHeading
          eyebrow="Everything you need"
          title="Premium on the surface. Solid underneath."
          description="A focused toolset built around one job — saving media cleanly, quickly and privately."
        />
      </Reveal>

      <div className="mt-10 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <Reveal key={feature.title} delay={(index % 3) * 0.06}>
              <div className="glass glass-hover h-full rounded-[22px] p-5 sm:p-6">
                <span className="grid size-10 place-items-center rounded-xl border border-[var(--glass-border)] bg-gradient-to-br from-violet-500/15 to-blue-500/10 text-violet-300">
                  <Icon className="size-[18px]" />
                </span>
                <h3 className="mt-4 text-[14.5px] font-semibold tracking-[-0.01em] text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal delay={0.1}>
        <div className="mt-6 flex justify-center">
          <Link
            href="/features"
            className="group inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-4 py-2 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Explore all features
            <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </Reveal>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section className="mx-auto mt-24 w-full max-w-6xl px-4 sm:mt-32 sm:px-6">
      <Reveal>
        <SectionHeading
          eyebrow="Three quiet steps"
          title="From link to library in seconds."
          description="No wizard, no upsell. Just the essential path, polished until it disappears."
        />
      </Reveal>

      <div className="relative mt-10 grid gap-4 md:grid-cols-3">
        <div
          aria-hidden="true"
          className="absolute left-[16%] right-[16%] top-[46px] hidden h-px bg-gradient-to-r from-transparent via-violet-400/25 to-transparent md:block"
        />
        {STEPS.map((step, index) => (
          <Reveal key={step.step} delay={index * 0.08}>
            <div className="glass relative h-full rounded-[22px] p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-9 place-items-center rounded-full border border-violet-400/25 bg-violet-500/10 font-mono text-[11px] font-semibold text-violet-200">
                  {step.step}
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-[var(--glass-border)] to-transparent" />
              </div>
              <h3 className="mt-5 text-[15px] font-semibold text-foreground">{step.title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section className="mx-auto mt-24 w-full max-w-3xl px-4 sm:mt-32 sm:px-6">
      <Reveal>
        <SectionHeading
          eyebrow="Questions"
          title="A few things worth knowing."
          description="Short answers to the questions people ask before their first download."
        />
      </Reveal>

      <Reveal delay={0.08}>
        <div className="glass mt-8 rounded-[24px] px-5 py-2 sm:px-7">
          <Accordion type="single" collapsible className="w-full">
            {FAQS.map((faq) => (
              <AccordionItem key={faq.question} value={faq.question} className="border-[var(--glass-border)]">
                <AccordionTrigger className="py-4 text-left text-[13.5px] font-medium text-foreground hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="pb-4 text-[12.5px] leading-relaxed text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Reveal>
    </section>
  );
}

export function CtaSection() {
  return (
    <section className="mx-auto mt-24 w-full max-w-6xl px-4 sm:mt-32 sm:px-6">
      <Reveal>
        <div className="glass relative overflow-hidden rounded-[30px] px-6 py-12 text-center sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.35),transparent_65%)] blur-2xl"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <Layers className="size-3" />
              Ready when you are
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl text-[28px] font-semibold leading-[1.12] tracking-[-0.035em] text-foreground sm:text-[40px]">
              Save something <span className="text-gradient">worth keeping.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-md text-[13.5px] leading-relaxed text-muted-foreground">
              Paste a link and see the difference a considered interface makes.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => jumpToDownloader()}
                className="btn-primary inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-6 text-[13.5px] font-semibold sm:w-auto"
              >
                <Sparkles className="size-4" />
                Start a download
              </button>
              <Link
                href="/features"
                className="btn-ghost inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-[13px] font-medium sm:w-auto"
              >
                See features
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

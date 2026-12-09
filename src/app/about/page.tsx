import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Heart,
  Leaf,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "About",
  description:
    "VIDORA is a small, considered media utility built around clarity, privacy and respect for creators.",
};

const PRINCIPLES = [
  {
    icon: Sparkles,
    title: "Considered, not crowded",
    description:
      "Every element earns its place. No ads, no upsells, no dashboard complexity — just the path from link to file.",
  },
  {
    icon: Lock,
    title: "Private by default",
    description:
      "No accounts and no permanent library. Files are temporary, history stays in your browser, and cleanup is automatic.",
  },
  {
    icon: Heart,
    title: "Respect for creators",
    description:
      "VIDORA is for media you own or are authorized to save. It never bypasses DRM, logins or access controls.",
  },
];

const NOTS = [
  "Not a streaming service or a media library.",
  "Not a way around DRM, paywalls or private content.",
  "Not a data business — your downloads aren't a product.",
];

export default function AboutPage() {
  return (
    <div className="flex-1 pb-4">
      <PageHero
        eyebrow="About VIDORA"
        title={
          <>
            Your media. <span className="text-gradient">Your way.</span>
          </>
        }
        description="A quiet, premium utility for saving the videos and reels you have the right to keep — designed to feel like a native app, not a website full of ads."
      />

      <section className="mx-auto mt-12 w-full max-w-6xl px-4 sm:mt-16 sm:px-6">
        <div className="grid gap-4 lg:grid-cols-[1.25fr_0.75fr]">
          <Reveal>
            <div className="glass h-full rounded-[26px] p-6 sm:p-8">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                The idea
              </p>
              <h2 className="mt-3 text-[22px] font-semibold leading-snug tracking-[-0.03em] text-foreground sm:text-[26px]">
                Most downloaders feel like the wrong side of the internet.
              </h2>
              <div className="mt-4 space-y-3.5 text-[13px] leading-relaxed text-muted-foreground">
                <p>
                  Pop-ups, fake buttons, endless redirects. Saving a single video
                  shouldn't feel like a risk. VIDORA was built as the opposite: a
                  focused, glassy interface that does one job and does it honestly.
                </p>
                <p>
                  Underneath the surface is a real pipeline — URL validation, yt-dlp
                  extraction, format selection, FFmpeg processing and genuine progress
                  streamed to your browser. No hardcoded percentages, no pretend
                  downloads.
                </p>
                <p>
                  The design borrows from macOS and modern product tools: soft ambient
                  light, translucent surfaces, restrained motion. The result should feel
                  expensive without being loud.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5">
                {["Minimal", "Glassy", "Private", "Honest", "Fast"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-2.5 py-1 text-[10.5px] font-medium text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="glass flex h-full flex-col justify-between rounded-[26px] p-6 sm:p-8">
              <div>
                <span className="grid size-11 place-items-center rounded-2xl border border-[var(--glass-border)] bg-gradient-to-br from-violet-500/20 to-blue-500/10 text-violet-200">
                  <Cpu className="size-5" />
                </span>
                <h3 className="mt-4 text-[15px] font-semibold text-foreground">
                  Small on purpose
                </h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                  One clear flow, two supported platforms, real processing. The
                  constraint is the feature.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2">
                {[
                  { value: "2", label: "Platforms" },
                  { value: "4K", label: "Max quality" },
                  { value: "0", label: "Accounts" },
                  { value: "30m", label: "File TTL" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass)] px-3 py-2.5"
                  >
                    <p className="text-[18px] font-semibold tracking-tight text-foreground">
                      {stat.value}
                    </p>
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-6xl px-4 sm:mt-20 sm:px-6">
        <div className="grid gap-3.5 md:grid-cols-3">
          {PRINCIPLES.map((principle, index) => {
            const Icon = principle.icon;
            return (
              <Reveal key={principle.title} delay={index * 0.06}>
                <div className="glass glass-hover h-full rounded-[22px] p-6">
                  <span className="grid size-10 place-items-center rounded-xl border border-[var(--glass-border)] bg-gradient-to-br from-violet-500/15 to-blue-500/10 text-violet-300">
                    <Icon className="size-[18px]" />
                  </span>
                  <h3 className="mt-4 text-[14.5px] font-semibold text-foreground">
                    {principle.title}
                  </h3>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
                    {principle.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-6xl px-4 sm:mt-20 sm:px-6">
        <Reveal>
          <div className="glass rounded-[26px] p-6 sm:p-8">
            <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              <Leaf className="size-3.5 text-emerald-400" />
              Clarity
            </div>
            <h2 className="mt-3 text-[20px] font-semibold tracking-[-0.025em] text-foreground">
              What VIDORA is not
            </h2>
            <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
              {NOTS.map((item) => (
                <div
                  key={item}
                  className="rounded-xl border border-[var(--glass-border)] bg-[var(--glass)] px-4 py-3 text-[12px] leading-relaxed text-muted-foreground"
                >
                  {item}
                </div>
              ))}
            </div>
            <p className="mt-5 max-w-2xl text-[12px] leading-relaxed text-muted-foreground">
              VIDORA is a demonstration of a complete, working media utility. Use it
              only for content you own or have permission to download, and always
              respect the terms of the platforms you use.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto mt-16 flex w-full max-w-6xl flex-col items-center gap-4 px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link
            href="/#downloader"
            className="btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-[13.5px] font-semibold"
          >
            <Sparkles className="size-4" />
            Start a download
          </Link>
          <Link
            href="/privacy"
            className="btn-ghost inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-[13px] font-medium"
          >
            <ShieldCheck className="size-3.5" />
            Privacy policy
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Cookie,
  Database,
  FileWarning,
  Lock,
  ScrollText,
  ShieldCheck,
  Trash2,
  UserX,
} from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How VIDORA handles links, temporary files, session history and the small amount of data needed to operate safely.",
};

const SECTIONS = [
  {
    icon: UserX,
    title: "1. No accounts, no profile",
    paragraphs: [
      "VIDORA does not require an account and does not build a user profile. There is no sign-up, no login and no permanent media library tied to you.",
      "We don't sell data, and we don't run advertising or behavioural profiling on this site.",
    ],
  },
  {
    icon: Database,
    title: "2. What is processed",
    paragraphs: [
      "When you submit a link, the URL is validated and sent to the media engine (yt-dlp) to retrieve public metadata such as title, thumbnail, duration and available formats.",
      "That metadata is returned to your browser to render the preview. It is held in server memory only while the download job is active.",
    ],
  },
  {
    icon: Trash2,
    title: "3. Temporary files",
    paragraphs: [
      "Downloaded media is written to an isolated temporary directory on the server. Completed files are automatically deleted after a short window (currently around 30 minutes).",
      "Cancelled and failed jobs are cleaned up sooner. You can also remove files immediately by cancelling the download.",
    ],
  },
  {
    icon: Clock3,
    title: "4. Session history",
    paragraphs: [
      "Your download history is stored in your browser's session storage — not on our servers. It disappears when the browser session ends, and you can clear it at any time from the History page.",
    ],
  },
  {
    icon: ScrollText,
    title: "5. Logs & infrastructure",
    paragraphs: [
      "Like most hosted services, the infrastructure that runs VIDORA may keep standard technical logs such as IP address, user agent and request timestamps for security, debugging and abuse prevention.",
      "In-memory rate-limit counters are used to keep the service available and are not retained long-term.",
    ],
  },
  {
    icon: Cookie,
    title: "6. Cookies & local storage",
    paragraphs: [
      "VIDORA does not use advertising or tracking cookies. The site stores your theme preference in local storage so the interface remembers dark or light mode.",
      "Session history is kept in session storage as described above. Neither is shared with third parties.",
    ],
  },
  {
    icon: FileWarning,
    title: "7. Third-party platforms",
    paragraphs: [
      "Media is retrieved from YouTube and Instagram at your request. Those platforms' own terms and privacy policies apply to the content and to any requests made to them.",
      "VIDORA does not bypass DRM, authentication, private content or access controls, and it does not support live streams or playlists.",
    ],
  },
  {
    icon: Lock,
    title: "8. Security",
    paragraphs: [
      "Links are validated against a strict allowlist of supported hosts and paths. The media engine is invoked with argument-based process execution — user input is never passed to a shell.",
      "Temporary directories are isolated per job, files are served with safe headers, and access to finished files is scoped to the job identifier.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "9. Your choices",
    paragraphs: [
      "You can clear your session history at any time, cancel an active download to remove its temporary files, or simply close the tab to end your session.",
      "Because there is no account, there is no stored profile to delete.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="flex-1 pb-4">
      <PageHero
        eyebrow="Privacy Policy"
        title={
          <>
            Privacy, in <span className="text-gradient">plain language.</span>
          </>
        }
        description="VIDORA is designed to need as little of your data as possible. This page explains exactly what happens when you paste a link."
      />

      <section className="mx-auto mt-10 w-full max-w-4xl px-4 sm:mt-14 sm:px-6">
        <Reveal>
          <div className="glass rounded-[24px] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-500/15 text-emerald-300">
                <ShieldCheck className="size-4" />
              </span>
              <div>
                <p className="text-[12.5px] font-semibold text-foreground">The short version</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
                  No account. No permanent library. Files are temporary and delete
                  themselves. History lives only in your browser session.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <p className="mt-4 text-center text-[10.5px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Last updated · December 9, 2026
        </p>

        <div className="mt-6 space-y-3">
          {SECTIONS.map((section, index) => {
            const Icon = section.icon;
            return (
              <Reveal key={section.title} delay={Math.min(index * 0.03, 0.2)}>
                <div className="glass rounded-[22px] p-5 sm:p-6">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-lg border border-[var(--glass-border)] bg-[var(--glass)] text-violet-300">
                      <Icon className="size-3.5" />
                    </span>
                    <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-foreground">
                      {section.title}
                    </h2>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {section.paragraphs.map((paragraph) => (
                      <p
                        key={paragraph}
                        className="text-[12.5px] leading-relaxed text-muted-foreground"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal>
          <div className="glass mt-6 rounded-[22px] p-5 sm:p-6">
            <h2 className="text-[14px] font-semibold text-foreground">10. Changes</h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">
              If this policy changes, the updated date above will change too. Continued
              use of VIDORA after an update means you accept the revised policy. For
              questions, reach out through the project's repository.
            </p>
          </div>
        </Reveal>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <Link
            href="/#downloader"
            className="btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-[13px] font-semibold"
          >
            <ShieldCheck className="size-4" />
            Back to downloads
          </Link>
          <Link
            href="/about"
            className="btn-ghost inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-[12.5px] font-medium"
          >
            About VIDORA
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}

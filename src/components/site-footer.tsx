import Link from "next/link";
import { Github, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { href: "/", label: "Downloader" },
      { href: "/features", label: "Features" },
      { href: "/history", label: "History" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/privacy", label: "Privacy Policy" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative mx-auto w-full max-w-6xl px-4 pb-8 pt-16 sm:px-6">
      <div className="glass overflow-hidden rounded-[28px] p-7 sm:p-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Your Media. Your Way. A calm, private place to save the videos and reels
              you have the rights to keep.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-3 py-1.5 text-[11px] font-medium text-muted-foreground">
              <ShieldCheck className="size-3.5 text-emerald-400" />
              Private by design
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {column.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Resources
            </p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href="https://github.com/yt-dlp/yt-dlp"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Github className="size-3.5" />
                  yt-dlp
                </a>
              </li>
              <li>
                <a
                  href="https://ffmpeg.org"
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  FFmpeg
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="divider-glow my-8" />

        <div className="flex flex-col gap-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} VIDORA. Crafted for creators and their audiences.</p>
          <p className="max-w-xl leading-relaxed">
            Download only content you own or are authorized to save. VIDORA does not
            bypass DRM, private content or platform access controls.
          </p>
        </div>
      </div>
    </footer>
  );
}

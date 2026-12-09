import Link from "next/link";
import { ArrowLeft, Film, Home } from "lucide-react";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6">
      <div className="glass relative w-full max-w-lg overflow-hidden rounded-[28px] p-8 text-center sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 h-56 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.3),transparent_65%)] blur-2xl"
        />
        <div className="relative mx-auto grid size-16 place-items-center rounded-2xl border border-[var(--glass-border)] bg-[var(--glass)]">
          <Film className="size-6 text-violet-200" />
        </div>
        <p className="relative mt-5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          404
        </p>
        <h1 className="relative mt-2 text-[24px] font-semibold tracking-[-0.03em] text-foreground">
          This page went off-script.
        </h1>
        <p className="relative mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-muted-foreground">
          The link you followed doesn't lead anywhere. Head back and paste a video or
          reel to download instead.
        </p>
        <div className="relative mt-7 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            href="/"
            className="btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-[13px] font-semibold"
          >
            <Home className="size-4" />
            Back home
          </Link>
          <Link
            href="/features"
            className="btn-ghost inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-[12.5px] font-medium"
          >
            <ArrowLeft className="size-3.5" />
            Explore features
          </Link>
        </div>
        <div className="relative mt-8 flex justify-center opacity-70">
          <Logo />
        </div>
      </div>
    </div>
  );
}

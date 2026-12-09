"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Downloader } from "@/components/download/downloader";

export function Hero() {
  return (
    <section id="downloader" className="relative mx-auto w-full max-w-6xl scroll-mt-24 overflow-x-clip px-4 sm:px-6">
      <div className="pt-8 text-center sm:pt-14">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
          className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-3.5 py-1.5 text-[11px] font-medium tracking-[0.02em] text-muted-foreground backdrop-blur-xl"
        >
          <Sparkles className="size-3.5 text-violet-300" />
          Your Media. Your Way.
          <span className="mx-1 h-3 w-px bg-white/15" />
          <span className="text-foreground/80">Premium media utility</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.05, ease: [0.2, 0.8, 0.2, 1] }}
          className="mx-auto mt-6 max-w-4xl text-[40px] font-semibold leading-[1.02] tracking-[-0.05em] text-foreground sm:text-[60px] lg:text-[72px]"
        >
          Download Your
          <br className="hidden sm:block" />{" "}
          <span className="text-gradient">Favorite Media.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.14, ease: [0.2, 0.8, 0.2, 1] }}
          className="mx-auto mt-5 max-w-xl text-[14.5px] leading-relaxed text-muted-foreground sm:text-[16.5px]"
        >
          One simple place to save your favorite videos and reels — beautifully,
          privately, and in the quality you expect.
        </motion.p>
      </div>

      <div className="mt-8 sm:mt-10">
        <Downloader />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.5 }}
        className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[10.5px] font-medium uppercase tracking-[0.16em] text-muted-foreground/80"
      >
        <span>YouTube</span>
        <span className="size-1 rounded-full bg-violet-400/70" />
        <span>Instagram</span>
        <span className="size-1 rounded-full bg-blue-400/70" />
        <span>MP4 & MP3</span>
        <span className="size-1 rounded-full bg-violet-400/70" />
        <span>Up to 4K</span>
      </motion.div>
    </section>
  );
}

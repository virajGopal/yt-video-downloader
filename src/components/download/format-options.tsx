"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import type { FormatOption } from "@/lib/vidora/types";
import { formatBytes } from "@/lib/format-utils";
import { cn } from "@/lib/utils";

export function FormatOptions({
  formats,
  value,
  onChange,
}: {
  formats: FormatOption[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Download format"
      className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3"
    >
      {formats.map((format) => {
        const active = value === format.id;
        return (
          <button
            key={format.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(format.id)}
            className={cn(
              "group relative flex items-center justify-between gap-2 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-all duration-300",
              active
                ? "border-violet-400/50 bg-violet-500/12 shadow-[0_0_30px_-14px_rgba(139,92,246,0.9)]"
                : "border-[var(--glass-border)] bg-[var(--glass)] hover:border-[var(--glass-border-strong)] hover:bg-[var(--glass-strong)]",
            )}
          >
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-medium text-foreground">
                {format.label}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                <span>{format.ext}</span>
                {format.filesize ? (
                  <>
                    <span className="size-0.5 rounded-full bg-current opacity-60" />
                    <span className="normal-case tracking-normal">{formatBytes(format.filesize)}</span>
                  </>
                ) : null}
              </span>
            </span>
            <span
              className={cn(
                "grid size-5 shrink-0 place-items-center rounded-full border transition-all duration-300",
                active
                  ? "border-transparent bg-gradient-to-br from-violet-500 to-blue-500 text-white"
                  : "border-[var(--glass-border-strong)] text-transparent",
              )}
            >
              <AnimatePresence initial={false}>
                {active ? (
                  <motion.span
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Check className="size-3" strokeWidth={3} />
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </span>
          </button>
        );
      })}
    </div>
  );
}

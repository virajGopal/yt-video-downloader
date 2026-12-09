"use client";

import { motion } from "framer-motion";
import { Instagram, Youtube } from "lucide-react";
import type { Platform } from "@/lib/vidora/types";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "youtube" as Platform, label: "YouTube", icon: Youtube, tint: "text-rose-300" },
  { value: "instagram" as Platform, label: "Instagram", icon: Instagram, tint: "text-pink-300" },
];

export function PlatformTabs({
  value,
  onChange,
  disabled,
}: {
  value: Platform;
  onChange: (platform: Platform) => void;
  disabled?: boolean;
}) {
  return (
    <div
      role="tablist"
      aria-label="Choose a platform"
      className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[var(--glass-border)] bg-black/10 p-1.5 dark:bg-black/20"
    >
      {OPTIONS.map((option) => {
        const active = value === option.value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            disabled={disabled}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative flex items-center justify-center gap-2 overflow-hidden rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-60",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active ? (
              <motion.span
                layoutId="vidora-platform-active"
                className="absolute inset-0 rounded-xl border border-[var(--glass-border-strong)] bg-[var(--glass-strong)] shadow-[0_0_34px_-10px_rgba(139,92,246,0.65)]"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            ) : null}
            <span className="relative flex items-center gap-2">
              <Icon className={cn("size-4", active ? option.tint : "")} />
              {option.label}
            </span>
            <motion.span
              className="absolute right-2.5 top-2.5 size-1.5 rounded-full bg-gradient-to-r from-violet-400 to-blue-400"
              initial={false}
              animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.4 }}
              transition={{ duration: 0.25 }}
            />
          </button>
        );
      })}
    </div>
  );
}

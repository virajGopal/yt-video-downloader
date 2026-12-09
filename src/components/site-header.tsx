"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Github, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/history", label: "History" },
  { href: "/about", label: "About" },
];

function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme !== "light";

  return (
    <button
      type="button"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "grid size-10 place-items-center rounded-full border border-[var(--glass-border)] bg-[var(--glass)] text-muted-foreground transition-all duration-300 hover:border-[var(--glass-border-strong)] hover:text-foreground active:scale-95 sm:size-9",
        className,
      )}
    >
      {mounted ? (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={{ opacity: 0, rotate: -35, scale: 0.7 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 35, scale: 0.7 }}
            transition={{ duration: 0.22 }}
            className="grid place-items-center"
          >
            {isDark ? <Moon className="size-[17px]" /> : <Sun className="size-[17px]" />}
          </motion.span>
        </AnimatePresence>
      ) : (
        <span className="size-[17px]" />
      )}
    </button>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <AnimatePresence>
        {open ? (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 -z-10 bg-black/40 backdrop-blur-[2px] md:hidden"
          />
        ) : null}
      </AnimatePresence>
      <div
        className={cn(
          "mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border px-3 pl-4 transition-all duration-500 sm:h-[60px] sm:pl-5",
          scrolled
            ? "border-[var(--glass-border-strong)] bg-[var(--glass-strong)] shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)]"
            : "border-[var(--glass-border)] bg-[var(--glass)]",
          "backdrop-blur-2xl backdrop-saturate-150",
        )}
      >
        <Link href="/" aria-label="VIDORA home" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV_LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-300",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-full border border-[var(--glass-border)] bg-[var(--glass-strong)]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : null}
                <span className="relative">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <a
            href="https://github.com/yt-dlp/yt-dlp"
            target="_blank"
            rel="noreferrer noopener"
            aria-label="GitHub"
            className="hidden size-9 place-items-center rounded-full border border-[var(--glass-border)] bg-[var(--glass)] text-muted-foreground transition-all duration-300 hover:border-[var(--glass-border-strong)] hover:text-foreground sm:grid"
          >
            <Github className="size-[17px]" />
          </a>
          <ThemeToggle />
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="grid size-10 place-items-center rounded-full border border-[var(--glass-border)] bg-[var(--glass)] text-foreground transition-colors active:scale-95 md:hidden"
          >
            {open ? <X className="size-[18px]" /> : <Menu className="size-[18px]" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.nav
            initial={{ opacity: 0, y: -8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            aria-label="Mobile"
            className="glass-strong mx-auto mt-2 flex max-w-6xl flex-col rounded-3xl p-2 md:hidden"
          >
            {NAV_LINKS.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                    active
                      ? "bg-[var(--glass-strong)] text-foreground"
                      : "text-muted-foreground hover:bg-[var(--glass)] hover:text-foreground",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <a
              href="https://github.com/yt-dlp/yt-dlp"
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-[var(--glass)] hover:text-foreground"
            >
              <Github className="size-4" />
              GitHub
            </a>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

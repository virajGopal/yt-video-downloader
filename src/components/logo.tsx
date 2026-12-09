import { cn } from "@/lib/utils";

export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-[13px] bg-gradient-to-br from-violet-500 via-indigo-500 to-blue-500 shadow-[0_8px_24px_-8px_rgba(99,102,241,0.8)]">
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45),transparent_55%)]" />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="relative size-[18px] translate-x-[0.5px] drop-shadow-sm"
        >
          <path
            d="M8.5 5.8v12.4c0 .8.9 1.3 1.6.9l9.6-6.2c.6-.4.6-1.4 0-1.8L10.1 4.9c-.7-.4-1.6.1-1.6.9Z"
            fill="white"
          />
          <path
            d="M5.2 6.6v10.8"
            stroke="white"
            strokeOpacity="0.65"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
        <span className="absolute inset-0 rounded-[13px] ring-1 ring-inset ring-white/25" />
      </span>
      {showWordmark ? (
        <span className="text-[16px] font-semibold tracking-[0.24em] text-foreground">
          VIDORA
        </span>
      ) : null}
    </span>
  );
}

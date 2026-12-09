import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  align = "center",
}: {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  align?: "center" | "left";
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 sm:pt-14">
      <div
        className={cn(
          "max-w-3xl",
          align === "center" ? "mx-auto text-center" : "text-left",
        )}
      >
        <p className="inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          <span className="size-1 rounded-full bg-gradient-to-r from-violet-400 to-blue-400" />
          {eyebrow}
        </p>
        <h1 className="mt-5 text-[34px] font-semibold leading-[1.06] tracking-[-0.045em] text-foreground sm:text-[52px]">
          {title}
        </h1>
        {description ? (
          <p
            className={cn(
              "mt-4 text-[14px] leading-relaxed text-muted-foreground sm:text-[15.5px]",
              align === "center" ? "mx-auto max-w-xl" : "max-w-2xl",
            )}
          >
            {description}
          </p>
        ) : null}
        {children}
      </div>
    </section>
  );
}

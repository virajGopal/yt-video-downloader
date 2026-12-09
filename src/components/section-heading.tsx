import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {eyebrow ? (
        <p className="inline-flex items-center gap-2 rounded-full border border-[var(--glass-border)] bg-[var(--glass)] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          <span className="size-1 rounded-full bg-gradient-to-r from-violet-400 to-blue-400" />
          {eyebrow}
        </p>
      ) : null}
      <h2 className="mt-4 text-[28px] font-semibold leading-[1.12] tracking-[-0.035em] text-foreground sm:text-[36px]">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 text-[14px] leading-relaxed text-muted-foreground sm:text-[15px]">
          {description}
        </p>
      ) : null}
    </div>
  );
}

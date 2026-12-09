export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-background" />

      <div
        className="absolute left-1/2 top-[-22rem] h-[52rem] w-[52rem] -translate-x-1/2 rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle at center, var(--ambient-1), transparent 62%)",
          animation: "float 20s ease-in-out infinite",
        }}
      />
      <div
        className="absolute -left-40 top-[18rem] h-[34rem] w-[34rem] rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle at center, var(--ambient-2), transparent 65%)",
          animation: "float-slow 26s ease-in-out infinite",
        }}
      />
      <div
        className="absolute -right-32 top-[8rem] h-[30rem] w-[30rem] rounded-full blur-[110px]"
        style={{
          background:
            "radial-gradient(circle at center, var(--ambient-3), transparent 68%)",
          animation: "float 24s ease-in-out infinite",
        }}
      />

      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage:
            "radial-gradient(ellipse 80% 60% at 50% 0%, black 20%, transparent 75%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 60% at 50% 0%, black 20%, transparent 75%)",
        }}
      />

      <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}

/**
 * Marks media that still has to be supplied. Fills its parent, so it sits
 * wherever the real image or video will go.
 */
export default function Placeholder({ label }: { label: string }) {
  return (
    <div className="flex h-full min-h-[20vh] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/20 bg-white/[0.02] p-8 text-center">
      <span className="text-[10px] uppercase tracking-[0.2em] text-[var(--color-accent)]/70">
        Falta
      </span>
      <span className="max-w-[32ch] text-[clamp(0.9rem,1.3vw,1.4rem)] leading-snug text-white/50">
        {label}
      </span>
    </div>
  );
}

/** The same marker for a line of copy that is still to be written. */
export function MissingText({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-baseline gap-[0.6em]">
      <span className="text-[0.6em] uppercase tracking-[0.2em] text-[var(--color-accent)]/70">
        Falta
      </span>
      <span className="text-white/40">{children}</span>
    </span>
  );
}

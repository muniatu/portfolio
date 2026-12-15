/**
 * Text with a rainbow sliding through its letters, one pass about every 3 s.
 * Still with reduced motion. The styles are `.rainbow-text` in
 * `src/styles/globals.css`, kept out of the markup so screen readers don't
 * read CSS as part of a heading.
 *
 * Any text-shadow (such as GIF_HALO) is dropped on it: with transparent
 * letters the shadow would show through and wash the colours out.
 */
export default function RainbowText({ children }: { children: React.ReactNode }) {
  return <span className="rainbow-text">{children}</span>;
}

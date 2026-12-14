/**
 * The GIF look shared by light slides: Get Inspired Fest's light grey
 * surface, white labels and black type. The typeface (Inter) comes from
 * the talk layout as --font-talk.
 */
export const GIF_BG = "#e9e9e9";
export const GIF_INK = "#0d0d0d";

/**
 * Root of a light slide. Written out in full (not built from the constants
 * above) so Tailwind can find the class names.
 */
export const GIF_SLIDE =
  "relative h-full w-full bg-[#e9e9e9] font-[family-name:var(--font-talk)] text-[#0d0d0d]";

/**
 * A soft halo in the slide's grey around solid black type, so it stays
 * readable where it crosses ASCII characters. Use as an inline style.
 */
export const GIF_HALO = {
  textShadow:
    "0 0 0.12em #e9e9e9, 0 0 0.25em #e9e9e9, 0 0 0.5em #e9e9e9, 0 0 0.9em rgba(233,233,233,0.9)",
};

/** Size and type of a label, without colours. */
export const GIF_PILL_SHAPE =
  "rounded-md px-[0.8em] py-[0.45em] text-[clamp(0.65rem,0.78vw,0.9rem)] font-medium uppercase leading-none tracking-[0.02em] shadow-[0_1px_2px_rgba(0,0,0,0.06)]";

/** White label, as on the GIF site's top bar. */
export const GIF_PILL = `${GIF_PILL_SHAPE} bg-white text-black`;

/**
 * Lighter ASCII ink for chrome numbers that sit behind a title, so the
 * black text on top stays easy to read.
 */
export const GIF_ASCII_SOFT: [number, number, number] = [0.6, 0.6, 0.6];

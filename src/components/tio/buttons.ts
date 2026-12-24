/** The TV's two buttons, sized to be read from the sofa. */
const FOCUS =
  "focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white";

export const BUTTON = `rounded-lg bg-[#ffc53d] px-[2.4vw] py-[1.4vh] text-[min(2.4vw,4.4vh)] text-[#231108] transition-transform hover:scale-[1.03] active:scale-95 ${FOCUS}`;

export const QUIET_BUTTON = `rounded-lg border-2 border-current px-[1.4vw] py-[0.8vh] text-[min(1.5vw,2.8vh)] opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100 ${FOCUS}`;

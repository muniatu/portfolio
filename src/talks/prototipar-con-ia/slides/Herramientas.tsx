import { GIF_SLIDE } from "@/components/talk/gif-style";

/** A tool, with an optional small line under it (e.g. the models a harness offers). */
type Item = string | { name: string; detail: string };
type Column = { title: string; items: Item[] };

/**
 * To add a tool, add it to its column: the columns grow downwards.
 * Harness models are named by family, not version: versions change monthly.
 */
const COLUMNS: Column[] = [
  {
    title: "Prototipar",
    items: [
      "Figma + MCP",
      "Stitch",
      "Paper",
      "Pencil",
      "Figma Make",
      "Claude (Artifacts)",
      "v0",
      "Lovable",
      "Base44",
    ],
  },
  {
    title: "Kits de UI",
    items: ["shadcn/ui", "Radix UI", "Base UI", "Magic UI", "Aceternity UI"],
  },
  {
    title: "Entornos de agentes",
    items: [
      { name: "Claude Code", detail: "Claude" },
      { name: "Cursor", detail: "Claude, GPT, Gemini, Grok y Composer" },
      { name: "Codex", detail: "GPT" },
      { name: "Antigravity", detail: "Gemini y Claude" },
    ],
  },
  {
    title: "Skills",
    items: [
      "Superpowers",
      "frontend-design",
      "Impeccable",
      "emil-design-eng",
      "ui-ux-pro-max",
      "skill-creator",
      "web-design-guidelines",
      "design-to-code",
      "humanizer",
      "dataviz",
    ],
  },
  {
    title: "Bases de datos",
    items: ["Supabase", "Neon", "Firebase", "Convex", "Upstash"],
  },
  {
    title: "Publicar",
    items: ["Vercel", "Netlify", "Cloudflare Pages", "GitHub Pages", "Fly.io"],
  },
];

/** The tools mentioned in the talk, in six columns. */
export default function Herramientas() {
  return (
    <div className={GIF_SLIDE}>
      {/* Centred as a block, sitting a little above the middle: more room below than above. */}
      <div className="flex h-full flex-col justify-center gap-[5vh] px-[6vw] pb-[14vh] pt-[calc(2.5vh+var(--garaje-logo-h)+3vh)]">
        <h1 className="text-[clamp(2rem,4vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">
          Herramientas clave
        </h1>

        <div className="grid gap-x-[2vw] gap-y-[4vh] md:grid-cols-6">
          {COLUMNS.map((column) => (
            <section key={column.title} className="border-t border-black/15 pt-[2.5vh]">
              <h2 className="text-[clamp(0.75rem,1vw,1.3rem)] font-medium uppercase tracking-[0.08em] text-black/45">
                {column.title}
              </h2>
              <ul className="mt-[2.5vh] space-y-[1vh]">
                {column.items.map((item) => {
                  const name = typeof item === "string" ? item : item.name;
                  return (
                    <li key={name}>
                      <span className="block text-[clamp(0.95rem,1.3vw,1.65rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
                        {name}
                      </span>
                      {typeof item !== "string" && (
                        <span className="mt-[0.3vh] block text-[clamp(0.75rem,0.95vw,1.2rem)] font-medium leading-[1.25] text-black/45">
                          {item.detail}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

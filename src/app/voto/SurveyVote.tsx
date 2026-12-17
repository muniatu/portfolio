"use client";

import { useEffect, useState } from "react";
import { surveyVotedKeyFor, type ProtoSession } from "@/lib/proto/session";
import { SURVEY_LEVELS, parseLevel, type SurveyLevel } from "@/lib/proto/survey";

type State =
  | { kind: "loading" }
  | { kind: "open" }
  | { kind: "sending"; level: SurveyLevel }
  | { kind: "voted"; level: SurveyLevel }
  | { kind: "error" };

/** Five emoji buttons; one tap per phone, remembered in localStorage. */
export default function SurveyVote({ session }: { session: ProtoSession }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  const key = surveyVotedKeyFor(session);

  // A phone that already voted sees its vote, not the buttons.
  useEffect(() => {
    let previous: SurveyLevel | null = null;
    try {
      previous = parseLevel(Number(window.localStorage.getItem(key)));
    } catch {
      /* storage disabled: let them vote */
    }
    setState(previous ? { kind: "voted", level: previous } : { kind: "open" });
  }, [key]);

  async function vote(level: SurveyLevel) {
    setState({ kind: "sending", level });
    try {
      const res = await fetch("/api/talk-survey", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ level, session }),
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
      try {
        window.localStorage.setItem(key, String(level));
      } catch {
        /* storage disabled: the vote still counted */
      }
      setState({ kind: "voted", level });
    } catch {
      setState({ kind: "error" });
    }
  }

  const chosen = state.kind === "voted" ? SURVEY_LEVELS[state.level - 1] : null;

  return (
    <div className="mx-auto flex min-h-[100svh] max-w-md flex-col justify-center px-6 py-12">
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-black/45">
        Prototipar con IA · Encuesta
      </p>

      {chosen ? (
        <div className="mt-6">
          <p className="text-[5rem] leading-none">{chosen.emoji}</p>
          <h1 className="mt-6 text-4xl font-extrabold leading-[0.95] tracking-[-0.05em]">
            ¡Gracias por tu voto!
          </h1>
          <p className="mt-4 text-lg font-medium text-black/60">
            Mira la pantalla: los resultados se actualizan en directo.
          </p>
        </div>
      ) : (
        <>
          <h1 className="mt-4 text-4xl font-extrabold leading-[0.95] tracking-[-0.05em]">
            ¿Qué te ha parecido la charla?
          </h1>

          <div className="mt-10 grid grid-cols-5 gap-2">
            {SURVEY_LEVELS.map(({ level, emoji, label }) => {
              const sending = state.kind === "sending" && state.level === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => vote(level)}
                  disabled={state.kind === "loading" || state.kind === "sending"}
                  aria-label={`${label} (${level} de 5)`}
                  className={`flex aspect-square items-center justify-center rounded-2xl bg-white text-[2.4rem] shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-transform active:scale-90 disabled:opacity-60 ${
                    sending ? "scale-95 ring-2 ring-black" : ""
                  }`}
                >
                  {emoji}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex justify-between text-xs font-medium text-black/45">
            <span>Nada</span>
            <span>Mucho</span>
          </div>

          {state.kind === "error" && (
            <p role="alert" className="mt-6 text-base font-medium text-[#c0352b]">
              No se ha podido enviar. Vuelve a intentarlo.
            </p>
          )}
        </>
      )}
    </div>
  );
}

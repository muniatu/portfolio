"use client";

import { useCallback, useEffect, useState } from "react";
import type { CurrentGame } from "@/lib/tio/game";
import {
  HIDDEN, MENU, ORDER, answerFor, normalize, type TabernaAction, type TabernaState,
} from "@/lib/tio/taberna";
import PhoneFrame, { PhoneMessage } from "./PhoneFrame";
import { useTio } from "./use-tio";

type Action = Omit<Extract<TabernaAction, { type: "join" }>, "game"> | Omit<Extract<TabernaAction, { type: "solve" }>, "game">;

function shuffle(text: string) {
  const letters = [...text];
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters;
}

/** Spell the dish with loose letters. Some of them are not in the word. */
function Tiles({ word, clue, decoys, onSolved }: {
  word: string;
  clue: string;
  decoys: string;
  onSolved: () => void;
}) {
  const [letters] = useState(() => shuffle(word + decoys));
  const [chosen, setChosen] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);
  const length = [...word].length;

  useEffect(() => {
    if (!wrong) return;
    const timer = setTimeout(() => {
      setChosen([]);
      setWrong(false);
    }, 900);
    return () => clearTimeout(timer);
  }, [wrong]);

  function pick(index: number) {
    if (wrong || chosen.includes(index) || chosen.length === length) return;
    const now = [...chosen, index];
    setChosen(now);
    if (now.length < length) return;
    if (now.map((i) => letters[i]).join("") === word) onSolved();
    else {
      navigator.vibrate?.([60, 40, 60]);
      setWrong(true);
    }
  }

  return (
    <div className="flex flex-1 flex-col justify-between gap-4 px-4 py-6">
      <p className="text-center text-2xl leading-snug">{clue}</p>
      <div className="flex justify-center gap-1" aria-live="polite" aria-label={chosen.map((i) => letters[i]).join("")}>
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            className={`flex h-12 min-w-0 max-w-11 flex-1 items-center justify-center border-b-4 text-3xl ${wrong ? "border-[#ff6b5e] text-[#ff8d82]" : "border-[#fff3dc]"}`}
          >
            {chosen[i] === undefined ? "" : letters[chosen[i]]}
          </span>
        ))}
      </div>
      <p className="h-6 text-center text-lg">{wrong ? "No és això!" : ""}</p>
      <div className="grid grid-cols-4 gap-2">
        {letters.map((letter, i) => (
          <button
            key={i}
            type="button"
            onClick={() => pick(i)}
            disabled={chosen.includes(i)}
            className="h-16 touch-manipulation rounded-lg bg-[#f6dfb0] text-3xl text-[#231108] transition-transform active:scale-95 disabled:opacity-20"
          >
            {letter}
          </button>
        ))}
        <button
          type="button"
          onClick={() => !wrong && setChosen(chosen.slice(0, -1))}
          className="h-16 touch-manipulation rounded-lg border-2 border-[#f6dfb0] text-xl active:scale-95"
        >
          Esborra
        </button>
      </div>
    </div>
  );
}

/** Find the word hidden in the menu on the TV. */
function Hunt({ onSolved }: { onSolved: () => void }) {
  const [text, setText] = useState("");
  const [wrong, setWrong] = useState(false);

  return (
    <form
      className="flex flex-1 flex-col gap-5 px-6 pt-8 text-center"
      onSubmit={(event) => {
        event.preventDefault();
        if (normalize(text) === HIDDEN) onSolved();
        else if (text.trim()) setWrong(true);
      }}
    >
      <label htmlFor="hidden-word" className="text-3xl leading-tight">
        Trobeu la paraula amagada ordenant les lletres verticalment
      </label>
      <input
        id="hidden-word"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setWrong(false);
        }}
        maxLength={20}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="characters"
        spellCheck={false}
        enterKeyHint="send"
        className="w-full select-text rounded-lg bg-[#fff3dc] px-4 py-4 text-center text-3xl uppercase text-[#231108] outline-none focus-visible:ring-4 focus-visible:ring-[#ffc53d]"
      />
      <button type="submit" className="rounded-lg bg-[#ffc53d] py-4 text-2xl text-[#231108] active:scale-95">
        És aquesta!
      </button>
      <p role="status" className="h-8 text-xl">{wrong ? "No és aquesta. Mira bé la carta!" : ""}</p>
    </form>
  );
}

export default function TabernaPhone({
  player,
  onCurrent,
}: {
  player: number;
  onCurrent: (game: CurrentGame) => void;
}) {
  const next = useCallback(
    (state: TabernaState): Action | null =>
      state.joined[player - 1] ? null : { type: "join", round: state.round, player },
    [player],
  );
  const { state, offline, send } = useTio<TabernaState, Action>("taberna", 700, next);
  /** What was just solved here, so the phone does not wait for the server to say so. */
  const [sent, setSent] = useState("");

  useEffect(() => {
    if (state) onCurrent(state.current);
  }, [state, onCurrent]);

  if (!state) {
    return (
      <PhoneFrame player={player} points={null} offline={offline}>
        <PhoneMessage><p className="text-2xl">Connectant...</p></PhoneMessage>
      </PhoneFrame>
    );
  }

  const { phase, step, round } = state;
  const key = `${round}:${step}`;
  const solved = state.solved[player - 1];
  const points = state.points[player - 1];
  const open = (phase === "word" || phase === "hunt") && !solved && sent !== key;
  const solve = () => {
    setSent(key);
    navigator.vibrate?.(30);
    send({ type: "solve", round, player, step, answer: answerFor(step) });
  };

  return (
    <PhoneFrame player={player} points={phase === "lobby" || phase === "done" ? null : points} offline={offline}>
      {open && phase === "word" && <Tiles key={key} {...MENU[ORDER[step]]} onSolved={solve} />}
      {open && phase === "hunt" && <Hunt key={key} onSolved={solve} />}
      {!open && (
        <PhoneMessage>
          {phase === "lobby" && (
            <>
              <p className="text-4xl leading-tight">L&apos;àpat del Tió</p>
              <p className="text-2xl leading-snug">
                Endevina cada plat i escriu-lo amb les lletres. Com més ràpid, més punts. Compte: en sobren algunes!
              </p>
              <p className="text-lg opacity-75">Mira la tele, comencem de seguida.</p>
            </>
          )}
          {phase === "ready" && <p className="text-4xl">Preparats...</p>}
          {(phase === "word" || phase === "hunt") && (
            <>
              <p className="text-5xl text-[#ffc53d]">Molt bé!</p>
              <p className="text-2xl">Esperem els altres.</p>
            </>
          )}
          {phase === "reveal" && (
            <>
              <p className="text-2xl">{solved ? "L'has encertat!" : "Era"}</p>
              <p className="text-5xl text-[#ffc53d]">{MENU[ORDER[step]].word}</p>
            </>
          )}
          {phase === "done" && (
            <>
              <p className="text-2xl">La paraula és</p>
              <p className="text-6xl tracking-wide text-[#ffc53d]">{HIDDEN}</p>
              <p className="text-2xl">Has fet {points} punts</p>
            </>
          )}
        </PhoneMessage>
      )}
    </PhoneFrame>
  );
}

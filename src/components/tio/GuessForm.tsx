"use client";

import { useId, useState } from "react";
import { playSound } from "./phone-sounds";

/** Type an answer. Wrong ones cost nothing but time. */
export default function GuessForm({
  title,
  wrongText,
  isRight,
  onSolved,
}: {
  title: React.ReactNode;
  wrongText: string;
  isRight: (text: string) => boolean;
  onSolved: (text: string) => void;
}) {
  const id = useId();
  const [text, setText] = useState("");
  const [wrong, setWrong] = useState(false);

  return (
    <form
      className="flex flex-1 flex-col gap-5 px-6 pt-8 text-center"
      onSubmit={(event) => {
        event.preventDefault();
        if (isRight(text)) onSolved(text);
        else if (text.trim()) {
          setWrong(true);
          playSound("bad");
        }
      }}
    >
      <label htmlFor={id} className="text-3xl leading-tight">{title}</label>
      <input
        id={id}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setWrong(false);
        }}
        maxLength={40}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="characters"
        spellCheck={false}
        enterKeyHint="send"
        className="w-full select-text rounded-lg bg-[#fff3dc] px-4 py-4 text-center text-3xl uppercase text-[#231108] outline-none focus-visible:ring-4 focus-visible:ring-[#ffc53d]"
      />
      <button type="submit" className="rounded-lg bg-[#ffc53d] py-4 text-2xl text-[#231108] active:scale-95">
        Envia
      </button>
      <p role="status" className="h-8 text-xl">{wrong ? wrongText : ""}</p>
    </form>
  );
}

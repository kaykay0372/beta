import { useState } from "react";

import type { WordDraft } from "@/game/rules";

import { Field, PixelButton } from "./ui";

const empty: WordDraft = {
  word: "",
  pronunciation: "",
  partOfSpeech: "",
  meaning: "",
  etymology: "",
  example: "",
  moment: "",
};

/** One Beta Book entry: the word and everything you agreed about it. */
export function WordForm({
  initial,
  submitLabel,
  onSubmit,
}: {
  initial?: WordDraft | undefined;
  submitLabel: string;
  onSubmit: (draft: WordDraft) => void;
}) {
  const [d, setD] = useState<WordDraft>(
    initial
      ? {
          word: initial.word,
          pronunciation: initial.pronunciation,
          partOfSpeech: initial.partOfSpeech,
          meaning: initial.meaning,
          etymology: initial.etymology,
          example: initial.example,
          moment: initial.moment,
        }
      : empty,
  );
  const set = (key: keyof WordDraft) => (value: string) =>
    setD((prev) => ({ ...prev, [key]: value }));
  return (
    <div className="flex flex-col gap-3">
      <Field
        label="The moment it came from"
        value={d.moment}
        onChange={set("moment")}
        multiline
        placeholder="The moment that stayed with each of you"
      />
      <Field label="Your new word" value={d.word} onChange={set("word")} />
      <Field label="Pronunciation" value={d.pronunciation} onChange={set("pronunciation")} />
      <Field
        label="Part of speech"
        value={d.partOfSpeech}
        onChange={set("partOfSpeech")}
        placeholder="noun, verb, adjective"
      />
      <Field label="Meaning" value={d.meaning} onChange={set("meaning")} multiline />
      <Field
        label="Etymology"
        value={d.etymology}
        onChange={set("etymology")}
        multiline
        placeholder="Where its parts come from"
      />
      <Field label="Example sentence" value={d.example} onChange={set("example")} multiline />
      <PixelButton
        tone="primary"
        label={submitLabel}
        disabled={d.word.trim().length === 0 || d.meaning.trim().length === 0}
        onPress={() => onSubmit(d)}
      />
    </div>
  );
}

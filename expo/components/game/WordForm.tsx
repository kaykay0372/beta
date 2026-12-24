import { useState } from "react";
import { View } from "react-native";

import type { WordDraft } from "@/lib/game/rules";

import { Field, PixelButton } from "./ui";

const empty: WordDraft = { word: "", pronunciation: "", partOfSpeech: "", meaning: "", etymology: "", example: "", moment: "" };

/** One Beta Book entry: the word and everything you agreed about it. */
export function WordForm({ initial, submitLabel, onSubmit }: { initial?: WordDraft; submitLabel: string; onSubmit: (draft: WordDraft) => void }) {
  const [d, setD] = useState<WordDraft>(initial ?? empty);
  const set = (key: keyof WordDraft) => (value: string) => setD((prev) => ({ ...prev, [key]: value }));
  return (
    <View className="gap-item">
      <Field label="The moment it came from" value={d.moment} onChangeText={set("moment")} multiline placeholder="The moment that stayed with each of you" />
      <Field label="Your new word" value={d.word} onChangeText={set("word")} autoCapitalize="none" autoCorrect={false} />
      <Field label="Pronunciation" value={d.pronunciation} onChangeText={set("pronunciation")} autoCapitalize="none" autoCorrect={false} />
      <Field label="Part of speech" value={d.partOfSpeech} onChangeText={set("partOfSpeech")} autoCapitalize="none" placeholder="noun, verb, adjective" />
      <Field label="Meaning" value={d.meaning} onChangeText={set("meaning")} multiline />
      <Field label="Etymology" value={d.etymology} onChangeText={set("etymology")} multiline placeholder="Where its parts come from" />
      <Field label="Example sentence" value={d.example} onChangeText={set("example")} multiline />
      <PixelButton
        tone="primary"
        label={submitLabel}
        disabled={d.word.trim().length === 0 || d.meaning.trim().length === 0}
        onPress={() => onSubmit(d)}
      />
    </View>
  );
}

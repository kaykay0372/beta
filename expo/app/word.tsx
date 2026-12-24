import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { FormScreen } from "@/components/game/FormScreen";
import { GradeStepper, PixelButton, T } from "@/components/game/ui";
import { WordForm } from "@/components/game/WordForm";
import { useToast } from "@/components/ui/Toast";
import { band, newId } from "@/lib/game/rules";
import { updateGame, useGame } from "@/lib/game/store";

export default function WordScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const data = useGame();
  const router = useRouter();
  const toast = useToast();
  const word = id ? data.words.find((w) => w.id === id) : undefined;
  const [grade, setGrade] = useState(word?.grade ?? 0);

  return (
    <FormScreen title={word ? "Change this word" : "Add a word"} back="Beta Book">
      <View className="gap-stack">
        <T className="text-[13px] leading-[17px] text-muted-foreground">Route grade: {band(grade).method.toLowerCase()}</T>
        <GradeStepper value={grade} onChange={setGrade} />
      </View>
      <WordForm
        initial={word}
        submitLabel={word ? "Save" : "Log it in the Beta Book"}
        onSubmit={(draft) => {
          updateGame((d) =>
            word
              ? { ...d, words: d.words.map((w) => (w.id === word.id ? { ...w, ...draft, word: draft.word.trim(), grade } : w)) }
              : { ...d, words: [{ ...draft, word: draft.word.trim(), id: newId("w"), grade, date: new Date().toISOString() }, ...d.words] },
          );
          router.back();
        }}
      />
      {word ? (
        <PixelButton
          tone="quiet"
          label="Remove this word"
          onPress={() => {
            const before = data.words;
            updateGame((d) => ({ ...d, words: d.words.filter((w) => w.id !== word.id) }));
            router.back();
            toast.show({ message: "Word removed", action: { label: "Undo", onPress: () => updateGame((d) => ({ ...d, words: before })) } });
          }}
        />
      ) : null}
    </FormScreen>
  );
}

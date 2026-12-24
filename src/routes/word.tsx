import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { BackLink, GradeStepper, Page, PixelButton, text } from "@/components/game/ui";
import { WordForm } from "@/components/game/WordForm";
import { pageHead } from "@/game/head";
import { band, newId } from "@/game/rules";
import { updateGame, useGame } from "@/game/store";

export const Route = createFileRoute("/word")({
  validateSearch: (search: Record<string, unknown>): { id?: string } =>
    typeof search["id"] === "string" ? { id: search["id"] } : {},
  head: () =>
    pageHead(
      "Add a word | Beta",
      "Log a new word in the Beta Book, or change an entry you already made.",
    ),
  component: WordScreen,
});

function WordScreen() {
  const { id } = Route.useSearch();
  const data = useGame();
  const navigate = useNavigate();
  const word = id ? data.words.find((w) => w.id === id) : undefined;
  const [grade, setGrade] = useState(word?.grade ?? 0);
  const back = () => void navigate({ to: "/betabook" });

  return (
    <Page>
      <BackLink label="Beta Book" to="/betabook" />
      <h1 className={text.h2}>{word ? "Change this word" : "Add a word"}</h1>
      <div className="flex flex-col gap-2">
        <span className={text.small}>Route grade: {band(grade).method.toLowerCase()}</span>
        <GradeStepper value={grade} onChange={setGrade} />
      </div>
      <WordForm
        key={word?.id ?? "new"}
        initial={word}
        submitLabel={word ? "Save" : "Log it in the Beta Book"}
        onSubmit={(draft) => {
          updateGame((d) =>
            word
              ? {
                  ...d,
                  words: d.words.map((w) =>
                    w.id === word.id ? { ...w, ...draft, word: draft.word.trim(), grade } : w,
                  ),
                }
              : {
                  ...d,
                  words: [
                    {
                      ...draft,
                      word: draft.word.trim(),
                      id: newId("w"),
                      grade,
                      date: new Date().toISOString(),
                    },
                    ...d.words,
                  ],
                },
          );
          back();
        }}
      />
      {word ? (
        <PixelButton
          tone="quiet"
          label="Remove this word"
          onPress={() => {
            const before = data.words;
            updateGame((d) => ({ ...d, words: d.words.filter((w) => w.id !== word.id) }));
            back();
            toast("Word removed", {
              action: {
                label: "Undo",
                onClick: () => updateGame((d) => ({ ...d, words: before })),
              },
            });
          }}
        />
      ) : null}
    </Page>
  );
}

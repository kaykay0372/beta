import { createFileRoute, Link } from "@tanstack/react-router";

import book from "@/assets/book.png";
import { GradeTag, Page, PixelBox, PixelLink, text } from "@/components/game/ui";
import { pageHead } from "@/game/head";
import { useGame } from "@/game/store";
import { shortDate } from "@/game/walls";

export const Route = createFileRoute("/betabook")({
  head: () =>
    pageHead(
      "Beta Book | Beta",
      "The words the two of you have made, one for every session you finished.",
    ),
  component: BetaBook,
});

function BetaBook() {
  const data = useGame();
  return (
    <Page>
      <div className="flex items-center gap-3 pb-4">
        <div className="flex flex-1 flex-col gap-1">
          <h1 className={text.h1}>Beta Book</h1>
          <p className="text-muted-foreground">
            {data.words.length === 1 ? "1 word" : `${data.words.length} words`} only the two of you
            know.
          </p>
        </div>
        <img
          src={book}
          alt="A pink notebook with a carabiner"
          width={96}
          height={96}
          className="size-24 object-contain"
        />
      </div>

      {data.words.length === 0 ? (
        <p>Your first word is logged here when you finish a session and name the route.</p>
      ) : null}
      {data.words.map((w) => (
        <Link
          key={w.id}
          to="/word"
          search={{ id: w.id }}
          title="Open the entry to change it"
          className="block rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <PixelBox className="flex flex-col gap-2 p-4 hover:bg-muted">
            <div className="flex items-center justify-between gap-3">
              <h2 className={`${text.h2} min-w-0 flex-1 break-words`}>{w.word}</h2>
              <GradeTag grade={w.grade} />
            </div>
            {w.pronunciation || w.partOfSpeech ? (
              <p className="text-muted-foreground">
                {[w.pronunciation, w.partOfSpeech].filter(Boolean).join("  ")}
              </p>
            ) : null}
            <p className="whitespace-pre-line">{w.meaning}</p>
            {w.etymology ? (
              <p className={`${text.body} text-muted-foreground`}>From: {w.etymology}</p>
            ) : null}
            {w.example ? <p className={text.body}>"{w.example}"</p> : null}
            {w.moment ? (
              <p className={`${text.body} text-muted-foreground`}>The moment: {w.moment}</p>
            ) : null}
            <p className={text.small}>First ascent, {shortDate(w.date)}</p>
          </PixelBox>
        </Link>
      ))}
      <PixelLink label="Add a word by hand" to="/word" />
    </Page>
  );
}

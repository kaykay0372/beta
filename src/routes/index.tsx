import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import scene from "@/assets/scene.png";
import {
  Field,
  Page,
  PixelBox,
  PixelButton,
  PixelLink,
  text,
} from "@/components/game/ui";
import { pageHead } from "@/game/head";
import {
  elapsed,
  formatDuration,
  SENDS_TO_FINISH,
  sessionWords,
  startSession,
} from "@/game/rules";
import { updateGame, useGame } from "@/game/store";
import type { Seat, Session } from "@/game/types";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/utils";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Beta: a climbing conversation game for two",
      "Start a session, send routes for each other, and keep a log of when you played and the new words you made.",
    ),
  component: Climb,
});

function Climb() {
  const data = useGame();
  const navigate = useNavigate();
  const [first, setFirst] = useState<Seat>(0);
  const s = data.session;
  const name = (seat: Seat) => data.players[seat].trim() || `Player ${seat + 1}`;
  const setName = (seat: Seat) => (value: string) =>
    updateGame((d) => ({
      ...d,
      players: seat === 0 ? [value, d.players[1]] : [d.players[0], value],
    }));

  return (
    <Page wide>
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        {/* On a phone the gym runs edge to edge at the top, as in the phone app; wider screens frame it. */}
        <div className="relative -mx-5 -mt-5 overflow-hidden border-b-2 border-border sm:pixel-shadow sm:mx-0 sm:mt-0 sm:mr-1 sm:mb-1 sm:rounded-md sm:border-2">
          <img
            src={scene}
            width={1200}
            height={800}
            fetchPriority="high"
            alt="A pixel climbing gym: one friend on the wall, one spotting from the mat"
            className="block aspect-[1.35] w-full object-cover sm:aspect-auto sm:h-auto"
          />
          <h1
            className={cn(
              text.h1,
              "absolute bottom-3 left-5 rounded border-2 border-border bg-card px-3 sm:left-4",
            )}
          >
            Beta
          </h1>
        </div>

        <div className="flex flex-col gap-4">
          {s ? (
            <>
              <ActiveSession session={s} />
              <PixelLink
                to="/session"
                tone="primary"
                label={
                  s.phase === "climb"
                    ? "Back on the wall"
                    : s.phase === "word"
                      ? "Name your new word"
                      : "Set your new routes"
                }
              />
            </>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Player 1"
                  value={data.players[0]}
                  onChange={setName(0)}
                  placeholder="Name"
                />
                <Field
                  label="Player 2"
                  value={data.players[1]}
                  onChange={setName(1)}
                  placeholder="Name"
                />
              </div>
              <div className="flex flex-col gap-2">
                <span className={text.small}>
                  Who went climbing most recently? They climb first.
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {([0, 1] as const).map((seat) => (
                    <button
                      key={seat}
                      type="button"
                      aria-pressed={first === seat}
                      onClick={() => setFirst(seat)}
                      className={cn(
                        "min-h-11 cursor-pointer truncate rounded-md border-2 px-3",
                        first === seat
                          ? "border-border bg-card font-bold"
                          : "border-transparent bg-muted hover:border-border",
                      )}
                    >
                      {name(seat)}
                      <span className="sr-only"> climbs first</span>
                    </button>
                  ))}
                </div>
              </div>
              <PixelButton
                tone="primary"
                label="Start a session"
                detail="The clock starts when you do"
                onPress={() => {
                  updateGame((d) => startSession(d, first, Date.now()));
                  void navigate({ to: "/session" });
                }}
              />
            </>
          )}
        </div>
      </div>

      <h2 className={cn(text.h3, "pt-4")}>Session log</h2>
      {data.history.length === 0 ? (
        <p className="text-muted-foreground">
          Every session you finish is logged here, with when you played and your new word.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.history.map((log) => {
            const words = sessionWords(log);
            return (
              <li key={log.id}>
                <PixelBox className="flex flex-col gap-1 p-3">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                    <p className="truncate font-bold">{playedOn(log.date)}</p>
                    <p className={cn(text.small, "tabular-nums")}>
                      {formatDuration(log.durationMs)}
                    </p>
                  </div>
                  <p className={cn(text.body, "break-words")}>
                    {words.length === 0 ? (
                      <span className="text-muted-foreground">No new word</span>
                    ) : (
                      <>
                        <span className="text-muted-foreground">
                          {words.length === 1 ? "New word: " : "New words: "}
                        </span>
                        {words.join(", ")}
                      </>
                    )}
                  </p>
                </PixelBox>
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}

/** When a session was played, as the log shows it: the day and the time it ended. */
function playedOn(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function ActiveSession({ session: s }: { session: Session }) {
  const now = useNow();
  const left = Math.max(0, SENDS_TO_FINISH - s.sentIds.length);
  return (
    <PixelBox className="flex flex-col gap-1 p-4">
      <span className={text.small}>
        {s.runningSince === null ? "Session on a break" : "Session on the wall"}
      </span>
      <span className={cn(text.h1, "tabular-nums")}>{formatDuration(elapsed(s, now))}</span>
      <p>
        {s.sentIds.length} sent{s.highest !== null ? `, up to V${s.highest}` : ""}
        {s.phase === "climb" && left > 0 ? `. Send ${left} more to set a route.` : ""}
      </p>
    </PixelBox>
  );
}

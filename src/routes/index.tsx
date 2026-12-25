import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import scene from "@/assets/scene.png";
import {
  Field,
  GradeTag,
  Page,
  PixelBox,
  PixelButton,
  PixelLink,
  text,
} from "@/components/game/ui";
import { pageHead } from "@/game/head";
import { elapsed, formatDuration, SENDS_TO_FINISH, startSession } from "@/game/rules";
import { updateGame, useGame } from "@/game/store";
import type { Seat, Session } from "@/game/types";
import { shortDate } from "@/game/walls";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/utils";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Beta: a climbing conversation game for two",
      "Start a session, send problems for each other and name the route with a new word of your own.",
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

      <h2 className={cn(text.h3, "pt-4")}>Routes you have set</h2>
      {data.history.length === 0 ? (
        <p className="text-muted-foreground">
          Every session you finish becomes a route here, named with your new word.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.history.map((log) => (
            <li key={log.id}>
              <PixelBox className="flex items-center gap-3 p-3">
                <GradeTag grade={log.grade} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{log.word || "Unnamed route"}</p>
                  <p className={text.small}>
                    {shortDate(log.date)}, {log.sent} sent, {formatDuration(log.durationMs)}
                  </p>
                </div>
              </PixelBox>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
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

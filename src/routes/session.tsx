import { createFileRoute, Navigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { ProblemCard } from "@/components/game/ProblemCard";
import { RouteForm } from "@/components/game/RouteForm";
import {
  BackLink,
  GradeTag,
  Page,
  PixelBox,
  PixelButton,
  PixelLink,
  text,
} from "@/components/game/ui";
import { WordForm } from "@/components/game/WordForm";
import { pageHead } from "@/game/head";
import * as R from "@/game/rules";
import { getGame, updateGame, useGame } from "@/game/store";
import type { Data, Moves, Problem, Seat, Session, SessionLog, Wall } from "@/game/types";
import { fallbackWall } from "@/game/walls";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/session")({
  head: () =>
    pageHead(
      "Session on the wall | Beta",
      "The session in play: the spotter picks a route, the climber sends it or makes a move.",
    ),
  component: SessionScreen,
});

const playerName = (data: Data, seat: Seat) => data.players[seat].trim() || `Player ${seat + 1}`;

function SessionScreen() {
  const data = useGame();
  const [done, setDone] = useState<SessionLog | null>(null);
  const s = data.session;

  if (!s) return done ? <Ending log={done} /> : <Navigate to="/" replace />;

  const paused = s.runningSince === null;
  return (
    <Page>
      <div className="flex items-center justify-between">
        <BackLink label="Gym" to="/" />
        <Clock session={s} />
      </div>
      {paused ? (
        <div className="flex flex-col gap-4 pt-8">
          <h1 className={text.h2}>On a break</h1>
          <p className="text-muted-foreground">
            The clock is stopped. Everything is saved where you left it.
          </p>
          <PixelButton
            tone="primary"
            label="Back on the wall"
            onPress={() => updateGame((d) => R.resume(d, Date.now()))}
          />
        </div>
      ) : s.phase === "climb" ? (
        <Climb data={data} session={s} />
      ) : s.phase === "word" ? (
        <NameTheRoute session={s} />
      ) : (
        <Setting
          data={data}
          session={s}
          onDone={() => {
            const after = getGame();
            if (!after.session && after.history[0]) setDone(after.history[0]);
          }}
        />
      )}
      {!paused ? (
        <PixelButton
          tone="quiet"
          label="Take a break"
          detail="Stops the clock"
          onPress={() => updateGame((d) => R.pause(d, Date.now()))}
        />
      ) : null}
    </Page>
  );
}

function Clock({ session }: { session: Session }) {
  const now = useNow();
  return (
    <span
      role="timer"
      aria-label="Session time"
      className="rounded border-2 border-border bg-card px-2 text-[22px] leading-[28px] font-bold tabular-nums"
    >
      {R.formatDuration(R.elapsed(session, now))}
    </span>
  );
}

const moveNames = { dyno: "Dyno", match: "Match", top: "Top" } as const;

function Player({
  name,
  role,
  moves,
}: {
  name: string;
  role: "Climber" | "Spotter";
  moves: Moves;
}) {
  return (
    <PixelBox
      flat={role === "Spotter"}
      className={cn("flex min-w-0 flex-1 flex-col gap-1 p-3", role === "Spotter" && "bg-muted")}
    >
      <span className={text.small}>{role}</span>
      <span className="truncate font-bold">{name}</span>
      <div className="flex flex-wrap gap-1 pt-1">
        {(["dyno", "match", "top"] as const).map((m) => (
          <span
            key={m}
            aria-label={`${moveNames[m]}, ${moves[m] ? "ready" : "used"}`}
            className={cn(
              "rounded border-2 px-1 text-[13px] leading-[17px]",
              moves[m]
                ? "border-border bg-primary font-bold text-primary-foreground"
                : "border-transparent bg-background text-muted-foreground line-through",
            )}
          >
            {moveNames[m]}
          </span>
        ))}
      </div>
    </PixelBox>
  );
}

function Climb({ data, session: s }: { data: Data; session: Session }) {
  const climber = playerName(data, s.climber);
  const spotterSeat = R.other(s.climber);
  const spotter = playerName(data, spotterSeat);
  const find = (id: string) => data.problems.find((p) => p.id === id);
  const wallOf = (wallId: string) => data.walls.find((w) => w.id === wallId) ?? fallbackWall;
  const now = () => Date.now();
  const left = Math.max(0, R.SENDS_TO_FINISH - s.sentIds.length);

  // With no cards on the table, a route added to the Guidebook meanwhile is dealt as soon as it exists.
  const stuck = s.hand.length === 0 && !s.current;
  const routeCount = data.problems.length;
  useEffect(() => {
    if (stuck) updateGame((d) => R.redeal(d, Date.now()));
  }, [stuck, routeCount]);

  const finish = (
    <PixelButton
      label="Set a new route"
      detail={
        left > 0 ? `Send ${left} more to end the session` : "Ends the session with a new word"
      }
      disabled={!R.canFinish(s)}
      onPress={() => updateGame(R.beginFinish)}
    />
  );

  const players = (
    <div className="flex gap-3">
      <Player name={climber} role="Climber" moves={s.moves[s.climber]} />
      <Player name={spotter} role="Spotter" moves={s.moves[spotterSeat]} />
    </div>
  );

  const current = s.current ? find(s.current.problemId) : undefined;
  if (s.current && current) {
    const stage = s.current.stage;
    const dynoLeft = R.canDyno(s);
    const dynoDetail = !dynoLeft
      ? "Already used this session"
      : stage === "revealed" && s.freeDyno
        ? "Free on this one"
        : "Pass, once per session";
    const dyno = (
      <PixelButton
        label="Dyno"
        detail={dynoDetail}
        disabled={!dynoLeft}
        onPress={() => updateGame((d) => R.dyno(d, now()))}
      />
    );
    return (
      <div className="flex flex-col gap-4">
        {players}
        <div className="flex justify-center">
          <Revealed key={current.id} problem={current} wall={wallOf(current.wallId)} />
        </div>
        {stage === "revealed" ? (
          <>
            <p>{climber}, send it or make a move. Thinking time is free.</p>
            <PixelButton
              tone="primary"
              label="Sent it"
              detail="A short, honest answer counts"
              onPress={() => updateGame((d) => R.send(d, now()))}
            />
            {dyno}
          </>
        ) : stage === "top" ? (
          <>
            <p>
              {spotter} asks one follow-up. {climber} has to answer it, unless they Dyno.
            </p>
            <PixelButton
              tone="primary"
              label="Answered"
              onPress={() => updateGame(R.topAnswered)}
            />
            {dyno}
          </>
        ) : stage === "match" ? (
          <>
            <p>{spotter}, your turn on the same route.</p>
            <PixelButton
              tone="primary"
              label="Sent it"
              onPress={() => updateGame((d) => R.matchSent(d, now()))}
            />
            {dyno}
          </>
        ) : (
          <>
            <p>Sent. {spotter} may react or ask; only a Top has to be answered.</p>
            <div className="grid grid-cols-2 gap-3">
              <PixelButton
                label="Top"
                detail={s.moves[spotterSeat].top ? "One follow-up" : "Already used"}
                disabled={!s.moves[spotterSeat].top}
                onPress={() => updateGame(R.playTop)}
              />
              <PixelButton
                label="Match"
                detail={s.moves[s.climber].match ? "Spotter sends it too" : "Already used"}
                disabled={!s.moves[s.climber].match}
                onPress={() => updateGame(R.playMatch)}
              />
            </div>
            <PixelButton
              tone="primary"
              label="Swap roles"
              detail={`${spotter} climbs next`}
              onPress={() => updateGame((d) => R.nextTurn(d, now()))}
            />
            {finish}
          </>
        )}
      </div>
    );
  }

  const hand = s.hand.map(find).filter((p) => p !== undefined);
  const repeats = hand.length > 0 && hand.every((p) => p.sends.length > 0);
  const range =
    s.highest === null
      ? "V0 to V2 to start"
      : `V${s.highest} to V${Math.min(R.MAX_GRADE, s.highest + 3)}`;
  return (
    <div className="flex flex-col gap-4">
      {players}
      {hand.length > 0 ? (
        <>
          <p>
            {spotter}, pick a route and read it aloud.{" "}
            {repeats
              ? s.freeDyno
                ? "Every route has been sent and no repeat is in reach, so this one can be passed for free."
                : "Every route has been sent, so these are repeats. Answer first, then compare what has changed."
              : s.freeDyno
                ? "Nothing unsent is in reach, so this one can be passed for free."
                : `In reach: ${range}.`}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {hand.map((p) => (
              <ProblemCard
                key={p.id}
                problem={p}
                wall={wallOf(p.wallId)}
                faceUp={false}
                onPress={() => updateGame((d) => R.reveal(d, p.id))}
              />
            ))}
          </div>
          {hand.some((p) => R.isLimit(p.grade)) ? (
            <p className="text-muted-foreground">
              V13 and up are limit routes: only if you both say yes.
            </p>
          ) : null}
        </>
      ) : (
        <>
          <p>
            There are no routes left to deal: every one has been sent in the last three months or
            retired.{" "}
            {left > 0
              ? "Add a new route to keep climbing."
              : "Add a new route to keep climbing, or end the session below."}
          </p>
          <PixelLink
            label="Add a route to the Guidebook"
            detail="It is dealt as soon as it is added"
            to="/set-route"
          />
        </>
      )}
      {finish}
    </div>
  );
}

/** The picked card, turning over as it arrives. */
function Revealed({ problem, wall }: { problem: Problem; wall: Wall }) {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setUp(true), 60);
    return () => clearTimeout(t);
  }, []);
  return (
    <ProblemCard problem={problem} wall={wall} faceUp={up} large className="w-[300px] max-w-full" />
  );
}

function NameTheRoute({ session: s }: { session: Session }) {
  const grade = s.highest ?? 0;
  const b = R.band(grade);
  return (
    <div className="flex flex-col gap-4">
      <h1 className={text.h2}>Name the route</h1>
      <PixelBox className="flex flex-col gap-2 p-4">
        <GradeTag grade={grade} size="lg" />
        <p className="font-bold">{b.method}</p>
        <p className="text-muted-foreground">
          {b.example ? `Like ${b.example}. ` : ""}Each of you says which moment stayed with you,
          then make one word for it together.
        </p>
      </PixelBox>
      <WordForm
        submitLabel="Log it in the Beta Book"
        onSubmit={(draft) => updateGame((d) => R.logWord(d, draft, Date.now()))}
      />
      <PixelButton
        tone="quiet"
        label="Keep climbing"
        detail="Go back to the wall"
        onPress={() => updateGame(R.backToClimb)}
      />
    </div>
  );
}

function Setting({
  data,
  session: s,
  onDone,
}: {
  data: Data;
  session: Session;
  onDone: () => void;
}) {
  const [seat, setSeat] = useState<Seat | null>(null);
  if (seat !== null) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className={text.h2}>{playerName(data, seat)} sets a route</h1>
        <p className="text-muted-foreground">
          Keep it to yourself. It joins the Guidebook face down for next time.
        </p>
        <RouteForm
          walls={data.walls}
          submitLabel="Add to the Guidebook"
          onSubmit={(route) => {
            updateGame((d) => R.submitRoute(d, seat, route, Date.now()));
            setSeat(null);
            onDone();
          }}
        />
        <PixelButton tone="quiet" label="Not yet" onPress={() => setSeat(null)} />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-4">
      <h1 className={text.h2}>Route setting</h1>
      <p className="text-muted-foreground">
        Each of you sets one new route. The clock runs until you both have.
      </p>
      {([0, 1] as const).map((i) =>
        s.newRoutes[i] ? (
          <PixelBox key={i} flat className="bg-muted p-4">
            <p className="font-bold">{playerName(data, i)} has set a route</p>
            <p className="text-muted-foreground">Kept secret until next session.</p>
          </PixelBox>
        ) : (
          <PixelButton
            key={i}
            tone="primary"
            label={`${playerName(data, i)} sets a route`}
            detail="Hand the screen over"
            onPress={() => setSeat(i)}
          />
        ),
      )}
    </div>
  );
}

function Ending({ log }: { log: SessionLog }) {
  return (
    <Page>
      <div className="flex flex-col gap-4 pt-8">
        <p className="text-muted-foreground">First ascent</p>
        <h1 className={text.h1}>{log.word || "A new route"}</h1>
        <PixelBox className="flex flex-col gap-2 p-4">
          <GradeTag grade={log.grade} size="lg" />
          <p>
            {log.sent} routes sent in {R.formatDuration(log.durationMs)}.
          </p>
          <p className="text-muted-foreground">
            Your two new routes are in the Guidebook, face down, for next time.
          </p>
        </PixelBox>
        <PixelLink tone="primary" label="Open the Beta Book" to="/betabook" />
        <PixelLink label="Back to the gym" to="/" />
      </div>
    </Page>
  );
}

import { Redirect, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useWindowDimensions, View } from "react-native";

import { FormScreen } from "@/components/game/FormScreen";
import { ProblemCard } from "@/components/game/ProblemCard";
import { RouteForm } from "@/components/game/RouteForm";
import { GradeTag, PixelBox, PixelButton, T } from "@/components/game/ui";
import { WordForm } from "@/components/game/WordForm";
import { useNow } from "@/components/native";
import * as R from "@/lib/game/rules";
import { getGame, updateGame, useGame } from "@/lib/game/store";
import type { Data, Moves, Seat, Session, SessionLog } from "@/lib/game/types";
import { fallbackWall } from "@/lib/game/walls";
import { success } from "@/lib/haptics";
import { READABLE_WIDTH } from "@/lib/layout";
import { cn } from "@/lib/utils";

const playerName = (data: Data, seat: Seat) => data.players[seat].trim() || `Player ${seat + 1}`;

export default function SessionScreen() {
  const data = useGame();
  const [done, setDone] = useState<SessionLog | null>(null);
  const s = data.session;

  if (!s) return done ? <Ending log={done} /> : <Redirect href="/" />;

  const paused = s.runningSince === null;
  return (
    <FormScreen back="Gym" right={<Clock session={s} />}>
      {paused ? (
        <View className="gap-inset pt-group">
          <T bold className="text-[28px] leading-[34px]">
            On a break
          </T>
          <T className="text-muted-foreground">The clock is stopped. Everything is saved where you left it.</T>
          <PixelButton tone="primary" label="Back on the wall" onPress={() => updateGame((d) => R.resume(d, Date.now()))} />
        </View>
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
            if (!after.session && after.history[0]) {
              success();
              setDone(after.history[0]);
            }
          }}
        />
      )}
      {!paused ? <PixelButton tone="quiet" label="Take a break" detail="Stops the clock" onPress={() => updateGame((d) => R.pause(d, Date.now()))} /> : null}
    </FormScreen>
  );
}

function Clock({ session }: { session: Session }) {
  const now = useNow("second");
  return (
    <View className="rounded-[4px] border-2 border-border bg-card px-stack" accessibilityLabel="Session time">
      <T bold className="text-[22px] leading-[28px]" style={{ fontVariant: ["tabular-nums"] }}>
        {R.formatDuration(R.elapsed(session, now.getTime()))}
      </T>
    </View>
  );
}

function Player({ name, role, moves }: { name: string; role: "Climber" | "Spotter"; moves: Moves }) {
  return (
    <PixelBox style={{ flex: 1 }} shadow={role === "Climber" ? 4 : 0} className={cn("gap-inline p-item", role === "Spotter" && "bg-muted")}>
      <T className="text-[13px] leading-[17px] text-muted-foreground">{role}</T>
      <T bold numberOfLines={1}>
        {name}
      </T>
      <View className="flex-row flex-wrap gap-inline pt-inline">
        {(["dyno", "match", "top"] as const).map((m) => (
          <View
            key={m}
            accessibilityLabel={`${m}, ${moves[m] ? "ready" : "used"}`}
            className={cn("rounded-[4px] border-2 px-inline", moves[m] ? "border-border bg-primary" : "border-transparent bg-background")}
          >
            <T
              bold={moves[m]}
              className={cn("text-[13px] leading-[17px]", moves[m] ? "text-primary-foreground" : "text-muted-foreground")}
              style={moves[m] ? undefined : { textDecorationLine: "line-through" }}
            >
              {m[0].toUpperCase() + m.slice(1)}
            </T>
          </View>
        ))}
      </View>
    </PixelBox>
  );
}

function Climb({ data, session: s }: { data: Data; session: Session }) {
  const { width } = useWindowDimensions();
  const column = Math.min(width, READABLE_WIDTH) - 40;
  const climber = playerName(data, s.climber);
  const spotterSeat = R.other(s.climber);
  const spotter = playerName(data, spotterSeat);
  const find = (id: string) => data.problems.find((p) => p.id === id);
  const wallOf = (wallId: string) => data.walls.find((w) => w.id === wallId) ?? fallbackWall;
  const now = () => Date.now();
  const left = Math.max(0, R.SENDS_TO_FINISH - s.sentIds.length);

  const finish = (
    <PixelButton
      label="Set a new route"
      detail={left > 0 ? `Send ${left} more to end the session` : "Ends the session with a new word"}
      disabled={!R.canFinish(s)}
      onPress={() => updateGame(R.beginFinish)}
    />
  );

  const players = (
    <View className="flex-row gap-item">
      <Player name={climber} role="Climber" moves={s.moves[s.climber]} />
      <Player name={spotter} role="Spotter" moves={s.moves[spotterSeat]} />
    </View>
  );

  const current = s.current ? find(s.current.problemId) : undefined;
  if (s.current && current) {
    const stage = s.current.stage;
    const dynoLeft = R.canDyno(s);
    const dynoDetail = !dynoLeft ? "Already used this session" : stage === "revealed" && s.freeDyno ? "Free on this one" : "Pass, once per session";
    return (
      <View className="gap-inset">
        {players}
        <View className="items-center">
          <Revealed key={current.id} width={Math.min(column, 300)} problem={current} wall={wallOf(current.wallId)} />
        </View>
        {stage === "revealed" ? (
          <>
            <T>{climber}, send it or make a move. Thinking time is free.</T>
            <PixelButton tone="primary" label="Sent it" detail="A short, honest answer counts" onPress={() => updateGame((d) => R.send(d, now()))} />
            <PixelButton label="Dyno" detail={dynoDetail} disabled={!dynoLeft} onPress={() => updateGame((d) => R.dyno(d, now()))} />
          </>
        ) : stage === "top" ? (
          <>
            <T>
              {spotter} asks one follow-up. {climber} has to answer it, unless they Dyno.
            </T>
            <PixelButton tone="primary" label="Answered" onPress={() => updateGame(R.topAnswered)} />
            <PixelButton label="Dyno" detail={dynoDetail} disabled={!dynoLeft} onPress={() => updateGame((d) => R.dyno(d, now()))} />
          </>
        ) : stage === "match" ? (
          <>
            <T>{spotter}, your turn on the same problem.</T>
            <PixelButton tone="primary" label="Sent it" onPress={() => updateGame((d) => R.matchSent(d, now()))} />
            <PixelButton label="Dyno" detail={dynoDetail} disabled={!dynoLeft} onPress={() => updateGame((d) => R.dyno(d, now()))} />
          </>
        ) : (
          <>
            <T>Sent. {spotter} may react or ask; only a Top has to be answered.</T>
            <View className="flex-row gap-item">
              <PixelButton
                className="flex-1"
                label="Top"
                detail={s.moves[spotterSeat].top ? "One follow-up" : "Already used"}
                disabled={!s.moves[spotterSeat].top}
                onPress={() => updateGame(R.playTop)}
              />
              <PixelButton
                className="flex-1"
                label="Match"
                detail={s.moves[s.climber].match ? "Spotter sends it too" : "Already used"}
                disabled={!s.moves[s.climber].match}
                onPress={() => updateGame(R.playMatch)}
              />
            </View>
            <PixelButton tone="primary" label="Swap roles" detail={`${spotter} climbs next`} onPress={() => updateGame((d) => R.nextTurn(d, now()))} />
            {finish}
          </>
        )}
      </View>
    );
  }

  const cardWidth = Math.floor((column - 12) / 2);
  const hand = s.hand.map(find).filter((p) => p !== undefined);
  const range = s.highest === null ? "V0 to V2 to start" : `V${s.highest} to V${Math.min(R.MAX_GRADE, s.highest + 3)}`;
  return (
    <View className="gap-inset">
      {players}
      {hand.length > 0 ? (
        <>
          <T>
            {spotter}, pick a problem and read it aloud. {s.freeDyno ? "Nothing unsent is in reach, so this one can be passed for free." : `In reach: ${range}.`}
          </T>
          <View className="flex-row flex-wrap gap-item">
            {hand.map((p) => (
              <ProblemCard key={p.id} problem={p} wall={wallOf(p.wallId)} faceUp={false} width={cardWidth} onPress={() => updateGame((d) => R.reveal(d, p.id))} />
            ))}
          </View>
          {hand.some((p) => R.isLimit(p.grade)) ? <T className="text-muted-foreground">V13 and up are limit problems: only if you both say yes.</T> : null}
        </>
      ) : (
        <T>Every problem has been sent. Set new ones, or come back to these in three months and compare what has changed.</T>
      )}
      {finish}
    </View>
  );
}

/** The picked card, turning over as it arrives. */
function Revealed(props: Omit<React.ComponentProps<typeof ProblemCard>, "faceUp" | "large">) {
  const [up, setUp] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setUp(true), 60);
    return () => clearTimeout(t);
  }, []);
  return <ProblemCard {...props} faceUp={up} large />;
}

function NameTheRoute({ session: s }: { session: Session }) {
  const grade = s.highest ?? 0;
  const b = R.band(grade);
  return (
    <View className="gap-inset">
      <T bold className="text-[28px] leading-[34px]">
        Name the route
      </T>
      <PixelBox className="gap-stack p-inset">
        <GradeTag grade={grade} size="lg" />
        <T bold>{b.method}</T>
        <T className="text-muted-foreground">
          {b.example ? `Like ${b.example}. ` : ""}Each of you says which moment stayed with you, then make one word for it together.
        </T>
      </PixelBox>
      <WordForm submitLabel="Log it in the Beta Book" onSubmit={(draft) => updateGame((d) => R.logWord(d, draft, Date.now()))} />
    </View>
  );
}

function Setting({ data, session: s, onDone }: { data: Data; session: Session; onDone: () => void }) {
  const [seat, setSeat] = useState<Seat | null>(null);
  if (seat !== null) {
    return (
      <View className="gap-inset">
        <T bold className="text-[28px] leading-[34px]">
          {playerName(data, seat)} sets a route
        </T>
        <T className="text-muted-foreground">Keep it to yourself. It joins the Guidebook face down for next time.</T>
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
      </View>
    );
  }
  return (
    <View className="gap-inset">
      <T bold className="text-[28px] leading-[34px]">
        Route setting
      </T>
      <T className="text-muted-foreground">Each of you sets one new problem. The clock runs until you both have.</T>
      {([0, 1] as const).map((i) =>
        s.newRoutes[i] ? (
          <PixelBox key={i} shadow={0} className="bg-muted p-inset">
            <T bold>{playerName(data, i)} has set a route</T>
            <T className="text-muted-foreground">Kept secret until next session.</T>
          </PixelBox>
        ) : (
          <PixelButton key={i} tone="primary" label={`${playerName(data, i)} sets a route`} detail="Pass the phone over" onPress={() => setSeat(i)} />
        ),
      )}
    </View>
  );
}

function Ending({ log }: { log: SessionLog }) {
  const router = useRouter();
  return (
    <FormScreen back="Gym">
      <View className="gap-inset pt-group">
        <T className="text-muted-foreground">First ascent</T>
        <T bold className="text-[34px] leading-[42px]">
          {log.word || "A new route"}
        </T>
        <PixelBox className="gap-stack p-inset">
          <GradeTag grade={log.grade} size="lg" />
          <T>
            {log.sent} problems sent in {R.formatDuration(log.durationMs)}.
          </T>
          <T className="text-muted-foreground">Your two new problems are in the Guidebook, face down, for next time.</T>
        </PixelBox>
        <PixelButton tone="primary" label="Open the Beta Book" onPress={() => router.replace("/betabook")} />
        <PixelButton label="Back to the gym" onPress={() => router.replace("/")} />
      </View>
    </FormScreen>
  );
}

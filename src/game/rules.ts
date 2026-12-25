import type { Data, MoveKey, NewRoute, Problem, Seat, Session, SessionLog, Word } from "./types";

export const MAX_GRADE = 17;
export const HAND_SIZE = 4;
export const SENDS_TO_FINISH = 2;
const REPEAT_AFTER_MS = 90 * 24 * 60 * 60 * 1000;

export const gradeLabel = (grade: number) => `V${grade}`;

export type Band = { name: string; feel: string; method: string; example: string };

export function band(grade: number): Band {
  if (grade <= 4)
    return {
      name: "Warm-up",
      feel: "light and quick",
      method: "Blend two words",
      example: "brunch",
    };
  if (grade <= 8)
    return {
      name: "Personal",
      feel: "personal",
      method: "Compound two words",
      example: "toothbrush",
    };
  if (grade <= 12)
    return {
      name: "Deep",
      feel: "deep",
      method: "Borrow from another language and shift its meaning",
      example: "",
    };
  return {
    name: "Limit",
    feel: "vulnerable, and only if you both say yes",
    method: "Invent it from scratch, sounds and all",
    example: "quonk",
  };
}

export const isLimit = (grade: number) => grade >= 13;

export const other = (seat: Seat): Seat => (seat === 0 ? 1 : 0);

export function newId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e9).toString(36)}`;
}

export function elapsed(session: Session, now: number): number {
  return (
    session.elapsedMs +
    (session.runningSince === null ? 0 : Math.max(0, now - session.runningSince))
  );
}

export function formatDuration(ms: number): string {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

const isSent = (p: Problem) => p.sends.length > 0;

function shuffle<T>(items: T[], random: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const x = a[i] as T;
    a[i] = a[j] as T;
    a[j] = x;
  }
  return a;
}

/** Up to four of `pool` in reach, topped up from the grades just below; with none, the lowest ones above reach. */
function inReach(pool: Problem[], highest: number | null, random: () => number) {
  const low = highest ?? 0;
  const high = highest === null ? 2 : highest + 3;
  const inBand = shuffle(
    pool.filter((p) => p.grade >= low && p.grade <= high),
    random,
  ).slice(0, HAND_SIZE);
  const below = shuffle(
    pool.filter((p) => p.grade < low),
    random,
  ).sort((a, b) => b.grade - a.grade);
  const hand = [...inBand, ...below.slice(0, HAND_SIZE - inBand.length)];
  if (hand.length > 0) return { cards: hand.sort((a, b) => a.grade - b.grade), free: false };
  const lowest = Math.min(...pool.map((p) => p.grade));
  const cards = shuffle(
    pool.filter((p) => p.grade === lowest),
    random,
  ).slice(0, HAND_SIZE);
  return { cards, free: cards.length > 0 };
}

/**
 * The face-down cards the spotter picks from: up to four at random between the hardest grade sent this session and
 * three grades above it (V0 to V2 for the first route). A short hand is topped up from the grades just below, since
 * going lower is always allowed. With nothing unsent in reach, the lowest unsent route is offered with a free Dyno.
 * With nothing unsent at all, routes sent at least three months ago come back, picked by the same reach.
 */
export function dealHand(
  problems: Problem[],
  highest: number | null,
  now: number,
  random: () => number = Math.random,
): { hand: string[]; freeDyno: boolean } {
  const open = problems.filter((p) => !p.retired && !isSent(p));
  const repeats = problems
    .filter((p) => !p.retired && isSent(p))
    .filter((p) => now - Math.max(...p.sends.map((s) => Date.parse(s.date))) >= REPEAT_AFTER_MS);
  const dealt = inReach(open.length > 0 ? open : repeats, highest, random);
  return { hand: dealt.cards.map((p) => p.id), freeDyno: dealt.free };
}

const freshMoves = () => ({ dyno: true, match: true, top: true });

export function startSession(data: Data, firstClimber: Seat, now: number): Data {
  const dealt = dealHand(data.problems, null, now);
  const session: Session = {
    id: newId("s"),
    startedAt: now,
    elapsedMs: 0,
    runningSince: now,
    climber: firstClimber,
    moves: [freshMoves(), freshMoves()],
    highest: null,
    sentIds: [],
    hand: dealt.hand,
    freeDyno: dealt.freeDyno,
    current: null,
    phase: "climb",
    wordId: null,
    newRoutes: [null, null],
  };
  return { ...data, session };
}

function withSession(data: Data, change: (s: Session) => Session): Data {
  return data.session ? { ...data, session: change(data.session) } : data;
}

export function pause(data: Data, now: number): Data {
  return withSession(data, (s) =>
    s.runningSince === null ? s : { ...s, elapsedMs: elapsed(s, now), runningSince: null },
  );
}

export function resume(data: Data, now: number): Data {
  return withSession(data, (s) => (s.runningSince === null ? { ...s, runningSince: now } : s));
}

/** The spotter turns a card over. From here the climber has to send it or make a move. */
export function reveal(data: Data, problemId: string): Data {
  return withSession(data, (s) =>
    s.current || !s.hand.includes(problemId)
      ? s
      : { ...s, current: { problemId, stage: "revealed" } },
  );
}

function spend(s: Session, seat: Seat, move: MoveKey): Session {
  const moves: Session["moves"] = [{ ...s.moves[0] }, { ...s.moves[1] }];
  moves[seat][move] = false;
  return { ...s, moves };
}

function recordSend(data: Data, problemId: string, seat: Seat, now: number): Data {
  const s = data.session;
  if (!s) return data;
  const problem = data.problems.find((p) => p.id === problemId);
  if (!problem) return data;
  const send = { date: new Date(now).toISOString(), by: data.players[seat] };
  return {
    ...data,
    problems: data.problems.map((p) =>
      p.id === problemId ? { ...p, sends: [...p.sends, send] } : p,
    ),
    session: {
      ...s,
      highest: Math.max(s.highest ?? 0, problem.grade),
      sentIds: s.sentIds.includes(problemId) ? s.sentIds : [...s.sentIds, problemId],
    },
  };
}

/** Roles swap and the new spotter is dealt a fresh hand. */
function nextTurnFrom(data: Data, now: number): Data {
  const s = data.session;
  if (!s) return data;
  const dealt = dealHand(data.problems, s.highest, now);
  return {
    ...data,
    session: {
      ...s,
      climber: other(s.climber),
      current: null,
      hand: dealt.hand,
      freeDyno: dealt.freeDyno,
    },
  };
}

export function send(data: Data, now: number): Data {
  const s = data.session;
  if (!s?.current || s.current.stage !== "revealed") return data;
  const sent = recordSend(data, s.current.problemId, s.climber, now);
  return withSession(sent, (x) => ({
    ...x,
    current: { problemId: s.current!.problemId, stage: "sent" },
  }));
}

export function canDyno(s: Session): boolean {
  if (!s.current) return false;
  if (s.current.stage === "revealed") return s.freeDyno || s.moves[s.climber].dyno;
  if (s.current.stage === "top") return s.moves[s.climber].dyno;
  if (s.current.stage === "match") return s.moves[other(s.climber)].dyno;
  return false;
}

/**
 * Dyno passes whatever is being asked. On a problem it stays unsent and the turn is over; a third Dyno retires the
 * problem. On a Top or a Match it only passes that ask.
 */
export function dyno(data: Data, now: number): Data {
  const s = data.session;
  if (!s?.current || !canDyno(s)) return data;
  const { problemId, stage } = s.current;
  if (stage === "revealed") {
    const spent = s.freeDyno ? s : spend(s, s.climber, "dyno");
    const problems = data.problems.map((p) =>
      p.id === problemId ? { ...p, dynos: p.dynos + 1, retired: p.dynos + 1 >= 3 } : p,
    );
    return nextTurnFrom({ ...data, problems, session: spent }, now);
  }
  const seat = stage === "top" ? s.climber : other(s.climber);
  return { ...data, session: { ...spend(s, seat, "dyno"), current: { problemId, stage: "sent" } } };
}

/** The spotter asks one follow-up the climber has to answer, unless they Dyno. */
export function playTop(data: Data): Data {
  return withSession(data, (s) => {
    const spotter = other(s.climber);
    if (s.current?.stage !== "sent" || !s.moves[spotter].top) return s;
    return { ...spend(s, spotter, "top"), current: { ...s.current, stage: "top" } };
  });
}

export function topAnswered(data: Data): Data {
  return withSession(data, (s) =>
    s.current?.stage === "top" ? { ...s, current: { ...s.current, stage: "sent" } } : s,
  );
}

/** After sending, the climber makes the spotter send the same problem. */
export function playMatch(data: Data): Data {
  return withSession(data, (s) => {
    if (s.current?.stage !== "sent" || !s.moves[s.climber].match) return s;
    return { ...spend(s, s.climber, "match"), current: { ...s.current, stage: "match" } };
  });
}

export function matchSent(data: Data, now: number): Data {
  const s = data.session;
  if (s?.current?.stage !== "match") return data;
  const sent = recordSend(data, s.current.problemId, other(s.climber), now);
  return withSession(sent, (x) => ({
    ...x,
    current: { problemId: s.current!.problemId, stage: "sent" },
  }));
}

export function nextTurn(data: Data, now: number): Data {
  return data.session?.current?.stage === "sent" ? nextTurnFrom(data, now) : data;
}

/** A session can only end once two or more routes were sent. */
export function canFinish(s: Session): boolean {
  return s.sentIds.length >= SENDS_TO_FINISH && (!s.current || s.current.stage === "sent");
}

export function beginFinish(data: Data): Data {
  return withSession(data, (s) =>
    canFinish(s) && s.phase === "climb" ? { ...s, phase: "word" } : s,
  );
}

/** Undoes beginFinish before the word is logged: the session goes on where it was. */
export function backToClimb(data: Data): Data {
  return withSession(data, (s) => (s.phase === "word" ? { ...s, phase: "climb" } : s));
}

/** With no cards on the table, deals again: routes added to the Guidebook meanwhile can now be picked. */
export function redeal(data: Data, now: number): Data {
  const s = data.session;
  if (!s || s.phase !== "climb" || s.current || s.hand.length > 0) return data;
  const dealt = dealHand(data.problems, s.highest, now);
  return dealt.hand.length === 0
    ? data
    : { ...data, session: { ...s, hand: dealt.hand, freeDyno: dealt.freeDyno } };
}

export type WordDraft = Omit<Word, "id" | "grade" | "date">;

/** Logs the session's word. A word that is already in the Beta Book keeps its entry and gains the new meaning. */
export function logWord(data: Data, draft: WordDraft, now: number): Data {
  const s = data.session;
  if (!s || s.phase !== "word") return data;
  const name = draft.word.trim();
  const existing = data.words.find((w) => w.word.trim().toLowerCase() === name.toLowerCase());
  if (existing) {
    const merged = {
      ...existing,
      meaning: [existing.meaning, draft.meaning.trim()].filter(Boolean).join("\nAlso: "),
    };
    return {
      ...data,
      words: data.words.map((w) => (w.id === existing.id ? merged : w)),
      session: { ...s, phase: "setting", wordId: existing.id },
    };
  }
  const word: Word = {
    ...draft,
    word: name,
    id: newId("w"),
    grade: s.highest ?? 0,
    date: new Date(now).toISOString(),
  };
  return {
    ...data,
    words: [word, ...data.words],
    session: { ...s, phase: "setting", wordId: word.id },
  };
}

/**
 * A player sets their new route. The clock keeps running until both have; then the routes join the Guidebook, the
 * session is logged with its length, and it is over.
 */
export function submitRoute(data: Data, seat: Seat, route: NewRoute, now: number): Data {
  const s = data.session;
  if (!s || s.phase !== "setting" || s.newRoutes[seat]) return data;
  const newRoutes: Session["newRoutes"] = [s.newRoutes[0], s.newRoutes[1]];
  newRoutes[seat] = { ...route, text: route.text.trim() };
  if (!newRoutes[0] || !newRoutes[1]) return { ...data, session: { ...s, newRoutes } };

  const word = data.words.find((w) => w.id === s.wordId);
  // Words added to the Beta Book while the session ran belong to it too.
  const started = s.startedAt;
  const during =
    started === undefined
      ? []
      : data.words.filter((w) => {
          const at = Date.parse(w.date);
          return w.id !== s.wordId && at >= started && at <= now;
        });
  const words = [...(word ? [word.word] : []), ...during.map((w) => w.word).reverse()];
  const log: SessionLog = {
    id: s.id,
    date: new Date(now).toISOString(),
    durationMs: elapsed(s, now),
    grade: s.highest ?? 0,
    sent: s.sentIds.length,
    wordId: s.wordId,
    word: word?.word ?? "",
    words,
  };
  const added: Problem[] = ([0, 1] as const).map((i) => ({
    id: newId("p"),
    wallId: newRoutes[i]!.wallId,
    grade: newRoutes[i]!.grade,
    text: newRoutes[i]!.text,
    sends: [],
    dynos: 0,
    retired: false,
    setBy: data.players[i],
  }));
  return {
    ...data,
    problems: [...data.problems, ...added],
    history: [log, ...data.history],
    session: null,
  };
}

/** The new word or words of a finished session, for the play log. */
export function sessionWords(log: SessionLog): string[] {
  return log.words ?? (log.word ? [log.word] : []);
}

/** Checks a pasted backup and returns it as game data, or null when it is not one. */
export function parseBackup(text: string): Data | null {
  try {
    const d = JSON.parse(text.trim()) as Partial<Data>;
    if (
      d.version !== 1 ||
      !Array.isArray(d.problems) ||
      !Array.isArray(d.walls) ||
      !Array.isArray(d.words)
    )
      return null;
    if (!Array.isArray(d.players) || d.players.length !== 2) return null;
    if (
      !d.problems.every(
        (p) =>
          typeof p.id === "string" && typeof p.grade === "number" && typeof p.text === "string",
      )
    )
      return null;
    return {
      version: 1,
      players: [String(d.players[0]), String(d.players[1])],
      walls: d.walls,
      problems: d.problems.map((p) => ({
        ...p,
        sends: p.sends ?? [],
        dynos: p.dynos ?? 0,
        retired: !!p.retired,
      })),
      words: d.words,
      session: d.session ?? null,
      history: Array.isArray(d.history) ? d.history : [],
    };
  } catch {
    return null;
  }
}

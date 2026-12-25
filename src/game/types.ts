export type HoldKey = "jug" | "crimp" | "sloper" | "pinch" | "volume";

export type Wall = { id: string; name: string; theme: string; hold: HoldKey };

export type Send = { date: string; by: string };

export type Problem = {
  id: string;
  wallId: string;
  grade: number;
  text: string;
  sends: Send[];
  /** Times it was passed with a Dyno; retired at three. */
  dynos: number;
  retired: boolean;
  setBy?: string;
};

export type Word = {
  id: string;
  word: string;
  grade: number;
  pronunciation: string;
  partOfSpeech: string;
  meaning: string;
  etymology: string;
  example: string;
  moment: string;
  date: string;
};

export type Moves = { dyno: boolean; match: boolean; top: boolean };
export type MoveKey = keyof Moves;
export type Seat = 0 | 1;

export type Stage = "revealed" | "sent" | "top" | "match";

export type NewRoute = { wallId: string; grade: number; text: string };

export type Session = {
  id: string;
  /** When the session began; missing in sessions started before this was kept. */
  startedAt?: number;
  /** Time played so far, not counting the stretch that is running now. */
  elapsedMs: number;
  /** When the clock was last started; null while paused. */
  runningSince: number | null;
  climber: Seat;
  moves: [Moves, Moves];
  /** Hardest grade either player has sent in this session. */
  highest: number | null;
  /** Problems sent in this session, each once. */
  sentIds: string[];
  /** The face-down cards the spotter picks from. */
  hand: string[];
  /** True when the hand is the lowest unsent problem outside the allowed grades: its Dyno is free. */
  freeDyno: boolean;
  current: { problemId: string; stage: Stage } | null;
  phase: "climb" | "word" | "setting";
  wordId: string | null;
  newRoutes: [NewRoute | null, NewRoute | null];
};

export type SessionLog = {
  id: string;
  date: string;
  durationMs: number;
  grade: number;
  sent: number;
  wordId: string | null;
  word: string;
  /** Every word made in the session: the one that names the route first, then any added to the Beta Book meanwhile. */
  words?: string[];
};

export type Data = {
  version: 1;
  players: [string, string];
  walls: Wall[];
  problems: Problem[];
  words: Word[];
  session: Session | null;
  history: SessionLog[];
};

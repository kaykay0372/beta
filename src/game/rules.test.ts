import { describe, expect, test } from "vitest";

import * as R from "./rules";
import { seedData } from "./seed";
import type { Data } from "./types";

const T0 = Date.parse("2026-12-24T10:00:00Z");
const grades = (d: Data, ids: string[]) =>
  ids.map((id) => d.problems.find((p) => p.id === id)!.grade);
const start = () => R.startSession({ ...seedData(), players: ["Kay", "Sam"] }, 0, T0);

/** Reveals the card of `grade` in the hand and sends it, then swaps roles. */
function sendGrade(d: Data, grade: number, at: number): Data {
  const id = d.session!.hand.find((h) => d.problems.find((p) => p.id === h)!.grade === grade)!;
  return R.nextTurn(R.send(R.reveal(d, id), at), at);
}

describe("picking problems", () => {
  test("the first problem of a session is V0, V1 or V2", () => {
    const d = start();
    expect(grades(d, d.session!.hand).every((g) => g <= 2)).toBe(true);
    expect(d.session!.hand.length).toBe(4);
  });

  test("the spotter gets up to 4 cards from the hardest grade sent to 3 grades above", () => {
    let d = start();
    d = sendGrade(d, 2, T0);
    const g = grades(d, d.session!.hand);
    expect(g.length).toBe(4);
    // V2 (the other wall), V3, V4, V4, V5 are in reach; V0 and V1 only top up a short hand.
    expect(g.every((x) => x >= 2 && x <= 5)).toBe(true);
  });

  test("sent problems are not dealt again", () => {
    let d = start();
    const first = d.session!.hand[0]!;
    d = R.nextTurn(R.send(R.reveal(d, first), T0), T0);
    expect(d.session!.hand).not.toContain(first);
  });

  test("when every route has been sent, repeats follow the same reach", () => {
    const old = new Date(T0 - 100 * 24 * 60 * 60 * 1000).toISOString();
    const all = seedData().problems.map((p) => ({ ...p, sends: [{ date: old, by: "Kay" }] }));
    const first = R.dealHand(all, null, T0);
    expect(first.hand.length).toBe(4);
    expect(first.hand.every((id) => all.find((p) => p.id === id)!.grade <= 2)).toBe(true);
    expect(first.freeDyno).toBe(false);
    // Sent too recently to repeat: nothing is dealt.
    const fresh = all.map((p) => ({
      ...p,
      sends: [{ date: new Date(T0).toISOString(), by: "Kay" }],
    }));
    expect(R.dealHand(fresh, null, T0).hand).toEqual([]);
  });

  test("with nothing unsent in reach, the lowest unsent problem comes with a free Dyno", () => {
    const d = seedData();
    d.problems = d.problems.map((p) =>
      p.grade <= 6 ? { ...p, sends: [{ date: new Date(T0).toISOString(), by: "Kay" }] } : p,
    );
    const dealt = R.dealHand(d.problems, null, T0);
    expect(grades(d, dealt.hand).every((g) => g === 7)).toBe(true);
    expect(dealt.freeDyno).toBe(true);
  });
});

describe("an attempt", () => {
  test("once revealed, a problem is sent or passed with a Dyno, and roles swap", () => {
    let d = start();
    const id = d.session!.hand[0]!;
    d = R.reveal(d, id);
    expect(d.session!.current).toEqual({ problemId: id, stage: "revealed" });
    // A second card cannot be turned over.
    expect(R.reveal(d, d.session!.hand[1]!).session!.current!.problemId).toBe(id);
    d = R.dyno(d, T0);
    expect(d.session!.climber).toBe(1);
    expect(d.session!.moves[0].dyno).toBe(false);
    expect(d.problems.find((p) => p.id === id)!.sends.length).toBe(0);
    expect(d.session!.sentIds.length).toBe(0);
  });

  test("each move can be used once per session", () => {
    let d = start();
    d = R.dyno(R.reveal(d, d.session!.hand[0]!), T0); // Kay's Dyno is gone, Sam climbs
    d = R.dyno(R.reveal(d, d.session!.hand[0]!), T0); // Sam's Dyno is gone, Kay climbs
    d = R.reveal(d, d.session!.hand[0]!);
    expect(R.canDyno(d.session!)).toBe(false);
    expect(R.dyno(d, T0)).toBe(d);
  });

  test("Dyno beats Top, and Match makes the spotter send it too", () => {
    let d = start();
    const id = d.session!.hand[0]!;
    d = R.send(R.reveal(d, id), T0);
    d = R.playTop(d);
    expect(d.session!.current!.stage).toBe("top");
    expect(d.session!.moves[1].top).toBe(false);
    d = R.dyno(d, T0);
    expect(d.session!.current!.stage).toBe("sent");
    expect(d.session!.moves[0].dyno).toBe(false);
    d = R.matchSent(R.playMatch(d), T0);
    expect(d.problems.find((p) => p.id === id)!.sends.map((s) => s.by)).toEqual(["Kay", "Sam"]);
    expect(d.session!.sentIds).toEqual([id]);
  });

  test("a problem passed with Dyno three times is retired", () => {
    const d = seedData();
    d.players = ["Kay", "Sam"];
    d.problems = d.problems.map((p) => (p.id === "coordination-v0" ? { ...p, dynos: 2 } : p));
    let s = R.startSession(d, 0, T0);
    s = { ...s, session: { ...s.session!, hand: ["coordination-v0"] } };
    s = R.dyno(R.reveal(s, "coordination-v0"), T0);
    expect(s.problems.find((p) => p.id === "coordination-v0")!.retired).toBe(true);
    expect(s.session!.hand).not.toContain("coordination-v0");
  });
});

describe("ending a session", () => {
  test("a session can only be ended once two routes were sent", () => {
    let d = start();
    expect(R.canFinish(d.session!)).toBe(false);
    d = sendGrade(d, grades(d, d.session!.hand)[0]!, T0);
    expect(R.canFinish(d.session!)).toBe(false);
    expect(R.beginFinish(d).session!.phase).toBe("climb");
    d = sendGrade(d, grades(d, d.session!.hand)[0]!, T0);
    expect(R.canFinish(d.session!)).toBe(true);
    expect(R.beginFinish(d).session!.phase).toBe("word");
  });

  test("the clock runs until both players have set a new route", () => {
    let d = start();
    d = sendGrade(d, 2, T0 + 60_000);
    // The hand is dealt at random, so send whichever card in it is hardest.
    const hardest = Math.max(...grades(d, d.session!.hand));
    d = sendGrade(d, hardest, T0 + 120_000);
    d = R.beginFinish(d);
    d = R.logWord(
      d,
      {
        word: "chalkward",
        pronunciation: "",
        partOfSpeech: "adj",
        meaning: "m",
        etymology: "",
        example: "",
        moment: "",
      },
      T0 + 600_000,
    );
    expect(d.words[0]!.grade).toBe(hardest);
    expect(d.session!.phase).toBe("setting");
    // A second word, added to the Beta Book by hand while the session runs, and an old one from before it.
    const made = d.words[0]!;
    d = {
      ...d,
      words: [
        { ...made, id: "w-hand", word: "matward", date: new Date(T0 + 650_000).toISOString() },
        ...d.words,
        { ...made, id: "w-old", word: "oldword", date: new Date(T0 - 1000).toISOString() },
      ],
    };
    d = R.submitRoute(d, 0, { wallId: "project", grade: 3, text: "One?" }, T0 + 700_000);
    expect(d.session).not.toBeNull();
    expect(d.history.length).toBe(0);
    d = R.submitRoute(d, 1, { wallId: "strength", grade: 6, text: "Two?" }, T0 + 900_000);
    expect(d.session).toBeNull();
    expect(d.history[0]!.durationMs).toBe(900_000);
    expect(d.history[0]!.grade).toBe(hardest);
    expect(R.sessionWords(d.history[0]!)).toEqual(["chalkward", "matward"]);
    expect(R.sessionWords({ ...d.history[0]!, words: undefined as never, word: "solo" })).toEqual([
      "solo",
    ]);
    expect(d.problems.length).toBe(26);
    expect(d.problems.at(-1)!.setBy).toBe("Sam");
  });

  test("ending can be undone until the word is logged", () => {
    let d = start();
    d = sendGrade(d, grades(d, d.session!.hand)[0]!, T0);
    d = R.send(R.reveal(d, d.session!.hand[0]!), T0);
    const before = d.session!;
    d = R.beginFinish(d);
    expect(d.session!.phase).toBe("word");
    expect(R.backToClimb(d).session).toEqual(before);
  });

  test("with no cards left, a route added to the Guidebook is dealt", () => {
    let d = start();
    d = {
      ...d,
      problems: d.problems.map((p) => ({
        ...p,
        sends: [{ date: new Date(T0).toISOString(), by: "Kay" }],
      })),
      session: { ...d.session!, hand: [] },
    };
    expect(R.redeal(d, T0)).toBe(d);
    d = {
      ...d,
      problems: [
        ...d.problems,
        {
          id: "p-new",
          wallId: "project",
          grade: 9,
          text: "New?",
          sends: [],
          dynos: 0,
          retired: false,
        },
      ],
    };
    expect(R.redeal(d, T0).session!.hand).toEqual(["p-new"]);
  });

  test("a paused session does not count the break", () => {
    let d = start();
    d = R.pause(d, T0 + 60_000);
    d = R.resume(d, T0 + 3_600_000);
    expect(R.elapsed(d.session!, T0 + 3_630_000)).toBe(90_000);
  });

  test("the word method follows the route grade", () => {
    expect(R.band(4).method).toBe("Blend two words");
    expect(R.band(5).method).toBe("Compound two words");
    expect(R.band(12).method).toBe("Borrow from another language and shift its meaning");
    expect(R.band(13).method).toBe("Invent it from scratch, sounds and all");
  });
});

test("a backup restores the same game, and other text is refused", () => {
  const d = sendGrade(start(), 2, T0);
  expect(R.parseBackup(JSON.stringify(d))).toEqual(d);
  expect(R.parseBackup("hello")).toBeNull();
  expect(R.parseBackup('{"version":1}')).toBeNull();
});

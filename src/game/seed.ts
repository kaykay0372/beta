import type { Data, Problem, Wall } from "./types";

export const seedWalls: Wall[] = [
  { id: "coordination", name: "Coordination", theme: "where you came from", hold: "jug" },
  { id: "technique", name: "Technique", theme: "how you work", hold: "crimp" },
  { id: "strength", name: "Strength", theme: "how you see each other", hold: "sloper" },
  { id: "project", name: "The Project", theme: "what's ahead", hold: "pinch" },
];

const deck: [string, number, string][] = [
  ["coordination", 0, "What is a word you loved or mispronounced as a child?"],
  ["coordination", 3, "How did you first get into climbing?"],
  ["coordination", 6, "What phrase from your family would outsiders not understand?"],
  ["coordination", 9, "Who changed the way you think, and how?"],
  ["coordination", 12, "What did you need to hear when you were younger?"],
  [
    "coordination",
    15,
    "What part of your past explains something I might find puzzling about you?",
  ],
  ["technique", 1, "Which word or phrase do you overuse?"],
  ["technique", 4, "On a difficult route, what do you do first?"],
  ["technique", 7, "How can I tell when you are stressed but saying you are fine?"],
  ["technique", 10, "What makes you feel cared for from far away?"],
  ["technique", 13, "What do you do when you are upset that is easy to misread?"],
  ["technique", 16, "What are you afraid I will think of you?"],
  ["strength", 2, "If I were a Magic card, what would my ability be?"],
  ["strength", 5, "Describe my climbing style, then say what it says about me."],
  ["strength", 8, "What did you get wrong about me when we first met?"],
  ["strength", 11, "What is something small I do that you hope I never stop doing?"],
  ["strength", 14, "When did you start seeing me differently?"],
  ["strength", 17, "What do you find hard to say to me, and can you try now?"],
  ["project", 2, "What should we do on our first day back in the same place?"],
  ["project", 4, "Which language or skill would you like us to learn together?"],
  ["project", 7, "What does a good ordinary week look like to you in a few years?"],
  ["project", 10, "What should we keep from our friendship as this changes?"],
  ["project", 13, "What worries you about the distance?"],
  ["project", 16, "What do you hope is true about us a year from now?"],
];

export const seedProblems: Problem[] = deck.map(([wallId, grade, text]) => ({
  id: `${wallId}-v${grade}`,
  wallId,
  grade,
  text,
  sends: [],
  dynos: 0,
  retired: false,
}));

export function seedData(): Data {
  return {
    version: 1,
    players: ["", ""],
    walls: seedWalls.map((w) => ({ ...w })),
    problems: seedProblems.map((p) => ({ ...p, sends: [] })),
    words: [],
    session: null,
    history: [],
  };
}

// The rulebook as the players wrote it, for reading in the Chalk Bag.
export const rulebook: { title: string; lines: string[] }[] = [
  {
    title: "The idea",
    lines: [
      "In climbing, beta is information on how to do a route. Here it is information on how to understand each other.",
      "There is no score. You are finished when you have had a good conversation and added a new word to your Beta Book.",
    ],
  },
  {
    title: "Climbing terms",
    lines: [
      "Route: a question card.",
      "Guidebook: the full set of questions.",
      "Wall: one of the themes.",
      "Climber: the player answering.",
      "Spotter: the player asking.",
      "Send: answer a question.",
      "Dyno: pass for now.",
      "Match: the spotter answers the same question.",
      "Top: a follow-up question.",
      "Beta Book: your log of new words, a shared vocabulary.",
      "Route setting: writing new questions.",
    ],
  },
  {
    title: "Grades",
    lines: [
      "V0 to V4. Warm-up: light and quick.",
      "V5 to V8. Personal.",
      "V9 to V12. Deep.",
      "V13 to V17. Limit: vulnerable, and only if you both say yes.",
      "The first problem of a session is V0, V1 or V2.",
      "After that the spotter is dealt up to four cards, from the hardest grade sent today to three grades above it.",
      "You do not need to reach V17. Stop wherever feels right.",
    ],
  },
  {
    title: "An attempt",
    lines: [
      "The spotter picks a card, turns it over and reads it aloud.",
      "The climber has to send it, or use their Dyno. Thinking time is free.",
      "A problem counts as sent once the climber says they are done. A short, honest answer counts.",
      "The spotter may react or ask questions, and the climber chooses whether to take them. Only a Top must be answered.",
      "It is marked as sent with the date, and you swap roles.",
    ],
  },
  {
    title: "Moves",
    lines: [
      "Each can be used once per session.",
      "Dyno: pass on a problem or a follow-up. The problem stays unsent. Dyno always beats Top. No reason needed.",
      "Match: after sending, make the spotter send the same problem. They may Dyno it.",
      "Top: ask one follow-up that the climber has to answer, unless they use Dyno.",
    ],
  },
  {
    title: "Ending a session",
    lines: [
      "You can end once two or more problems were sent.",
      "Each of you says which moment stayed with you.",
      "The route takes the highest grade either of you sent. Make one word for it: blend two words (V0 to V4), compound two words (V5 to V8), borrow from another language and shift its meaning (V9 to V12), or invent it from scratch (V13 to V17).",
      "Agree on its pronunciation, part of speech, meaning, etymology and an example sentence, and note the moment it came from.",
      "Then each of you sets one new problem, kept secret. The session clock runs until you both have.",
    ],
  },
  {
    title: "Climbing apart",
    lines: [
      "If you cannot find a time to call, send one problem, answered by voice note. The other person sends it too and picks the next one.",
      "Create a new word after every four problems. Moves reset with each new route.",
    ],
  },
  {
    title: "When the wall gets bigger",
    lines: [
      "Nothing unsent is in reach: you are dealt unsent problems below the limit. If there are none, the lowest unsent one, which either of you may Dyno for free.",
      "A problem feels harder or easier than its grade: regrade it together. If you disagree, use the higher grade.",
      "Two problems ask nearly the same thing: keep the one you like better and remove the other.",
      "A problem passed with Dyno three times is retired. It returns only if the person who passed asks.",
      "Every problem has been sent: repeat one sent at least three months ago. Answer first, then compare what has changed.",
      "A wall runs much longer than the others: set the next new problems on the shortest wall.",
      "A new theme keeps appearing: add a wall once you have three problems that fit nowhere else.",
      "You cannot agree on a word: log both. The next session's first climber picks which one stays.",
      "A new word repeats an old one: keep the old word and add the new meaning to it.",
      "It has been months since you played: start again at V0 to V2 and reread the Beta Book first.",
    ],
  },
];

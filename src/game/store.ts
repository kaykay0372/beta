import { useSyncExternalStore } from "react";

import { parseBackup } from "./rules";
import { seedData } from "./seed";
import type { Data } from "./types";

// Everything lives in this browser: one saved copy of the whole game, written after every change.
const KEY = "beta:game:v1";

let data: Data = seedData();
let ready = false;
const listeners = new Set<() => void>();

function notify() {
  for (const l of listeners) l();
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Reads the saved game. Called once in the browser, after the page has loaded. */
export function loadGame(): void {
  if (ready) return;
  try {
    const saved = window.localStorage.getItem(KEY);
    const parsed = saved ? parseBackup(saved) : null;
    if (parsed) data = parsed;
  } catch {
    // A browser that cannot read its storage still opens on the starting deck.
  }
  ready = true;
  notify();
}

export function updateGame(change: (d: Data) => Data): void {
  const next = change(data);
  if (next === data) return;
  data = next;
  notify();
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage is full or blocked: the game goes on, and a backup is the way to keep it.
  }
}

export const getGame = () => data;

export function useGame(): Data {
  return useSyncExternalStore(subscribe, getGame, getGame);
}

const isReady = () => ready;
const notReady = () => false;
export function useGameReady(): boolean {
  return useSyncExternalStore(subscribe, isReady, notReady);
}

export const exportGame = () => JSON.stringify(data);

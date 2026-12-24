import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";

import { parseBackup } from "./rules";
import { seedData } from "./seed";
import type { Data } from "./types";

// Everything lives on this phone: one saved copy of the whole game, written after every change.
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

export async function loadGame(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(KEY);
    const parsed = saved ? parseBackup(saved) : null;
    if (parsed) data = parsed;
  } catch {
    // A phone that cannot read its storage still opens on the starting deck.
  }
  ready = true;
  notify();
}

export function updateGame(change: (d: Data) => Data): void {
  const next = change(data);
  if (next === data) return;
  data = next;
  notify();
  AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
}

export const getGame = () => data;

export function useGame(): Data {
  return useSyncExternalStore(subscribe, getGame, getGame);
}

const isReady = () => ready;
export function useGameReady(): boolean {
  return useSyncExternalStore(subscribe, isReady, isReady);
}

export const exportGame = () => JSON.stringify(data);

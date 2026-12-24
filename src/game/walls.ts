import crimp from "@/assets/hold-crimp.png";
import jug from "@/assets/hold-jug.png";
import pinch from "@/assets/hold-pinch.png";
import sloper from "@/assets/hold-sloper.png";
import volume from "@/assets/hold-volume.png";

import type { HoldKey, Wall } from "./types";

// Each wall has a hold: its picture and the hold's own colour, which is the back of that wall's cards.
export const holds: Record<HoldKey, { image: string; color: string; name: string }> = {
  jug: { image: jug, color: "#ffd23f", name: "Jug" },
  crimp: { image: crimp, color: "#7dbdf7", name: "Crimp" },
  sloper: { image: sloper, color: "#f7909f", name: "Sloper" },
  pinch: { image: pinch, color: "#86d9a5", name: "Pinch" },
  volume: { image: volume, color: "#c7a6f2", name: "Volume" },
};

export const holdKeys = Object.keys(holds) as HoldKey[];

export const fallbackWall: Wall = { id: "", name: "Loose hold", theme: "", hold: "volume" };

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function shortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${months[d.getMonth()] ?? ""} ${d.getFullYear()}`;
}

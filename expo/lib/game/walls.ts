import type { HoldKey, Wall } from "./types";

// Each wall has a hold: its picture and the hold's own colour, which is the back of that wall's cards.
// Text on a hold colour is always the plum ink, in both appearances.
export const INK = "#2b1b3d";
export const CHALK = "#fff8ea";

export const holds: Record<HoldKey, { image: number; color: string; name: string }> = {
  jug: { image: require("../../assets/hold-jug.png"), color: "#ffd23f", name: "Jug" },
  crimp: { image: require("../../assets/hold-crimp.png"), color: "#7dbdf7", name: "Crimp" },
  sloper: { image: require("../../assets/hold-sloper.png"), color: "#f7909f", name: "Sloper" },
  pinch: { image: require("../../assets/hold-pinch.png"), color: "#86d9a5", name: "Pinch" },
  volume: { image: require("../../assets/hold-volume.png"), color: "#c7a6f2", name: "Volume" },
};

export const holdKeys = Object.keys(holds) as HoldKey[];

export const fallbackWall: Wall = { id: "", name: "Loose hold", theme: "", hold: "volume" };

export function shortDate(iso: string): string {
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

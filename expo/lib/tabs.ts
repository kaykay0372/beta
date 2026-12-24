// The tabs, defined once for the phone layout and the web layout.
export const tabs = [
  { name: "index", title: "Climb", sf: { default: "figure.climbing", selected: "figure.climbing" }, md: "hiking" },
  { name: "guidebook", title: "Guidebook", sf: { default: "rectangle.stack", selected: "rectangle.stack.fill" }, md: "style" },
  { name: "betabook", title: "Beta Book", sf: { default: "book", selected: "book.fill" }, md: "menu_book" },
  { name: "bag", title: "Chalk Bag", sf: { default: "bag", selected: "bag.fill" }, md: "backpack" },
] as const;

export const accent = "#c93a56";
export const accentTint = "#fbd0d7";

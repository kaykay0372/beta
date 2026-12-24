# Beta

- The project holds two apps of the same game: a web app (TanStack Start) under `src/` and a phone app (Expo) under `expo/`; new work goes into the web app unless the user names the phone app. Why: the user asked to turn the phone game into a web app, and an app cannot be removed from a project.
- There is no backend: each app keeps all game data as one object on the device (`src/game/store.ts` in localStorage, `expo/lib/game/store.ts` in AsyncStorage); backup and restore use the same JSON, checked by `parseBackup`, and move a game between the two. Why: data must stay on the device and be recoverable.
- All game rules are pure functions in `rules.ts` (`src/game/` for web, tested with `bunx vitest run`; `expo/lib/game/` for the phone, tested with `bun test` from `expo/`); screens only call them, and a rule change goes into both copies. Why: the rulebook will keep growing and must stay checkable.
- Web game screens are built from `src/components/game/ui.tsx` (`PixelBox`, `PixelButton`, `Page`) with the Pixelify Sans lettering; phone screens from `expo/components/game/ui.tsx`; hold pictures and colours live in each app's `walls.ts`. Why: one pixel-art material everywhere.
- The web app follows the device's light or dark appearance through `prefers-color-scheme`, not a `.dark` class. Why: it matches the phone app.

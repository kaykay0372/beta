# Beta

- The app is a phone app (Expo) under `expo/`; there is no web app or backend. Why: the user asked for an iPhone and Android game that works offline.
- All game rules are pure functions in `expo/lib/game/rules.ts`, tested in `rules.test.ts` with `bun test` from `expo/`; screens only call them. Why: the rulebook will keep growing and must stay checkable.
- All game data is one object saved on the phone through `expo/lib/game/store.ts` (AsyncStorage); backup and restore use the same JSON, checked by `parseBackup`. Why: data must stay on the device, work offline and be recoverable.
- Game screens are built from `expo/components/game/ui.tsx` (pixel lettering, `PixelBox`, `PixelButton`); wall hold pictures and colours live in `expo/lib/game/walls.ts`. Why: one pixel-art material everywhere.

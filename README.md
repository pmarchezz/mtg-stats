# MTG Stats

Mobile-first, offline-capable PWA for tracking Commander and Draft results among a fixed group of friends.
All data stays on the device (IndexedDB). No account, no server, no sync.

## Features

- Players, with a single "me" flag used for personal stats
- Commander events: per-player commanders (Scryfall autocomplete), placement standings, close/reopen
- Draft events: set/chaos/cube, best-of-1/3, per-player colors, match entry (add/edit/delete), live standings
- Events are editable after creation (date, players, commanders, colors, format)
- Stats use closed events only: rankings, average placement, winrate (draw = ½ win)
    - per player: by commander, by color combination, by set
- JSON export/import for backup and moving between devices
- Installable PWA with an offline app shell

## Stack

Vue 3 + TypeScript · Vite · SCSS (BEM, `mtgs__` prefix) · Pinia · Dexie (IndexedDB) · Vue Router (hash) · vite-plugin-pwa

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build in dist/
npm run preview    # serve the built app
```

## Checks

```bash
npm run typecheck
npm run lint
npm test           # Vitest: stats, backup parsing, stores
npm run test:e2e   # Playwright (mobile viewport): full user flows
```

Pushes to `main` deploy the app to GitHub Pages (base path is relative, so it works under a repo subpath).

## Structure

- `src/views/` — one folder per screen: SFC + `useXView.ts` composable
- `src/shared/components/` — shared UI (button, select, modal sheet, badges, mana symbols, stat card)
- `src/shared/stores/` — Pinia stores plus Dexie persistence setup (`db.ts`)
- `src/shared/utils/` — pure helpers: stats, backup, date (with unit tests)
- `src/shared/types.ts` — domain types
- `e2e/` — Playwright flows

## License & disclaimer

All rights reserved. This is proprietary code; see [NOTICE](NOTICE). No permission is granted to copy, modify, distribute or sell it.

Magic: The Gathering is a trademark of Wizards of the Coast LLC. This is unofficial Fan Content permitted under the Wizards of the Coast Fan Content Policy, not approved or endorsed by Wizards. Card names, set names and color identity used for display belong to Wizards of the Coast; Scryfall is used only for card/set data lookup.

# MTG Stats Tracker — Implementation Plan

## Notes for the coder

- **Working directory**: do not read, create, or modify any file outside this project folder. No exceptions.
- **Code conventions**: this is a one-off project. Ignore any global coding guidelines. Follow only what is defined in this plan and maintain internal consistency.
---

## Project structure

```
mtg/
├── public/
│   ├── icons/           # PWA icons (192x192, 512x512)
│   └── manifest.webmanifest
├── src/
│   ├── assets/
│   │   └── symbols/     # Vendored SVGs: W.svg U.svg B.svg R.svg G.svg C.svg
│   ├── components/      # Shared UI components
│   ├── composables/     # Shared logic (stats calculations, Scryfall API)
│   ├── db/              # Dexie schema + table definitions
│   ├── router/          # Vue Router config (hash mode)
│   ├── stores/          # Pinia stores (players, events)
│   ├── views/           # Top-level route views (one per screen/tab)
│   │   ├── HomeView.vue
│   │   ├── EventsView.vue
│   │   ├── EventDetailView.vue
│   │   ├── CreateEventView.vue
│   │   ├── StatsView.vue
│   │   └── PlayersView.vue
│   ├── App.vue          # Root layout: bottom tab bar + router-view + FAB
│   └── main.ts
├── index.html
├── vite.config.ts
├── tailwind.config.ts
└── package.json
```

---

## Phase 1 — Project scaffold

### Init
Create the project manually (no interactive scaffolding). `package.json` declares Vue 3 + Vite with TypeScript.

### Dependencies
- `vue` `vue-router` `pinia`
- `dexie`
- `vite` `@vitejs/plugin-vue`
- `vite-plugin-pwa`
- `vite-svg-loader`
- `tailwindcss` `autoprefixer` `postcss`

### Tailwind config
Extend the default theme with project-specific tokens:
- `colors.bg`: `#0f0f0f`
- `colors.surface`: `#1a1a1a`
- `colors.surface2`: `#222222`
- `colors.accent`: `#c9a84c` (gold/amber)
- `colors.danger`: `#e05252`
- `colors.success`: `#4caf79` (muted green)
- `colors.textPrimary`: `#ffffff`
- `colors.textSecondary`: `#9ca3af`

Dark theme only — no light mode toggle needed.

### Mana SVGs
Download the 6 files from `mtg-vectors` repo (`svg/optimized/` path TBD after inspection) and place them in `src/assets/symbols/`. Files: `W.svg`, `U.svg`, `B.svg`, `R.svg`, `G.svg`, `C.svg`.

### vite.config.ts
- `@vitejs/plugin-vue`
- `vite-svg-loader` (enables `?component` imports)
- `vite-plugin-pwa` with manifest inline config

---

## Phase 2 — Data layer

### Dexie schema (`src/db/index.ts`)

Three tables:

**players**
```
id, name, isMe
```
- `id`: UUID string (generated on create)
- `name`: string
- `isMe`: boolean (0/1 for IndexedDB indexing)

**events**
All events in one table, discriminated by `type`.

```
id, type, date, status, ...rest
```

Commander-specific fields:
- `players`: array of `{ playerId, commanderScryfallId, commanderName, commanderColors }`
- `standings`: array of playerIds (ordered, index 0 = 1st)

Draft-specific fields:
- `draftType`: `'set' | 'chaos' | 'cube'`
- `setCode`, `setName`: string | null
- `bestOf`: 1 | 3
- `players`: array of `{ playerId, colors }`
- `matches`: array of `{ id, player1Id, player2Id, p1Wins, p2Wins }`

### Pinia stores

**`usePlayersStore`** (`src/stores/players.ts`)
- State: `players: Player[]`
- Actions: `loadAll()`, `add(name, isMe)`, `delete(id)`, `setAsMe(id)`
- `setAsMe` clears existing `isMe` before setting new one

**`useEventsStore`** (`src/stores/events.ts`)
- State: `events: Event[]`
- Actions: `loadAll()`, `create(data)`, `update(id, patch)`, `delete(id)`
- `update` is a generic partial patch used for all event mutations (add match, set standings, close, reopen)

### Composables for stats (`src/composables/useStats.ts`)

Pure functions that take the events array as input and return computed stats. No side effects.

**Commander stats for a player:**
- `gamesPlayed`: count of closed commander events the player was in
- `wins`: count where player is at index 0 of standings
- `avgPlacement`: mean of (index in standings + 1) across all events

**Draft stats for a player:**
- `matchesPlayed`, `wins`, `draws`, `losses`
- `winrate`: `(wins + 0.5 * draws) / matchesPlayed`, 0 if no matches

**Rankings (all players):**
- Commander: sorted by wins desc, tiebreak avgPlacement asc
- Draft: sorted by winrate desc, tiebreak wins desc

**Per-commander stats:** group closed commander events by `commanderScryfallId` (or name if no ID), aggregate games/wins/avgPlacement per commander.

**Per-color-combination stats:** normalize color arrays (sort alphabetically), group draft events by color combo, aggregate matches/winrate.

**Per-set stats:** group draft events by `setCode`, aggregate matches/winrate. Only shown if setCode is non-null.

---

## Phase 3 — App shell + shared components

### App.vue
Fixed layout:
- `<router-view>` takes full height (with bottom padding to clear tab bar)
- Bottom tab bar: fixed, 4 tabs (Home / Events / Stats / Players), icons + labels
- FAB: absolute positioned above tab bar, bottom-right, only visible on Events route

Tab icons: use simple inline SVGs or unicode emoji as placeholder; can refine later.

Active tab: gold accent color on icon + label.

### Shared components

**`ManaSymbol.vue`** (`src/components/ManaSymbol.vue`)
Props: `color: 'W' | 'U' | 'B' | 'R' | 'G' | 'C'`, `size?: string` (default `'1rem'`)
Dynamically imports the correct SVG component based on `color` prop. Renders inline. Circular background per color (white ring for W, blue for U, etc).

**`ManaRow.vue`**
Props: `colors: string[]`
Renders a horizontal row of `ManaSymbol` components.

**`Badge.vue`**
Props: `variant: 'open' | 'closed' | 'commander' | 'draft'`
Small pill badge. Color per variant: open = gold, closed = muted gray, commander/draft = surface2.

**`ConfirmDialog.vue`**
Props: `open: boolean`, `title: string`, `message: string`
Emits: `confirm`, `cancel`
Full-screen backdrop + centered card. Used for all destructive actions.

**`ModalSheet.vue`**
Props: `open: boolean`, `title?: string`
Emits: `close`
Slides up from bottom. Backdrop tap closes it. Used for create event steps, add match, add player.

**`PillToggle.vue`**
Props: `options: { label: string, value: string }[]`, `modelValue: string`
Emits: `update:modelValue`
Horizontal segmented control, gold active state.

**`StatCard.vue`**
Props: `label: string`, `value: string | number`
Rounded card, label small + muted above, value large + white.

**`PlayerRow.vue`**
Props: `player: Player`, `isMe: boolean`
Used in rankings tables and player lists. Highlights "me" row (bold name, gold left border).

---

## Phase 4 — Screens

### 4a. Players screen (`PlayersView.vue`)

**List:**
- Renders all players from store
- Each row: name, "me" gold badge if `isMe`, trash icon button on right
- Tapping name navigates to `StatsView` pre-selecting that player
- Trash tap → `ConfirmDialog` → on confirm, `deletePlayer(id)`

**Add player (inline modal via `ModalSheet`):**
- Triggered by "+ Add Player" button at top
- Name text input (required)
- "This is me" toggle — disabled with tooltip if an `isMe` player already exists
- Confirm calls `playersStore.add()`

**Delete behavior:**
- Player is removed from the players table
- Events are NOT modified — display name falls back to `[Deleted]` wherever the player ID is referenced (handled at render time in all event/stats views)

### 4b. Home screen (`HomeView.vue`)

**"Me" resolution logic (computed):**
1. No players at all → empty state card: "Add players to get started" + button → Players
2. Players exist, none is `isMe` → banner: "Who are you? Set yourself in Players" + link. Stats hidden.
3. `isMe` player found → show full home content

**Layout:**
- Top: `PillToggle` for Commander | Draft
- Middle: row of `StatCard` components for “me” stats (varies by selected tab, see Home screen section below)
- Bottom: all-players table, same tab toggle applies

**Commander stats row:** Win count · Avg Placement · Games Played

**Draft stats row:** Wins · Draws · Losses · Winrate %

**Table (bottom):**
- Commander columns: Rank · Player · Wins · Avg Placement · Games
- Draft columns: Rank · Player · Wins · Draws · Losses · Winrate
- "Me" row highlighted
- Uses `useStats` composable, reactive to store changes

### 4c. Events screen (`EventsView.vue`)

**List:**
- `PillToggle` filter: All | Commander | Draft
- Each row: type icon, date (formatted), player count, set name or chaos/cube label (draft only), `Badge` for status, trash icon
- Sorted by date descending
- Tap row → navigate to `EventDetailView` with event ID param
- Trash → `ConfirmDialog` → delete

**FAB:** "+" button, bottom-right. Tapping navigates to `CreateEventView`.

### 4d. Create Event flow (`CreateEventView.vue`)

Single view with two internal steps managed by local state.

**Step 1 — Basic info:**
- Type selector: two large toggle buttons (Commander | Draft)
- Date picker (native `<input type="date">`, defaults to today)
- Player multi-select: list of all registered players with checkboxes. Minimum 2 required.
- "Next" button (disabled until type + 2+ players selected)

**Step 2 — Format details:**

*Commander path:*
- For each selected player: name label + commander autocomplete input (see below)
- "Create Event" button → creates event with status `open`, navigates to detail

*Draft path:*
- Set type: `PillToggle` Set draft | Chaos draft | Cube draft
- If Set draft: searchable dropdown for set (populated from Scryfall on mount, cached in module-level variable for the session). Shows set name; set icon if available from Scryfall.
- Best of: `PillToggle` Best of 1 | Best of 3
- For each selected player: name + mana color picker (6 toggle buttons W U B R G C, multiple select)
- "Create Event" → creates event, navigates to detail

**Commander autocomplete:**
- On focus / first character: show previous commanders used by that player (from local events data), no API call
- On 3+ characters typed: debounced (300ms) GET to `https://api.scryfall.com/cards/search?q=is:commander+name:QUERY&order=name`. Show card name + color identity `ManaRow` in dropdown.
- Selecting stores `commanderScryfallId`, `commanderName`, `commanderColors` on the player entry
- If offline and no local history: plain text fallback (name stored, no colors/ID)

### 4e. Event Detail (`EventDetailView.vue`)

Route: `/events/:id`

Reads event from store. Renders differently based on `type` and `status`.

**Shared header (all variants):**
Date · format badge · player list with commanders (commander) or color pips (draft)

---

**Commander — Open:**

Standings section: numbered slots 1st through Nth. Each slot either shows assigned player name or an empty "tap to assign" placeholder. Tapping empty slot opens a small picker (modal or inline dropdown) showing unassigned players.

"Close Event" button at bottom: enabled only when all players are assigned to a slot. Moves status to `closed`.

---

**Draft — Open:**

Matches section: list of recorded matches with player names and score (e.g. `2–1`).

"Add Match" button → `ModalSheet` with:
- Player 1 dropdown (event players)
- Player 2 dropdown (event players, excludes P1)
- Score input: a 2×N button grid showing valid score combos for the current `bestOf`. BO1: `1–0` / `0–1`. BO3: `2–0` / `2–1` / `1–1` / `1–2` / `0–2`. Tap to select.
- Confirm adds match to event

Live standings (computed): sorted by match wins desc, tiebreak game wins. Updated reactively as matches are added.

"Close Event" button: always enabled (any number of matches including 0). Moves status to `closed`.

---

**Closed (both types):**

All content read-only. No inputs or action buttons.
Shows full match list (draft) or full standings (commander).
Small "Reopen" text button to move status back to `open`.

### 4f. Stats screen (`StatsView.vue`)

Two tabs via `PillToggle`: Rankings | Player Stats

**Rankings tab:**
`PillToggle` Commander | Draft (nested).
Renders the appropriate full table (same structure as Home bottom section, no "me" card at top).

**Player Stats tab:**
Player selector at top: scrollable horizontal chips or dropdown. Defaults to `isMe` player.
Below: `PillToggle` Commander | Draft.

*Commander player stats:*
- Summary row: games played, wins, avg placement
- Per-commander table: commander name + `ManaRow` | games | wins | avg placement. Sorted by games desc.

*Draft player stats:*
- Summary row: matches, wins, draws, losses, winrate
- Per-color-combo table: `ManaRow` | matches | winrate. Sorted by matches desc.
- Per-set table (only if player has set draft data): set name | matches | winrate.

---

## Phase 5 — PWA

### Manifest (`public/manifest.webmanifest`)
- `name`: "MTG Stats"
- `short_name`: "MTG Stats"
- `display`: `standalone`
- `background_color`: `#0f0f0f`
- `theme_color`: `#c9a84c`
- `icons`: 192×192 and 512×512 PNG (simple placeholder if no artwork)
- `start_url`: `/`

### Service worker (via `vite-plugin-pwa`)
- Strategy: `generateSW` (simplest, no custom SW code needed)
- Precache: app shell (JS/CSS bundles, index.html, mana SVGs)
- Runtime cache for Scryfall API calls: network-first with fallback to cache (failing offline is acceptable)

---

## Notes / decisions

- Color arrays are always stored and compared sorted alphabetically (e.g. `['R','U']` not `['U','R']`) to normalize combinations.
- Scryfall set list is fetched once on first CreateEvent mount and stored in a module-level reactive variable (not persisted to IndexedDB).
- Deleted player IDs remain in event data. All display components resolve names via a `resolvePlayerName(id)` helper that returns `[Deleted]` as fallback.
- UUIDs generated with `crypto.randomUUID()` (available in all modern browsers, no library needed).
- No i18n — English only.
- No unit tests in scope for this project.

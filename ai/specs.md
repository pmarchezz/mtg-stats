# MTG Stats Tracker — Product Specification

## Notes for the coder

- **Working directory**: do not read, create, or modify any file outside this project folder. No exceptions.
- **Code conventions**: this is a one-off project. Ignore any global coding guidelines. Follow only what is defined in this spec and maintain internal consistency.

---

## Overview

A mobile-first Progressive Web App for tracking Magic: The Gathering game results among a fixed group of friends. Supports two formats: **Commander** (multiplayer, placement-based) and **Draft** (1v1 matches). All data is stored locally on the device. No authentication, no server, no data sharing.

---

## Tech Stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | Vue 3 (Composition API) | Component-based, reactive, good PWA ecosystem |
| Build tool | Vite + `vite-plugin-pwa` | PWA manifest + service worker for installability |
| State / persistence | Pinia + Dexie.js | Pinia for runtime state; Dexie wraps IndexedDB for durable local storage |
| Routing | Vue Router | Hash-based routing (`#/`) for simplicity |
| Styling | Tailwind CSS | Utility-first, mobile-first, keeps component markup clean |
| MTG symbols | mtg-vectors SVGs | Inline SVG sprites for mana/color symbols (W U B R G C) |
| External APIs | Scryfall REST API | Commander autocomplete, set listing for draft. Read-only, no key needed |

### PWA notes
- Manifest declares `display: standalone`, appropriate icons, theme color
- Service worker caches the app shell so it opens offline; API calls (Scryfall) may fail offline — that's acceptable
- Users install via browser "Add to Home Screen"

---

## Data Model

All entities are stored in IndexedDB via Dexie, in separate tables.

### Player
```
id          uuid string
name        string
isMe        boolean   // at most one player has isMe=true
```

### Commander Event
```
id          uuid string
type        'commander'
date        string (YYYY-MM-DD)
status      'open' | 'closed'
players     Array of:
              playerId    string (ref Player.id)
              commanderScryfallId  string | null
              commanderName        string | null
              commanderColors      string[]   // e.g. ['W','U','B']
standings   string[]   // ordered array of playerIds, index 0 = 1st place
                       // empty until at least partially filled in
```

### Draft Event
```
id          uuid string
type        'draft'
date        string (YYYY-MM-DD)
status      'open' | 'closed'
draftType   'set' | 'chaos' | 'cube'
setCode     string | null   // Scryfall set code; null for chaos/cube
setName     string | null
bestOf      1 | 3
players     Array of:
              playerId  string (ref Player.id)
              colors    string[]   // e.g. ['U','R'] = Izzet
matches     Array of:
              id        uuid string
              player1Id string
              player2Id string
              p1Wins    number  // BO1: 0 or 1; BO3: 0, 1, or 2
              p2Wins    number  // BO1: 0 or 1; BO3: 0, 1, or 2
              // valid score combos: 1-0, 0-1 (BO1); 2-0, 2-1, 1-1, 1-2, 0-2 (BO3)
              // 1-1 is a draw; counts as a draw for both players in stats
```

---

## Navigation

A fixed **bottom tab bar** with four tabs:

```
[ Home ]  [ Events ]  [ Stats ]  [ Players ]
```

Active tab is visually highlighted. The bar is always visible. On very small screens, labels may be hidden in favour of icons only.

---

## Screen: Home

### Purpose
Personal at-a-glance stats for the "me" player, plus a quick comparison table across all players.

### "Me" player resolution
- If no players exist at all → show an empty state with a prompt: *"Add players to get started"* + a button linking to the Players screen.
- If players exist but none is marked `isMe` → show a banner: *"Who are you? Set yourself in Players"* + link. Stats section is hidden.
- If a "me" player exists → show normal home content.

### Layout

**Top section — My Stats**
Two toggleable sub-tabs: `Commander` | `Draft`

**Commander sub-tab:**
- Win count (total 1st place finishes)
- Average placement (e.g. 2.3)
- Games played

**Draft sub-tab:**
- Win / Draw / Loss counts
- Winrate % (wins + 0.5×draws ÷ matches played, formatted as e.g. `67%`)
- Matches played

Stats are shown as a row of labeled cards, not a dense table.

**Bottom section — All Players**
Compact table, toggled by the same Commander / Draft sub-tabs.

**Commander table columns:** Rank · Player · Wins · Avg Placement · Games  
**Draft table columns:** Rank · Player · Wins · Draws · Losses · Winrate

Sorted by: Commander → win count desc, tiebreak avg placement asc; Draft → winrate desc, tiebreak win count.

"Me" row is subtly highlighted (e.g. bold name or accent left-border).

---

## Screen: Events

### Purpose
Full event history with ability to create, view, and delete events.

### List view
- Filter bar at top: `All` | `Commander` | `Draft` (pill-style toggle)
- Each row shows:
  - Icon for type (sword for commander, pack for draft)
  - Date (formatted e.g. `23 Aug 2025`)
  - Player count (e.g. `4 players`)
  - For draft: set name or "Chaos" / "Cube"
  - Status badge: `Open` (accent color) or `Closed` (muted)
  - Delete icon (trash, right side) — tapping shows a confirmation modal before deleting
- Tapping anywhere else on the row opens the event detail
- Events sorted by date descending (most recent first)

### FAB
Floating action button (bottom-right, above tab bar) to create a new event.

---

### Create Event — Step 1: Basic info

A modal sheet or a dedicated route.

Fields:
- **Type**: Commander | Draft (large toggle buttons)
- **Date**: date picker, pre-populated with today
- **Players**: multi-select from registered players (minimum 2 for draft, minimum 2 for commander). Only existing players can be selected here.

"Next" proceeds to Step 2.

---

### Create Event — Step 2: Format details

#### If Commander:
For each selected player, a row with:
- Player name
- Commander input field (see "Commander autocomplete" section below)

#### If Draft:
- **Set type**: `Set draft` | `Chaos draft` | `Cube draft`
  - If Set draft: a searchable dropdown populated from Scryfall set list (type=`expansion` or `core`), showing set name + set icon if available
  - Chaos / Cube: no set selection
- **Format**: `Best of 1` | `Best of 3`
- For each selected player, a row with:
  - Player name
  - Color combination picker: 5 toggleable mana symbol buttons (W U B R G). Multiple can be active. Colorless (C) is also an option if they drafted an artifact-heavy set, but this is optional/edge case — include it.

"Create Event" button creates the event with status `open` and navigates to the event detail.

---

### Commander Autocomplete

When a user types in a commander name field:
1. First, show a short list of commanders previously used by that player (fetched from local data). These appear immediately as suggestions without any API call.
2. Once the user types 3+ characters, query Scryfall: `https://api.scryfall.com/cards/search?q=is:commander name:QUERY&order=name`. Show card name + color identity symbols in results.
3. Selecting a result stores the card's Scryfall ID, name, and color identity.

If offline and no local suggestions exist, the field degrades to plain text input (no colors stored in that case).

---

### Event Detail — Open (Commander)

Header: date, format badge, player list with their commanders (name + color pips).

**Standings section:**
- A vertical list of player name cards, numbered 1st through Nth
- Each slot starts empty. Tapping a slot opens a picker to assign a player to that position.
- Alternatively: a ranked list where the user drags players into order. (Implementation choice — drag-and-drop or tap-to-assign, whichever is more reliable on mobile. Tap-to-assign is safer.)
- Partial standings are valid (e.g. only 1st and 2nd known while the game is still going)

**Close Event button** (bottom): moves status to `closed`. Requires at least all players assigned to a position (standings array fully populated).

---

### Event Detail — Open (Draft)

Header: date, set name/type, best-of, player list with their colors (color pips).

**Matches section:**
- List of recorded matches. Each shows: Player A vs Player B — result (e.g. `2–1`)
- "Add Match" button → inline form or modal:
  - Pick Player 1 (dropdown of event players)
  - Pick Player 2 (dropdown, excludes Player 1)
  - Result: a score input for both formats. The user enters the score as `P1 wins – P2 wins` (e.g. `1–0`, `2–1`, `1–1`). Valid values are enforced:
    - BO1: `1–0` or `0–1`
    - BO3: `2–0`, `2–1`, `1–1` (draw), `1–2`, `0–2`
  A simple pair of number steppers or a preset button grid works well on mobile
  - Confirm adds the match to the list

**Current standings** (computed live):
A compact ranked list: player name · match wins · game wins (tiebreaker). Updated as matches are added.

**Close Event button**: closes the event. Standings at close time become the final standings. Any number of matches is acceptable.

---

### Event Detail — Closed

Displays all info read-only: header, participants (with commanders / colors), full match list (draft) or standings (commander), final ranking.

A small **Reopen** link/button is available to move the event back to `open` status (e.g. to correct a mistake).

---

## Screen: Stats

Two top-level sub-tabs: `Rankings` | `Player Stats`

---

### Rankings sub-tab

Toggle: `Commander` | `Draft`

**Commander rankings table:**  
Rank · Player · Wins · Avg Placement · Games Played  
Sorted by wins desc, tiebreak avg placement asc.

**Draft rankings table:**  
Rank · Player · Wins · Draws · Losses · Winrate  
Sorted by winrate desc (wins ÷ matches, draw = 0.5 win), tiebreak win count.

Both tables are scrollable. "Me" player row highlighted.

---

### Player Stats sub-tab

A player selector at the top (dropdown or horizontal scrollable chips). Defaults to "me" player if set.

Below the selector, two sub-tabs: `Commander` | `Draft`

**Commander player stats:**
- Overall: games played, wins, avg placement
- Per-commander table: commander name + color pips | games played | wins | avg placement  
  Sorted by games played desc.

**Draft player stats:**
- Overall: matches played, wins, draws, losses, winrate (wins ÷ matches, draws count as 0.5)
- Per-color-combination: color pips | matches played | winrate  
  Sorted by matches played desc.
- Per-set: set name | matches played | winrate (only shown if the player has draft data with set info)

---

## Screen: Players

### List
- Each row: player name, "me" badge if applicable, a delete icon
- Tapping a player name navigates to their Player Stats (Stats screen, Player Stats tab, pre-selected player)
- Delete shows a confirmation. If the player is linked to events, warn the user that their event history will be preserved but re-attribution is not possible (player name shown as deleted). Do not cascade-delete events.

### Add Player
A button at the top or bottom. Opens a small inline form or modal:
- Name text input
- "This is me" toggle (only enabled if no `isMe` player currently exists; if one exists, show a note explaining only one player can be "me")
- Confirm button

---

## Design System

### Theme
Dark theme throughout. MTG cards have a dark aesthetic that fits naturally.

- **Background**: near-black (`#0f0f0f` or similar)
- **Surface / cards**: dark gray (`#1a1a1a`, `#222`)
- **Accent**: gold / amber (evocative of card borders) — used for active states, highlights, the "me" badge, open event badge
- **Text**: white primary, gray secondary
- **Danger**: red (delete actions)
- **Success / closed**: muted green or gray

### Typography
- System font stack for body
- Slightly larger headings, regular weight for most UI
- Small caps or letter-spacing for labels and table headers

### MTG Mana Symbols
SVG files from mtg-vectors imported as Vue components via `vite-svg-loader` (e.g. `import WIcon from './W.svg?component'`). This embeds the SVG XML directly in the DOM, allowing CSS-level control over size and color if needed. Used wherever colors appear: commander color identity, draft color picks, per-commander/color stats.

Color mapping:
- W = white sun
- U = blue water drop
- B = black skull
- R = red flame
- G = green tree
- C = colorless diamond

### Spacing & Touch Targets
- Minimum tap target: 44×44px (iOS HIG standard)
- Comfortable row heights: 56–64px for list items
- Generous padding inside cards

### Components
- **Bottom tab bar**: fixed, 4 tabs, icons + labels
- **Floating Action Button (FAB)**: circle, bottom-right, above tab bar, for "create event"
- **Modal sheets**: slide up from bottom for forms/confirmations, backdrop dismiss
- **Pill toggles**: for Commander/Draft switches
- **Stat cards**: rounded rectangle, label above value, used on Home
- **Table rows**: zebra-stripe subtle for readability
- **Badges**: small rounded pill, colored by status
- **Confirmation dialogs**: for destructive actions (delete, close event)

---

## Edge Cases & Rules

- A player cannot appear twice in the same event.
- If a player is deleted, their data remains in events under their old ID; the display name can fall back to `[Deleted player]`.
- Commander standings must include all players before the event can be closed.
- Draft events can be closed with any number of matches (including zero).
- Only one player can have `isMe = true` at a time. Setting a new one clears the previous.
- Scryfall API calls are debounced (300ms) to avoid hammering the API during typing.
- Set list for draft is fetched once per session from Scryfall and cached in memory (not persisted).
- Color combination identity for stats is normalized: colors are always stored sorted (e.g., `['U','R']` not `['R','U']`) so `U+R` and `R+U` are treated as the same combination.

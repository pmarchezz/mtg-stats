# MTG Stats Tracker - Product Spec

Mobile-first PWA for tracking Magic: The Gathering results among a fixed group of friends.
Supports **Commander** (multiplayer, placement) and **Draft** (1v1 matches, Best of 1 or 3).
Purely local: no auth, no server, no sync, no telemetry.

## Tech constraints

- Vue 3 + TypeScript + Vite, Pinia, Dexie (IndexedDB), Vue Router (hash), SCSS (BEM), vite-plugin-pwa.
- Data lives in the device's IndexedDB; the app shell works offline after install.
- External network is optional and only for Scryfall autocomplete/sets (previous local values still work offline).
- Installable to a phone home screen; relative asset paths so it works under a subpath (GitHub Pages).

## Domain model

- **Player**: `id`, `name`, `isMe` (0/1). Names are trimmed; only one player can be "me".
- **Event** (shared): `id`, `date` (local `YYYY-MM-DD`), `status` (`open` | `closed`), `type`.
- **CommanderEvent**: `players[]` (playerId, commanderScryfallId, commanderName, commanderColors[]), `standings[]` (playerId per place, 1st first).
- **DraftEvent**: `draftType` (`set` | `chaos` | `cube`), `setCode`/`setName` (nullable), `bestOf` (1 | 3), `players[]` (playerId, colors[]), `matches[]` (id, player1Id, player2Id, p1Wins, p2Wins).
- Colors use `W U B R G C`; a color combination is stored sorted so `UR` and `RU` are the same.

## Screens

### Home

- If a "me" player exists: stat cards for the selected format, toggle between Commander and Draft.
  - Commander: Wins, Avg Place, Games.
  - Draft: Wins, Draws, Losses, Win %.
- Ranking table for the selected format; current player highlighted.
- Empty state directs to Players when no players or no "me".

### Events

- List of all events, newest first: type/format label, date, player count, player list summary, open/closed badge.
- Filter: All / Commander / Draft. Delete with confirmation. FAB opens Create Event.

### Create / Edit Event

- Step 1: format, date (defaults to today, local timezone), pick at least 2 existing players. Event type cannot change when editing.
- Commander step: one commander per player with debounced Scryfall autocomplete; selecting a commander stores its color identity. Previously used commanders always work offline.
- Draft step: draft type (Set / Chaos / Cube), Best of 1 or 3, per-player colors (W U B R G C toggles). For Set drafts a set must be picked from Scryfall set search (required; session-cached).
- Edit mode reuses the form prefilled and saves over the event; matches/standings are kept, entries for removed players are dropped.

### Event Detail

- Header: back, type/status badges, date, link to Edit event.
- **Commander**: players with commanders/colors; standings list with all players in finishing order. Drag handle reorders (touch + mouse, SortableJS); ArrowUp/ArrowDown on the focused handle also reorders; order saved on drop. Close Event is immediate; Reopen restores open.
- **Draft**: player colors; live standings (match wins, then game wins); matches list with score, edit and delete (confirm on delete). Add/Edit Match sheet uses player selects and two 0-based +/- score counters.
- Score validation: Bo1 allows `1-0`, `0-1`; Bo3 allows `2-0`, `2-1`, `1-1`, `1-2`, `0-2`. Invalid scores show an inline hint and block saving. Player 1 and 2 must differ.
- Closing an event is immediate (no confirm); reopening is always allowed.

### Stats

- Rankings tab: Commander or Draft rankings table.
- Player Stats tab: format toggle, player selector (defaults to "me").
  - Commander: Games, Wins, Avg Place; breakdown by commander; color-combo breakdown.
  - Draft: W/D/L/WR%; breakdown by color combo and by set.
- Empty states when there is no closed-event data.

### Players & Data

- List of players with "me" badge, action to set another player as "me", delete (confirm; past events keep the player ID and render `[Deleted]`).
- Add player via bottom sheet: name + optional "This is me" (disabled if one exists).
- Data section: Export backup (JSON download), Import backup (file picker, validated, confirmation, replaces all local data).
- Backup format: `{ version: 1, exportedAt, players, events }`; invalid files show an error message.

## Statistics rules

- Only **closed** events count. Open events appear in lists but not in stats.
- Commander per player: games played, wins (1st place), average placement (1-based finishing position).
- Commander ranking: players with games first, then wins desc, then average placement asc. No winrate for Commander.
- Draft per player: wins, draws, losses, matches; winrate = (wins + 0.5 × draws) / matches.
- Draft ranking: players with matches first, then winrate desc, then wins desc.
- Grouped stats exist per commander, per color combination and per set, all from the same closed-event data.

## UI and visual direction

- Dark theme: near-black background, dark surface cards, warm gold accent; semantic green/red for wins/losses; danger red for destructive actions.
- Mana colors shown as pips; numbers use tabular figures; rank 1-3 highlighted.
- Bottom tab bar (Home, Events, Stats, Players) with FAB on Events; mobile-first touch targets and safe-area padding.
- Shared controls: `Button` (`primary`, `secondary`, `danger`, `ghost`), `Select`, `ModalSheet`, `ConfirmDialog`, `PillToggle`, `Badge`, `StatCard`.
- Loading/empty states exist; no dead-end blank screens.

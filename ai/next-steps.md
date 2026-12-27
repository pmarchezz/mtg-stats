# MTG Stats — Next Steps

## What was implemented

A fully offline-capable PWA for tracking MTG game sessions across Commander and Draft formats.

**Stack:** Vue 3 · TypeScript · Vite · Tailwind CSS · Pinia · Dexie (IndexedDB) · vite-plugin-pwa · lucide-vue-next

**Data layer**
- IndexedDB schema via Dexie with two tables: `players` and `events`
- Pinia stores for both, with reactive state loaded on app mount
- Pure stats composable (`src/composables/useStats.ts`) covering commander and draft rankings, per-commander stats, per-color-combo stats, and per-set stats

**Views**
- `HomeView` — "me" stat cards (commander or draft) + full rankings table
- `EventsView` — filterable event list with delete
- `CreateEventView` — two-step creation flow: type/date/players, then format details. Includes Scryfall commander autocomplete (debounced, with local history fallback) and Scryfall set search (fetched once and cached for the session)
- `EventDetailView` — commander standings assignment + draft match entry with live standings. Open/close/reopen support
- `StatsView` — rankings tab and per-player stats tab (commander + draft breakdowns)
- `PlayersView` — add/delete players, "this is me" flag

**Shared components**
- `ManaSymbol` / `ManaRow` — renders WUBRG/C SVGs (vendored from andrewgioia/mana via vite-svg-loader)
- `Badge`, `PillToggle`, `StatCard`, `ConfirmDialog`, `ModalSheet`, `PlayerRow`

**PWA**
- `vite-plugin-pwa` with `generateSW` strategy
- Precaches app shell + mana SVGs
- Scryfall API: network-first with offline fallback
- 192×192 and 512×512 placeholder icons (dark bg, gold ring)

---

## How to test locally

```bash
npm install       # already done
npm run dev       # dev server at http://localhost:5173
```

For PWA/service worker testing (requires a build):

```bash
npm run build
npm run preview   # serves dist/ at http://localhost:4173
```

Open in Chrome/Safari and use "Add to Home Screen" to test the installed PWA experience. IndexedDB data persists across sessions.

---

## Deploying to GitHub Pages (free, zero infrastructure)

The router uses hash mode (`createWebHashHistory`), so no server-side routing config is needed — GitHub Pages works out of the box.

**One-time setup:**

1. Create a GitHub repo and push the project
2. Add a `base` to `vite.config.ts` matching your repo name:

```ts
// vite.config.ts
export default defineConfig({
  base: '/your-repo-name/',   // add this line
  plugins: [...]
})
```

3. Build and push the `dist/` folder to the `gh-pages` branch:

```bash
npm run build
npx gh-pages -d dist
```

Or automate with GitHub Actions — create `.github/workflows/deploy.yml`:

```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
        env:
          VITE_BASE: /your-repo-name/
      - uses: peaceiris/actions-gh-pages@v4
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

After first deploy, go to repo Settings → Pages → Source: `gh-pages` branch.

The app will be live at `https://<username>.github.io/<repo-name>/`.

> Note: if you use a custom domain or deploy to a root repo (`username.github.io`), remove the `base` option entirely.

---

## Known gaps / next steps

- **PWA icons** — the current icons are programmatically generated placeholders (dark bg, gold circle). Replace `public/icons/icon-192.png` and `public/icons/icon-512.png` with real artwork before sharing publicly.
- **Commander standings UX** — currently slots are assigned one at a time via a bottom sheet. If UX feels slow with many players, consider a drag-to-reorder list instead.
- **Deleted players in events** — names fall back to `[Deleted]` at render time; no cleanup of event data. This is intentional per the plan.
- **Scryfall offline** — commander autocomplete and set search require a network connection on first use. Previous commanders (from local events) always work offline.
- **No auth / multi-device sync** — all data is local to the device/browser. If you want sync, the simplest path would be adding a lightweight backend (e.g. Supabase with a single JSON column per user) or exporting/importing a JSON snapshot.

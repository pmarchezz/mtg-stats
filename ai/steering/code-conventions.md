# Code Conventions

## General

- TypeScript strict. No `any`; reuse types from `@/shared/types`.
- Braces on every `if`/`else`; no single-letter names; prefer `async/await` and template literals.
- No nested ternaries unless one short line; no empty `catch` (handle or propagate).
- No comments on self-explanatory code; `//` only (no JSDoc blocks). Keep them short and factual.
- English for identifiers, comments and commit messages.
- Do not add a wrapper/dependency for one call; keep flow linear and scannable.

## Naming

- Folders and TS files: camelCase, except component folders: PascalCase matching the component (`Button/Button.vue`).
- Vue components: PascalCase (`ConfirmDialog.vue`).
- Types/interfaces: PascalCase. Variables/functions: camelCase. Constants: UPPER_SNAKE_CASE.
- CSS: BEM with the `mtgs__` prefix - `mtgs__block`, `mtgs__block__element`, `mtgs__block--modifier`.

## Imports and types

- Use `@/` for cross-folder imports; `./` only for the same folder.
- Import shared domain types from `@/shared/types`; do not duplicate shapes in views or components.
- Statuses/variants are typed string unions (`'open' | 'closed'`); reuse them, do not scatter literals.
- Views never import from other views; shared code lives under `@/shared/`.

## Vue

- `<script setup lang="ts">` only, Composition API. Order: `<script setup>`, `<template>`, `<style lang="scss" scoped>`.
- SFCs are presentation only. Logic beyond a few lines goes into a composable (`useXView.ts` beside the view, or a shared composable); `.vue` files are not unit-tested.
- Access props through `props.x` in templates (always `const props = defineProps<...>()`).
- Composables using `ref`/`computed`/`watch`/lifecycle are called once at setup top level; never inside callbacks, watchers or conditionals.
- Pure helpers with no Vue imports live in `@/shared/utils` and can be called anywhere.
- Pinia stores hold only persisted/shared data (players, events); screen state stays local.

## Styling

- SCSS only, scoped per SFC. Tokens from `@/shared/styles/tokens.scss` (auto-injected); no hardcoded colors/radii/font sizes when a token fits.
- Use shared controls (`Button/Button.vue`, `Select/Select.vue`) and their existing variants instead of styling raw elements ad hoc; add a variant rather than restyling locally.
- State modifiers via conditional classes, not string concatenation.
- Mobile-first: touch targets >= 36-44px, safe areas via `.mtgs__safe-bottom`.

## Data and persistence

- All persistence goes through the Pinia stores; views and composables never call `db` directly.
- All data stays local; no network calls or telemetry. Scryfall is optional and only for autocomplete.
- Dates use `todayIso()` from `@/shared/utils/date` or date inputs; never `toISOString().slice(0, 10)` for local dates.

## UI behavior and accessibility

- Interactive elements are real `<button>`/`<select>`/`<input>` with a label or `aria-label`, touch-friendly and keyboard-operable; no click handlers on plain `div`s.
- Every async surface has loading/empty/error feedback; no silent blank sections.

## Testing and workflow

- Unit tests: Vitest, English `it('should ...')`, Arrange/Act/Assert; cover pure utils, composables and stores (`fake-indexeddb`).
- `.vue` components are not unit-tested; cover their behavior through Playwright E2E (`e2e/app.spec.ts`).
- E2E keeps flows user-level (roles/text, not class selectors where avoidable).
- Checks before finishing: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`; run `npm run test:e2e` when UI/behavior changes.
- Never weaken lint/ts config; suppressions are rare and scoped with a reason.

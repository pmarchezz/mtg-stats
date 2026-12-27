# Project Structure

Local-first MTG stats PWA: Vue 3 + TypeScript + Vite, Pinia, Dexie (IndexedDB), Vue Router (hash), SCSS.
No backend, no auth, no sync. All data lives in the browser/device.

## Layout

```
src/
├── main.ts, App.vue, router/index.ts
├── views/                              # one screen per route ("sections")
│   ├── SmallView.vue                   # small screen: single SFC is fine
│   └── SomeView/                       # grown screen: split presentation and logic
│       ├── SomeView.vue                # template + wiring only
│       ├── useSomeView.ts              # view-specific Vue logic
│       ├── useSomeView.test.ts         # tests for that logic
│       ├── types.ts                    # view-only types, when meaningful
│       └── components/<Name>/          # components used only by this view
│           ├── <Name>.vue
│           └── use<Name>.ts
└── shared/                             # reused by 2+ views or app-wide
    ├── components/<Name>/              # every shared component is a folder
    │   ├── <Name>.vue                  # presentation + props/emits
    │   ├── use<Name>.ts                # only if there is non-trivial logic
    │   ├── use<Name>.test.ts
    │   └── types.ts                    # only if folder-local types are needed
    ├── composables/
    │   ├── useSomething.ts             # Vue-aware shared logic
    │   └── useSomething.test.ts
    ├── utils/
    │   ├── something.ts                # pure TS, no Vue imports
    │   └── something.test.ts
    ├── stores/
    │   ├── db.ts                       # Dexie instance + schema (internal)
    │   ├── something.ts                # Pinia store; only layer touching Dexie
    │   └── something.test.ts
    ├── constants/
    │   └── something.ts
    ├── styles/
    │   └── tokens.scss, base.scss      # SCSS tokens (auto-injected) + reset
    └── types.ts                        # app-wide domain types
e2e/app.spec.ts                         # Playwright mobile flows
```

## Shared vs view-local

- Start in the view folder. Promote to `shared/` only when 2+ views consume it, or it is an app-wide primitive (Button, Select, ModalSheet, stores, types, tokens).
- Never import from one view into another; duplicate locally rather than promote early.
- View components and composables always stay under the owning view, never in `shared/`.
- A component folder is the unit that grows; the SFC path `<Name>/<Name>.vue` never changes when types or sub-components are added.

## Components and composables

- SFCs are presentation and wiring: props, emits, template, styles. Any non-trivial logic goes into a composable beside it, so it can be unit-tested without mounting the `.vue`.
- Same rule for views and components: `XView.vue` -> `useXView.ts`; `Name.vue` -> `useName.ts`.
- Shared components are controlled: props in, events out; no store or Dexie access.
- `utils/` = framework-free functions callable anywhere; `composables/` = Vue-aware logic (`ref`/`computed`/`watch`/lifecycle) called at setup top level.
- No barrel/index files; import the concrete module.

## Layer responsibilities

- Views and composables own screen state and user actions; stores persist and expose shared state; utils implement domain rules.
- Stores own all Dexie writes and refresh their reactive list after every mutation.
- Statistics count closed events only.

## Tests and tooling

- Unit tests (Vitest) cover logic only: `utils/`, composables, and stores (`fake-indexeddb`). `.vue` files are not unit-tested; Playwright covers their behavior.
- Tests sit beside the file they cover as `<name>.test.ts`.
- Config: `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `eslint.config.js`, `.prettierrc`, `.editorconfig`, `.github/workflows/deploy.yml` (Pages deploy on `main`).

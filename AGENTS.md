# Repository Guidelines

## Architecture

- `src/services/` — TMDB HTTP calls, mapping, and error helpers (`api.ts`, `catalog.services.ts`).
- `src/queries/` — Pinia Colada queries and cache configuration (`catalog.queries.ts`).
- `src/composables/` — reusable reactive logic (`useCatalogList.ts`, `usePoster.ts`).
- `src/views/` and `src/components/` — UI; do not call `services/catalog.services.ts` directly from components or views (go through `src/queries/`).
- `src/types/` — shared domain types (`catalog.types.ts`).

## Script Order (Vue Components & Composables)

Keep top-level statements in `<script setup lang="ts">` and inside composable functions (`src/composables/*.ts`) in this exact order, omitting any unused section:

1. `imports` (module top level)
2. Local `type` / `interface` declarations (module top level)
3. `defineEmits` (`emit`) — components only
4. `defineProps` (`props`) — components only
5. Context composables (`useRoute`, `useRouter`, `useId`, etc.)
6. Reactive state and data:
   - `ref` / `reactive`
   - `computed` and data composables (`usePoster`, `use*Query`, `useCatalogList`, etc.)
   - If a data composable takes a `computed` input and another `computed` reads its output, follow the dependency order.
7. `watch`
8. Functions — always use `function name() {}` declarations (never `const name = () => {}`)
9. Lifecycle hooks (`onMounted`, `onUpdated`, `onBeforeUnmount`, etc.)
10. `return` — composables only

For composables, keep any module-level pure helper `function` declarations outside the exported `use*` function, after module-level types.

## UI & Language Conventions

- **Icons**: use `<AppIcon name="..." />` with entries registered in `src/assets/icons/index.ts` and `src/assets/icons/sprite.svg` instead of inline icon SVGs.
- **Styling**: use CSS custom properties from `src/assets/styles/tokens.css` rather than hardcoded colors.
- **Language**: write code, comments, UI copy, and tests in English (even when the prompt is in Spanish).

## Testing

- Unit tests live in `tests/unit/*.spec.ts` using Vitest, Vue Test Utils, and `jsdom`.
- Reuse shared fixtures/helpers from `tests/helpers.ts`.
- Hook integration checks live in `scripts/verify-git-hooks.js` and run with `npm run test:hooks`. They use temporary repositories and invoke `git hook run pre-commit` without creating commits or changing the project's index.

## Repository Notes

- Do not read, modify, or commit `.env.local` (holds `VITE_TMDB_API_KEY`).
- In `vite.config.ts`, `base` is `/vue-movies/` for production builds (GitHub Pages).

## Verification

`npm ci` enables Husky through the `prepare` script. The only project pre-commit hook is `.husky/pre-commit`; `core.hooksPath` must point to `.husky/_`.

Before each commit, the hook runs these steps in order:

1. lint-staged runs ESLint with `--fix`, then Prettier with `--write`, on staged `js`, `ts` and `vue` files. Other supported staged text files run through Prettier only. Patterns in `.lintstagedrc.json` do not overlap, and commands for the same file run sequentially.
2. `npm run typecheck` checks the entire working tree with `vue-tsc --noEmit`, including unstaged changes.
3. `npm run test:unit` runs the full unit suite.

Autofixes are staged automatically. Keep lint-staged's default backup and unstaged-change protection enabled; do not replace them with a blanket `git add` or global autofix. A failure at any step blocks the commit and prevents subsequent steps.

GitHub Actions performs all global checks without autofix. Run them locally before finishing quality-tooling changes (not after every individual edit):

- `npm run lint` (ESLint, including `vue/define-macros-order`)
- `npm run typecheck` (`vue-tsc --noEmit`)
- `npm run test:unit` (Vitest)
- `npm run format:check` (Prettier)
- `npm run test:hooks` (isolated Git-hook integration checks)
- `npm run build` (production build)

Keep the existing deployment manual. Do not trigger deployment or create commits without an explicit request.

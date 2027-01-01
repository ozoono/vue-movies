# vue-movies

[![Vue 3](https://img.shields.io/badge/Vue.js-3-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![Pinia Colada](https://img.shields.io/badge/Pinia_Colada-FFD859?style=for-the-badge&logo=pinia&logoColor=black)](https://pinia-colada.esm.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)](https://eslint.org/)
[![Prettier](https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=black)](https://prettier.io/)

> A movie, TV show and people explorer built with Vue 3, Composition API and TypeScript. Browse top-rated titles, discover upcoming movies and TV shows currently on air, and explore popular people. Search across the catalog and load more results as you explore.
>
> Open any title to view its synopsis, release or first-air date, genres, cast and average rating without leaving the current page. People have their own profiles with biographies and filmographies. Catalog information and images are provided by [TMDB](https://www.themoviedb.org/).

<p align="center">
  <img src="./docs/screenshot.png" alt="Vue Movies & TV Shows" width="684" />
</p>

<p align="center">
  <a href="https://ozoono.github.io/vue-movies/">Live demo</a>
</p>

## Stack

- Vue 3 with Composition API.
- TypeScript.
- Vite.
- Vue Router.
- Pinia Colada.
- ESLint.
- Prettier.
- Vitest.
- Vue Test Utils.
- [Node.js 26](https://nodejs.org/en/download/current).

## Notes

- [Pinia Colada](https://pinia-colada.esm.dev/) caches API requests and paginated results to avoid repeated requests. The cache resets on page reload.

## Configuration

Fetching movie, TV show and people data requires a personal [TMDB API key](https://www.themoviedb.org/settings/api). Create a local environment file:

```bash
cp .env.example .env.local
```

Set `VITE_TMDB_API_KEY` in `.env.local` before starting the app or creating a production build.

## Run locally

```bash
npm ci
npm run dev
```

Open the local URL shown in the terminal.

## Quality checks

`npm ci` installs the Git hooks automatically through Husky. Before each commit:

- lint-staged runs ESLint autofix, then Prettier, on staged JavaScript, TypeScript and Vue files. Staged CSS, JSON, Markdown, HTML and YAML files are formatted with Prettier.
- The global TypeScript check (`vue-tsc --noEmit`) and unit tests run next. Type checking includes unstaged working tree changes.

Autofixes are staged automatically; unstaged changes are preserved. A failed check blocks the commit. The full format check runs in CI instead of the pre-commit hook.

GitHub Actions runs global lint, format, types, unit tests, hook verification and build without autofix. The existing deployment remains manual.

Run the same global checks locally with:

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test:unit
npm run test:hooks
npm run build
```

`npm run test:hooks` uses temporary repositories to verify autofix, preservation of unstaged changes and failure handling without creating commits or changing this repository's index.

## Build

```bash
npm run build
npm run preview
```

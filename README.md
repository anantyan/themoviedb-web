# CineAtlas — TheMovieDB Cinema Discovery (`themoviedb-web`)

[![CI & Deploy GitHub Pages](https://github.com/anantyan/themoviedb-web/actions/workflows/ci-deploy.yml/badge.svg)](https://github.com/anantyan/themoviedb-web/actions/workflows/ci-deploy.yml)

Lightweight **Dark Cinema React 19 SPA** powered by **TMDB API (v3 Key & v4 Bearer Token)** with built-in Curated Preview Mode and automatic GitHub Pages CI/CD.

- **Live App**: https://anantyan.github.io/themoviedb-web/
- **Tech Stack**: React 19, Vite, TypeScript (Strict), Tailwind CSS v4, TanStack Router (`HashHistory`) & Query v5, Zustand 5 (`localStorage` persistence), Motion (`LazyMotion`), Phosphor Icons, Biome, Vitest.

## Manual TMDB API Key Setup
1. Open the live site and click **Add API Key** in the top navigation bar.
2. Paste either your **TMDB v3 API Key** or **TMDB v4 Read Access Token** (`eyJ...`) — the client detects the key type automatically and verifies it against `/configuration`.
3. Optionally configure repository secret `VITE_TMDB_API_KEY` if you want a baked build-time key in GitHub Actions.

## Local Development
```bash
npm install
npm run dev
npm run format && npm run typecheck && npm run check && npm run test && npm run build
```

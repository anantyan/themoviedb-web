# CineAtlas — TheMovieDB Cinema Discovery (`themoviedb-web`)

[![CI & Deploy GitHub Pages](https://github.com/anantyan/themoviedb-web/actions/workflows/ci-deploy.yml/badge.svg)](https://github.com/anantyan/themoviedb-web/actions/workflows/ci-deploy.yml)

Lightweight **Dark Cinema React 19 SPA** powered by **TMDB API (v3 Key & v4 Bearer Token)** with **Fluent Design 2 Hybrid** polish, Curated Preview fallback, and automatic GitHub Pages CI/CD.

- **Live App**: https://anantyan.github.io/themoviedb-web/
- **Tech Stack**: React 19, Vite, TypeScript (Strict), Tailwind CSS v4, TanStack Router (`HashHistory`) & Query v5, Zustand 5 (`localStorage` persistence), Motion (`LazyMotion`), Phosphor Icons, Biome, Vitest.

## Features
- **Fluent Design 2 Hybrid UI**: Dark Acrylic translucent header/nav, crisp surface cards with hairline specular strokes, active 3px gold indicator bar, and consistent 4px/8px margin & padding rhythm.
- **Spotlight Hero & Discovery Catalog**: Trending / Popular / Top Rated / Upcoming / TV Series + search & genre filtering.
- **Detail Theater**: Cast strip, trailer modal (`youtube-nocookie`), recommendations, dan persistent Watchlist/Favorites (`localStorage`).
- **Build-Time Secret Key**: TMDB API key disuntikkan via GitHub Actions Secret (`VITE_TMDB_API_KEY`) saat CI build tanpa tombol API key di antarmuka pengguna.

## Konfigurasi & Rotasi API Key
Lihat panduan lengkap di [`docs/API_KEYS.md`](docs/API_KEYS.md) untuk cara memperbarui `VITE_TMDB_API_KEY` di **GitHub Secrets**, CLI `gh`, maupun `.env.local`.

## Local Development
```bash
npm install
cp .env.example .env.local
npm run dev
npm run format && npm run typecheck && npm run check && npm run test && npm run build
```

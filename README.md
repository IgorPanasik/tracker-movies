# Tracker Movies

A movie discovery app built with React, TypeScript and the TMDB API. Search films, browse what is trending this week, open a movie page with cast and details, and watch the trailer without leaving the app.

**Live demo:** https://tracker-movies.vercel.app

## Features

- Search with a 500 ms debounce; the query lives in the URL (`?q=`) so results survive reload and back/forward navigation.
- Popular movies on the home page plus a weekly trending row.
- Numbered pagination with up to 10 pages; the page lives in `?page=` and a new search resets it.
- Movie page with poster, rating, runtime, genres, overview, top cast and a trailer modal.
- Trailer modal closes on the close button, `Escape` or a click on the backdrop; page scroll is locked while it is open.
- Responsive layout: five trending movies on wide screens, a horizontal scroll row on smaller screens.
- Custom 404 for unknown routes, an error boundary for render errors and a scroll-to-top button.
- TMDB token stays on the server: the browser only talks to `/api` and `/tmdb-img`.

## Tech stack

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4
- React Router 8
- Vercel Functions for the TMDB proxy

## How it works

```
browser -> /api/movies      -> Vercel Function -> TMDB API
browser -> /tmdb-img/w500/* -> Vercel rewrite  -> image.tmdb.org
```

The API read token lives in the `TMDB_API_KEY` environment variable on Vercel and never reaches the client bundle. Poster requests are proxied through the same domain, so the app does not depend on the visitor's access to `image.tmdb.org`.

## Routes

| Path | Page |
|---|---|
| `/` | Search, trending, popular movies |
| `/movie/:id` | Movie details, cast, trailer |
| `*` | 404 page |

`vercel.json` rewrites `/movie/:id` to `index.html`, so direct links work. Unknown paths are served by `public/404.html`.

## Getting started

```bash
npm install
npm run dev
```

`npm run dev` starts Vite on `http://localhost:5173`. By default Vite proxies `/api` and `/tmdb-img` to the deployed app, so the frontend works without a local TMDB token.

To run the Vercel Functions locally, create `.env.local` from `.env.example`, add a TMDB API Read Access Token, then run:

```bash
npx vercel dev
```

The first run asks you to log in and link the project.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server with proxy to the deployed API |
| `npm run build` | Production build to `dist` |
| `npm run typecheck` | TypeScript check without emitting |
| `npm run lint` | ESLint |
| `npm run preview` | Preview the production build |

## Project structure

```
server/
  tmdb.ts          shared method, auth, fetch and error helpers
api/
  movies.ts        GET /api/movies?query=&page=
  trending.ts      GET /api/trending
  movie/[id].ts    GET /api/movie/:id
public/            static assets and 404.html
src/
  api/tmdb.ts      client for /api and poster URLs
  components/      Search, MovieCards, TrendingCard, Pagination, MovieHero,
                   MovieCast, TrailerModal, ErrorBoundary, ...
  hooks/           useDebounce, useMovies, useMovieDetails
  pages/           HomePage, MoviePage, NotFoundPage
  types/tmdb.ts    TMDB response types
  App.tsx          routes and layout
  index.css        Tailwind theme and component classes
```

## Deployment

The project is deployed on Vercel. Add `TMDB_API_KEY` in Project Settings → Environment Variables, then deploy:

```bash
npx vercel --prod
```

## Roadmap

- Favorites stored in `localStorage`.
- Tests with Vitest, React Testing Library and MSW.
- Lighthouse pass and responsive `srcSet` for posters.

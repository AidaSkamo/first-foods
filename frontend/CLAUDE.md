# Frontend rules (Next.js)

Read the root [CLAUDE.md](../CLAUDE.md) first. These rules add to it.

## Stack

- Next.js 16 (latest stable) with the App Router, TypeScript in `strict` mode
- **This Next.js is newer than most training data.** Before using an API you're not sure of, read the bundled docs in `node_modules/next/dist/docs/` (see `AGENTS.md`, which `next dev` keeps up to date).
- npm as the package manager (commit `package-lock.json`)
- CSS Modules plus global CSS variables for styling. No CSS framework or component library unless a ticket says so.
- ESLint with the Next.js config

## Folder layout

```
frontend/
├── src/
│   ├── app/          routes (App Router): page.tsx, layout.tsx, route folders
│   ├── components/   reusable UI, one folder per component (Component.tsx + Component.module.css)
│   ├── lib/          api client, date helpers, local storage, schedule logic
│   ├── data/         static content: foods.json, recipes.json, sources.json (D7)
│   └── styles/       globals.css: theme variables, reset, print rules
└── public/           static files (manifest, images); the app icon is src/app/icon.svg
```

## Talking to the backend

- **Call only relative `/api/...` URLs.** `next.config` forwards `/api/*` to the backend at `BACKEND_URL` (D5). Never put the backend's host in browser code.
- All requests go through one small client in `src/lib/api.ts`. It sends cookies (`credentials: "include"`), parses the shared error format `{code, message, details}` and turns it into a typed error.
- Request and response types must match `docs/api/openapi.yaml`.
- **The backend may be asleep** on the free tier (30–60+ seconds to wake). Never block the UI on it. Show a "connecting…" state, keep working from data saved on the device, and retry quietly.

## Food and recipe data

- The 100 foods, recipes, meal slots and sources are static JSON in `src/data/` (D7). They're taken from `legacy/first-foods.html` (the `RAW`, `RR`, `RHYTHM`, `SLOTS` and `SOURCES` arrays).
- Keep the wording of food guidance and sources exactly as in the legacy app unless a ticket says otherwise.

## Styling

- Carry over the legacy app's look: the theme colors (green `#2d6a4c`, background `#f4f7f2`), light and dark themes via CSS variables in `globals.css`, and the print styles.
- Mobile first. Every page must work at 360 px wide and print cleanly.
- Accessibility: semantic HTML, labels on every input, visible focus, enough color contrast, all actions reachable by keyboard.

## Components

- Server Components by default. Add `"use client"` only where a component needs state, effects or browser APIs.
- Every interactive element gets a kebab-case `data-testid` (root CLAUDE.md), e.g. `data-testid="nav-recipes"`, `data-testid="food-tick-avocado"`.

## Configuration

| Variable | Meaning |
|---|---|
| `BACKEND_URL` | Where `/api/*` is forwarded, e.g. `http://localhost:8080` locally. Read at **build** time: after changing it, restart `npm run dev` or redeploy. |

`frontend/.env.example` lists every variable. Real values go in `.env.local` (git-ignored) or in Vercel's settings.

## Running locally

- Install: `npm install`
- Dev server: `npm run dev` (http://localhost:3000)
- Lint and build: `npm run lint` then `npm run build`

## Tests

None (D9).

# First Foods Planner: frontend

Next.js 16 (App Router, TypeScript). The rules for working on it are in [CLAUDE.md](CLAUDE.md).

## What you need

- **Node.js 20 or newer** (with npm)

## Run it locally (PowerShell)

Run these from the `frontend` folder.

1. Install dependencies (the first time, and whenever `package.json` changes):

   ```powershell
   npm install
   ```

2. Start the dev server:

   ```powershell
   npm run dev
   ```

3. Open http://localhost:3000.

The page shows **Backend: OK** when the backend is running at `http://localhost:8080` (see [backend/README.md](../backend/README.md)), and **Backend: connecting…** while it isn't. It keeps retrying every 10 seconds, so starting the backend later turns it to OK without a reload.

## How the frontend reaches the backend

The browser only ever calls this app's own `/api/...` addresses. `next.config.ts` forwards them to the backend at `BACKEND_URL` (ROADMAP D5). That keeps login cookies on one site and hides the backend's address from browser code.

| Variable | Meaning | Default |
|---|---|---|
| `BACKEND_URL` | Where `/api/*` is forwarded | `http://localhost:8080` |

To point at a different backend locally, copy `.env.example` to `.env.local` and change it. It's read at build time, so restart `npm run dev` after a change. On Vercel, set it in the project's environment variables and redeploy.

## Checks

| What | Command | Expected |
|---|---|---|
| Lint | `npm run lint` | No errors |
| Production build | `npm run build` | Build finishes |
| Run the production build | `npm run build` then `npm start` | Same page at http://localhost:3000 |

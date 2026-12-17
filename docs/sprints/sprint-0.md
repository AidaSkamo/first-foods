# Sprint 0: Foundations

**Goal:** an empty but real system: a public repo with conventions, a Spring Boot backend and a Next.js frontend both deployed, the database connected, and automated build and lint checks on every PR.

**Done when:** the frontend's live link shows "Backend: OK" (read from the backend's health endpoint through `/api`), and every PR runs the build and lint checks.

**Owner time:** about 6 hours. Roughly 2 hours of setup (S0-1, S0-7) and 4 hours of reviewing PRs.

## Order and parallel work

```
S0-1 (owner) ─> S0-2 + S0-5 (one session) ─┬─> S0-3 backend  ──┐
                                           └─> S0-4 frontend ──┼─> S0-6 checks ─> S0-8 deploy
S0-7 (owner, any time before S0-8) ────────────────────────────┘
S0-9 PR walkthrough: optional, do it alongside the first PR review
```

S0-3 and S0-4 run as **two sessions at the same time**. They touch different folders and share only the contract from S0-5.

---

### S0-1: Create the repo ✅ Done (2026-12-16)
**As the** owner, **I want** a public GitHub repo with the project's folder layout, **so that** agents have one place to work.

**Acceptance criteria**
- Given GitHub, when I open the repo `first-foods`, then it is public and has the folders `backend/`, `frontend/`, `docs/` and `legacy/`.
- Given the repo, when I look in `legacy/`, then it holds the current app (`first-foods-app/`, `first-foods.html`, `tools/`).
- Given the repo, when I open `.gitignore`, then it excludes `.env*` (except `.env.example`), `node_modules/`, `target/`, `.next/` and IDE folders.
- Given repo settings, when I open Code security, then secret scanning and push protection are on.
- Given the repo, when I open the README, then it says what the project is and links to `docs/ROADMAP.md`.

**Out of scope:** any app code.
**Area:** ops   **Parallel with:** none (first)
**Owner effort:** create the empty repo on GitHub and turn on secret scanning and push protection (Settings → Code security). An agent does the rest: folders, moving files, `.gitignore`, README, first push.

---

### S0-2: Conventions for agents (CLAUDE.md)
**As the** owner, **I want** every agent session to follow the same rules, **so that** the code stays consistent across sessions.

**Acceptance criteria**
- Given the repo root, when an agent starts, then `CLAUDE.md` tells it: read `docs/ROADMAP.md`, one ticket per branch named `feat/<ticket-id>-short-name`, PRs link their ticket, update `docs/api/openapi.yaml` before changing the API, no secrets in code, no test automation except the login tests (D9), and add `data-testid` to every interactive element.
- Given `backend/CLAUDE.md`, then it gives the package layout, how to run locally, the error response format and database migration rules (Flyway only, never edit a merged migration).
- Given `frontend/CLAUDE.md`, then it gives the folder layout, how the frontend calls the backend (only through `/api`), and styling conventions.

**Out of scope:** app code.
**Area:** docs   **Parallel with:** S0-5 (same session)

---

### S0-3: Backend skeleton
**As a** developer, **I want** a running Spring Boot app connected to Postgres, **so that** later sprints can add features.

**Acceptance criteria**
- Given `backend/`, when I run it locally with the documented command, then it starts on Java 21 with Spring Boot 4 and Maven.
- Given it is running, when I call `GET /api/health`, then I get `200` with `{"status":"ok","db":"ok"}`, where `db` reflects a real database check.
- Given a fresh database, when the app starts, then Flyway applies the migrations (a first empty baseline migration).
- Given the code, when I search it, then the database URL, user and password come only from environment variables, and `backend/.env.example` lists them with fake values.
- Given `backend/Dockerfile`, when it's built, then it produces a small runnable image (the free host deploys Java through Docker).
- Given the app, when I call the health endpoint, then CORS and Spring Security allow it without login. Every other route is denied by default.

**Out of scope:** login and user tables (Sprint 2).
**Area:** backend   **Parallel with:** S0-4

---

### S0-4: Frontend skeleton
**As a** visitor, **I want** a placeholder home page that shows whether the backend is up, **so that** we can see the full chain working.

**Acceptance criteria**
- Given `frontend/`, when I run it locally with the documented command, then Next.js (App Router, TypeScript) starts and ESLint passes.
- Given the home page, when the backend is up, then it shows "Backend: OK". When the backend is down or waking up, it shows "Backend: connecting…" without crashing.
- Given `next.config`, when the browser calls `/api/*`, then the request is forwarded to the backend URL from the `BACKEND_URL` environment variable (D5). The browser never calls the backend host directly.
- Given the page, when I inspect it, then the status element has `data-testid="backend-status"`.
- Given `frontend/.env.example`, then it lists `BACKEND_URL` with a local default.

**Out of scope:** the real planner UI (Sprint 1).
**Area:** frontend   **Parallel with:** S0-3

---

### S0-5: API contract started
**As a** developer, **I want** a single OpenAPI file, **so that** backend and frontend agree on the API before coding.

**Acceptance criteria**
- Given `docs/api/openapi.yaml`, when I open it, then it describes `GET /api/health` and a shared error format (`{"code","message","details"}`).
- Given the file, when I paste it into an online OpenAPI validator (editor.swagger.io), then it shows no errors.

**Out of scope:** login endpoints (Sprint 2).
**Area:** docs   **Parallel with:** S0-2 (same session)

---

### S0-6: Automated checks on every PR
**As the** owner, **I want** each PR checked automatically, **so that** broken code never reaches `main`.

**Acceptance criteria**
- Given a PR that changes `backend/`, when it's opened, then a GitHub Actions job builds the backend with Maven.
- Given a PR that changes `frontend/`, when it's opened, then a job runs the frontend lint and build.
- Given a PR that changes only `docs/`, then neither build runs (both checks show as skipped, which GitHub counts as passing).
- Given a failing job, when I look at the PR, then merging is blocked (branch protection on `main` requires the checks "Detect changes", "Backend" and "Frontend" to pass). No approval is required: GitHub doesn't let the owner approve their own PRs, so the owner's review is the merge itself.

**Out of scope:** test suites (D9: login tests arrive in Sprint 2).
**Area:** ops   **Parallel with:** none (needs S0-3 and S0-4)
**Owner effort:** turn on branch protection for `main` if the agent can't do it with your permissions.

---

### S0-7: Hosting accounts (owner only)
**As the** owner, **I want** free accounts on the hosts, **so that** the app can be deployed.

**Acceptance criteria**
- Given Neon, when I sign in, then there is a project in an **EU region** with a `main` database and a separate `dev` branch, and I have both connection strings.
- Given Render (or Koyeb), when I sign in, then my GitHub account is connected.
- Given Vercel, when I sign in, then my GitHub account is connected.
- Given all three, then no secret has been pasted into the repo, a ticket or a chat. They go only into the hosts' environment-variable settings.

**Out of scope:** email service (Sprint 3).
**Area:** ops   **Parallel with:** anything (any time before S0-8)
**Owner effort:** all of it. Agents can't create accounts or handle passwords. About 1–1.5 hours.

---

### S0-8: First deploy
**As a** visitor, **I want** live links, **so that** the project is real from day one.

**Acceptance criteria**
- Given Render (or Koyeb), when `main` changes in `backend/`, then the backend redeploys from its Dockerfile, with database settings from environment variables pointing at Neon `main`.
- Given Vercel, when `main` changes in `frontend/`, then the frontend redeploys with `BACKEND_URL` set to the live backend.
- Given a PR, when it's opened, then Vercel posts a preview link on it.
- Given the live frontend link, when I open it, then it shows "Backend: OK" (possibly after a wake-up delay).
- Given `docs/ROADMAP.md`, then the live links are added to it.

**Out of scope:** custom domain.
**Area:** ops   **Parallel with:** none (last)
**Owner effort:** paste the environment variables into each host's settings, following the agent's list.

---

### S0-9: PR review walkthrough (optional)
**As the** owner, **I want** a guided first review, **so that** I'm confident reviewing PRs on GitHub.

**Acceptance criteria**
- Given the first real PR (likely S0-2), when I review it with Claude, then I've read the diff, left a comment, approved it and merged it myself.
- Given the PR, when I open the preview link (from S0-8 on), then I know how to check it against the acceptance criteria.

**Area:** docs   **Parallel with:** any review

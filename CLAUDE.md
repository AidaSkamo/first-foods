# First Foods Planner: rules for every agent session

A planner that helps parents introduce 100 foods to a baby between 6 and 12 months. Version 1 rebuilds the original single-page app with a Java (Spring Boot) backend and a Next.js frontend, and adds accounts plus syncing progress across devices.

**Read [docs/ROADMAP.md](docs/ROADMAP.md) before starting any ticket.** It holds the scope, the decisions (D1–D10) and the sprint plan. Tickets live in `docs/sprints/`.

## Repo layout

| Folder | What | More rules |
|---|---|---|
| `backend/` | Spring Boot API | [backend/CLAUDE.md](backend/CLAUDE.md) |
| `frontend/` | Next.js app | [frontend/CLAUDE.md](frontend/CLAUDE.md) |
| `docs/` | Roadmap, sprint tickets, API contract (`docs/api/openapi.yaml`) | |
| `legacy/` | The original app. It's the reference for features, food data, recipes and styling. **Read it, never change it** unless a ticket says so. | |

## How work flows

1. Work on exactly **one ticket per branch**: `feat/<ticket-id>-short-name`, e.g. `feat/S1-3-calendar`. For fixes use `fix/<ticket-id>-short-name`.
2. Start commit messages with the ticket ID, e.g. `S1-3: Add month calendar grid`.
3. Open a pull request into `main` using the template in `.github/pull_request_template.md`. Link the ticket and list how the owner can check each acceptance criterion.
4. **Never merge a PR and never push to `main`.** The owner reviews, checks the preview deploy and merges.
5. Keep PRs small: one ticket, ideally under ~400 changed lines (generated files and data excluded).
6. If a ticket is unclear or conflicts with the roadmap, stop and ask the owner. Don't guess at scope.

## Rules

- **The API contract comes first (D6).** Any change to an endpoint, request, response or error goes into `docs/api/openapi.yaml` in the same PR, before or alongside the code. The backend implements the contract and the frontend calls it. Never let them drift apart.
- **No secrets in the repo, ever.** The repo is public. Configuration comes from environment variables. Commit only `.env.example` files with fake values. Never paste a real secret into code, a ticket, a PR or a commit message.
- **No test automation (D9).** Test automation will be a separate portfolio project. Don't add unit, integration, end-to-end or snapshot tests, test frameworks or test folders. **The one exception:** backend tests for login, tokens and password handling (from Sprint 2 on). Keep them small and keep them passing.
- **Keep the app easy to test later (roadmap section 7):**
  - every interactive element (button, link, input, checkbox, tab, dialog) gets a `data-testid` in kebab-case, e.g. `data-testid="food-tick-avocado"`
  - `docs/api/openapi.yaml` always matches the real API
- **Privacy by default.** Store only what a ticket needs. No analytics or tracking scripts. No third-party calls from the browser except fonts already used by the legacy app.
- **Content is not medical advice.** Keep the disclaimer and sources from the legacy app wherever food guidance is shown.
- **Dependencies:** prefer the standard library and the framework's built-in features. A new dependency must be well-maintained and widely used, and the PR must say why it's needed.

## Environment

- The owner develops on **Windows**. Write commands that work in PowerShell, or give both PowerShell and bash versions in docs.
- Line endings are LF in the repo (`.gitattributes`). Don't change that.
- The commit name and email are set per repo. Don't change git config.
- Hosting (D10, free tiers): frontend on Vercel, backend on Render or Koyeb via Docker, Postgres on Neon (EU region).

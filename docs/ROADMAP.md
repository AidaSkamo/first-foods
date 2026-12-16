# First Foods Planner: Roadmap

Last updated: 2026-12-16

## 1. Product

A planner that helps parents introduce 100 foods to a baby between 6 and 12 months: when to offer each food, how to serve it, a calendar to tick foods off, recipes built from foods already introduced, and printable versions of everything.

**Audience:** public product, users worldwide. We plan to GDPR standards from day one.

**Today:** a single-page web app (`first-foods-app/`, built from `first-foods.html`) that saves ticks on the device only.

### Version 1 scope

In:
- The current planner rebuilt in Next.js: calendar, 100 foods, recipes, week plan and prep, print.
- Accounts: sign up, verify email, log in, log out, reset password.
- Sync: start date and ticks saved to the account, the same on every device.
- Moving ticks already saved on a device into the account on first login.
- Privacy basics: privacy policy, terms, delete account, export my data.

Out (later):
- Reaction or allergy log. This is health data about a child and raises the privacy bar.
- More than one baby per account.
- Sharing a plan with a partner or caregiver.
- Paid features.

## 2. Roles

| Who | Does |
|---|---|
| **Owner (you)** | Product owner and tech lead. Writes tickets with acceptance criteria, checks each PR on its preview deploy, merges, decides scope. |
| **Planning agent** | Turns a ticket into a technical plan, and updates the API contract when the API changes. |
| **Implementer sessions** | Write the code for one ticket each, on their own branch, and open a PR. |
| **Review agents** | Run `/code-review` on every PR, and `/security-review` on any PR touching login, tokens or user data. |

Test automation (end-to-end, API, regression, performance) is **not** part of this repo. It will be a separate portfolio project once the app is done. See section 7.

## 3. Decisions

| # | Decision | Reason |
|---|---|---|
| D1 | One public GitHub repo: `/backend`, `/frontend`, `/docs`, `/legacy` | Agents see the whole system, and one PR can change the API contract and both sides together. Public for now. |
| D2 | Backend: Java 21, Spring Boot 4, Maven, PostgreSQL, Flyway, Spring Security | Standard, well documented, and agents know it well. |
| D3 | Frontend: Next.js (App Router), TypeScript | Owner's choice. |
| D4 | Login built in-house with Spring Security. Passwords hashed with Argon2 or BCrypt. Short-lived access token plus a refresh token, both in `httpOnly`, `Secure`, `SameSite` cookies, never in `localStorage`. | Full control, and scripts on the page can't read the tokens. |
| D5 | Next.js forwards `/api/*` to the Java backend | Frontend and backend are on different hosts, and browsers block login cookies across sites. Forwarding keeps everything on one site. |
| D6 | Contract first: an OpenAPI file at `docs/api/openapi.yaml` is updated **before** the code | Lets backend and frontend work run in parallel, and becomes the spec for the later test project. |
| D7 | Food and recipe data is static JSON in the frontend. The backend stores only user data: account, baby's start date, ticks. | The content is the same for every user. |
| D8 | When two devices disagree about a food, the last change wins (per food, by timestamp) | Simple, and good enough for ticks. |
| D9 | No test automation in this repo, with one exception: the agents keep a small set of backend tests for login and tokens | A safety net on the part that can hurt users. The owner doesn't write or maintain them. |
| D10 | Free hosting tiers only | Budget. See section 5 for the catches. |

## 4. Architecture

```
Browser ──> Next.js on Vercel ──/api/*──> Spring Boot on Render (or Koyeb) ──> Postgres on Neon (EU region)
                                                │
                                                └──> Email service (Resend or Brevo): verification and reset emails
```

Rules for a public repo:
- No secrets in code, ever. Secrets live in host environment variables and in GitHub Actions secrets.
- `.env*` files are in `.gitignore`. Only `.env.example` files are committed.
- GitHub secret scanning and push protection are turned on (both free for public repos).

## 5. Hosting (free tiers: check current limits when setting up)

| Part | Service | Catch |
|---|---|---|
| Frontend | Vercel (Hobby) | Non-commercial use only. Move to a paid plan before charging money. Builds a preview deploy for every PR. |
| Backend | Render or Koyeb (free web service, deployed with Docker) | Goes to sleep when idle. A sleeping Spring Boot app takes 30–60+ seconds to wake. Mitigation: ticks save on the device first and sync when the backend wakes; the app shows a "connecting" state. Upgrade later for about $7/month. |
| Database | Neon (free, EU region) | Small storage and limited backups. |
| Email | Resend or Brevo (free) | Daily sending limits. |
| Automated build and lint checks | GitHub Actions | Free for public repos. |

## 6. Sprints

Each sprint is 2 weeks, with about 6–8 owner hours per sprint (mostly reviewing). Done means the owner has checked the work on the preview deploy and is happy with it.

| Sprint | Goal | Done when |
|---|---|---|
| **0: Foundations** | Repo, CLAUDE.md conventions, automated build and lint checks, "hello world" frontend and backend deployed, database connected, API contract started | Both links are live, the frontend shows the backend's health, and checks run on every PR. Tickets: [sprints/sprint-0.md](sprints/sprint-0.md) |
| **1: Port the planner** | Rebuild the current app in Next.js with no accounts: calendar, foods, recipes, week plan, print, ticks saved on the device | Same features as the current app |
| **2: Backend login** *(runs alongside sprint 1)* | Sign up, log in, log out, token refresh, a "who am I" endpoint, password hashing, limits on failed logins | Login tests pass and the security review is clean |
| **3: Frontend login + email** | Sign-up and login pages, email verification, password reset | The owner creates an account end to end on the live site |
| **4: Sync** | Progress API for start date and ticks. On first login, device ticks move into the account. Last change wins on conflicts. | A tick on a phone appears on a laptop |
| **5: Launch readiness** | Privacy policy, terms, delete account, export my data, full security review, uptime and error monitoring, wake-up handling, beta with friends | Beta testers sign off and the owner approves the launch |

Rough timeline: about 12 weeks to a public launch.

## 7. Ready for the later test project

These habits keep the future test-automation project easy:
1. Every interactive element gets a stable `data-testid`.
2. `docs/api/openapi.yaml` always matches the real API.
3. A separate test environment with seed data, so tests never touch real users.

## 8. How work flows

1. **Owner** writes a ticket from the template below.
2. **Planning agent** adds a technical plan and contract changes to the ticket.
3. **Implementer session** works on its own branch (`feat/<ticket-id>-short-name`) and opens a PR that links the ticket.
4. **Review agents** run `/code-review` on every PR, plus `/security-review` on login and user-data work.
5. **Owner** checks the Vercel preview against the acceptance criteria, then merges or sends it back with comments.

Rules for parallel work:
- No more than **2 implementer sessions** at once, so PRs don't pile up waiting for review.
- Run work in parallel only when the files don't overlap (for example `/backend` vs `/frontend`) and the API contract is already merged.
- Login and token changes always get a human review, even when the agent reviews pass.

### Ticket template

```markdown
### <ID>: <title>
**As a** <user>, **I want** <goal>, **so that** <reason>.

**Acceptance criteria**
- Given <state>, when <action>, then <result>.

**Out of scope:** <what this ticket does not do>
**Area:** backend | frontend | docs | ops     **Parallel with:** <ticket IDs or none>
**Owner effort:** <manual steps the owner must do, if any>
```

## 9. Risks

| Risk | Mitigation |
|---|---|
| Security bugs in the in-house login | Security review agent on every login PR, login tests, owner review, a full review in Sprint 5 |
| Owner review time is the bottleneck | Max 2 parallel sessions, small tickets, preview deploys for quick checks |
| Backend wake-up delay on the free tier | Ticks save on the device first, a "connecting" state in the UI, paid tier when users grow |
| Leaked secrets in the public repo | Push protection, `.gitignore`, environment variables only |
| Free-tier terms change | Hosting choices recorded here; the app is plain Docker plus Next.js, so it can move hosts |
| Users treat the app as medical advice | Keep the existing disclaimer and sources section |

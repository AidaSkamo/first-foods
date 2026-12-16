## Ticket

<!-- e.g. S1-3: Month calendar grid, with a link to the ticket in docs/sprints/ -->

## What changed

<!-- A few bullets in plain words. -->

## How to check it

<!-- One line per acceptance criterion: where to click or what to run, and what you should see. -->

- [ ] AC 1:
- [ ] AC 2:

## Checklist

- [ ] One ticket only, on its own branch
- [ ] `docs/api/openapi.yaml` updated if the API changed (or no API change)
- [ ] No secrets, and new settings added to `.env.example` with fake values
- [ ] New interactive elements have a `data-testid`
- [ ] No tests added except login/token tests (D9)
- [ ] `/code-review` run, plus `/security-review` for login, tokens or user data

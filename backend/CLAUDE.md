# Backend rules (Spring Boot)

Read the root [CLAUDE.md](../CLAUDE.md) first. These rules add to it.

## Stack

- Java 21, Spring Boot 4 (latest stable 4.x; 3.x is no longer offered or supported), Maven with the Maven Wrapper (`mvnw`, `mvnw.cmd`)
- PostgreSQL, Spring Data JPA, Flyway for schema changes
- Spring Security: login built in-house (D4)
- Packaged with the `backend/Dockerfile` for the free host

## Package layout

Group code by feature, not by layer. Base package: `com.firstfoods`.

```
com.firstfoods
├── FirstFoodsApplication.java
├── common/      shared config, error handling, security config
├── health/      GET /api/health
├── auth/        sign-up, login, logout, tokens (Sprint 2)
└── progress/    start date and ticks (Sprint 4)
```

Inside a feature: `XController` (HTTP only), `XService` (logic), `XRepository` (database), entities, and request/response records (`XRequest`, `XResponse`). Controllers never touch repositories directly.

## API conventions

- Every route starts with `/api`. Paths are in `docs/api/openapi.yaml`. Implement them exactly as written there.
- JSON fields are `camelCase`. IDs are UUIDs. Timestamps are ISO-8601 in UTC (`2026-12-16T18:30:00Z`). Dates without time use `YYYY-MM-DD`.
- **Every error uses one format**, produced by a single `@RestControllerAdvice` in `common/`:

  ```json
  { "code": "VALIDATION_FAILED", "message": "Readable summary", "details": { "email": "must be a valid email" } }
  ```

  `code` is a stable UPPER_SNAKE_CASE string the frontend can branch on. `message` is safe to show to users. `details` is optional. Never put stack traces, SQL or internal class names in an error response.
- Validate request bodies with Jakarta Bean Validation (`@Valid`).

## Security

- **Deny by default.** Every route needs login unless the security config lists it as public. Today only `GET /api/health` is public.
- Passwords are hashed with Spring Security's Argon2 or BCrypt encoder. Never log or return a password, token or hash.
- Tokens go in `httpOnly`, `Secure`, `SameSite=Lax` cookies, never in response bodies or `localStorage` (D4).
- The browser reaches the backend only through the Next.js `/api` forwarding (D5), so CORS stays closed apart from local development.
- Any PR touching `auth/`, `common/` security config or user data gets `/security-review` as well as `/code-review`.

## Database

- Schema changes go only through Flyway migrations in `src/main/resources/db/migration/`, named `V<number>__<what>.sql`, e.g. `V2__create_users.sql`.
- **Never edit a migration that's already merged to `main`.** Add a new one instead.
- Hibernate must not create or change tables: `spring.jpa.hibernate.ddl-auto=validate`.
- Table and column names are `snake_case`.

## Configuration

All settings that differ between environments come from environment variables. `backend/.env.example` lists every one with a fake value. For local runs, copy it to `backend/.env` (git-ignored): the app reads that file if present, and real environment variables win over it.

| Variable | Meaning |
|---|---|
| `DB_URL` | JDBC URL, e.g. `jdbc:postgresql://localhost:5432/firstfoods` |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `PORT` | HTTP port (the host sets it; default `8080`) |
| `APP_CORS_ALLOWED_ORIGINS` | Comma-separated origins allowed to call the API directly (default `http://localhost:3000`; production leaves it at a value the browser never uses, because traffic comes through Next.js) |

Later sprints add token and email settings to this table.

## Running locally

- Database: use a local Postgres (a `backend/compose.yaml` for Docker is fine) or the Neon `dev` branch. Never point local runs at the Neon `main` database.
- Run (PowerShell): `.\mvnw.cmd spring-boot:run` · (bash): `./mvnw spring-boot:run`
- Build: `.\mvnw.cmd -B verify`

## Tests

Only tests for login, tokens and password handling, from Sprint 2 (D9). They live in `src/test/java/com/firstfoods/auth/`. Don't add tests anywhere else.

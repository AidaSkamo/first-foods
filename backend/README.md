# First Foods Planner: backend

Spring Boot 4 API on Java 21. The rules for working on it are in [CLAUDE.md](CLAUDE.md), and the API itself is described in [docs/api/openapi.yaml](../docs/api/openapi.yaml).

## What you need

- **Java 21** (e.g. Eclipse Temurin 21). Maven doesn't need installing: the Maven Wrapper (`mvnw`) downloads it.
- **Docker Desktop**, for the local Postgres database.

## Run it locally (PowerShell)

Run these from the `backend` folder.

1. Start the local database:

   ```powershell
   docker compose up -d --wait
   ```

2. Create your local settings file (once). The values match the local database and aren't secrets:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Start the backend:

   ```powershell
   .\mvnw.cmd spring-boot:run
   ```

   Wait for `Started FirstFoodsApplication` in the output.

4. Open http://localhost:8080/api/health in a browser. You should see:

   ```json
   {"status":"ok","db":"ok"}
   ```

Stop the backend with `Ctrl+C`. Stop the database with `docker compose down`, or `docker compose down -v` to also delete its data.

## Run it locally (bash)

```bash
docker compose up -d --wait
cp .env.example .env
./mvnw spring-boot:run
curl http://localhost:8080/api/health
```

## Useful checks

| What | Command (PowerShell) | Expected |
|---|---|---|
| Health, database up | `curl.exe -i http://localhost:8080/api/health` | `200` and `{"status":"ok","db":"ok"}` |
| Health, database down | `docker compose stop db`, then the same command | `503` and `{"status":"degraded","db":"down"}` |
| Any other route needs login | `curl.exe -i http://localhost:8080/api/anything` | `401` and `{"code":"UNAUTHORIZED","message":"Please log in to continue."}` |
| Build | `.\mvnw.cmd -B verify` | `BUILD SUCCESS` |
| Docker image | `docker build -t first-foods-backend .` | Image builds |

Use `curl.exe`, not `curl`. In Windows PowerShell 5.1, `curl` is an alias that hides the body of error responses.

## Settings

Every setting comes from an environment variable. For local runs they're read from `backend/.env` (copied from `.env.example`). Real environment variables win over that file.

| Variable | Meaning | Local default |
|---|---|---|
| `DB_URL` | JDBC URL of the database | `jdbc:postgresql://localhost:5432/firstfoods` |
| `DB_USER` | Database user | `firstfoods` |
| `DB_PASSWORD` | Database password | (from `.env`) |
| `PORT` | HTTP port | `8080` |
| `APP_CORS_ALLOWED_ORIGINS` | Origins allowed to call the API directly | `http://localhost:3000` |

The app needs the database at startup: Flyway applies migrations and Hibernate checks the schema. If the database goes away while the app is running, `/api/health` answers `503`.

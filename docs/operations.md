# Operations and demo

## Local demo

The catalog is public-read, so reviewers can browse without shared credentials. Start the stack using [Docker Compose](docker.md), sync a small sample with `docker compose --profile sync run --rm sync`, then register a personal account to exercise collection tracking. Never publish a shared demo password or a production database credential.

## Deployment checklist

- Set a unique `CARDS_JWT_SECRET`; do not use the development default.
- Set `CARDS_CORS_ORIGINS` to the exact production frontend origin.
- Set `CARDS_REFRESH_COOKIE_SECURE=true` for HTTPS. With frontend and API custom domains under the same registrable domain, prefer `CARDS_REFRESH_COOKIE_SAMESITE=lax`; use `none` only when a genuinely cross-site deployment requires it.
- Use frontend and API custom domains under the same registrable domain, or put a same-origin proxy in front of the API. Third-party cookie blocking can prevent refresh on unrelated default hosting domains, even with `SameSite=None`.
- Run Alembic once before serving new API code. Compose uses a migration service; Minikube uses `make k8s-migrate`. For Render's single free instance, set the Docker start command to `sh -c 'alembic upgrade head && uvicorn cardtracker.adapters.inbound.http.app:create_app --factory --host 0.0.0.0 --port ${PORT:-8000}'`. Move this to a release step before scaling beyond one instance.
- Keep database credentials, R2 keys, and signing secrets in host secrets, never in the frontend build environment.
- Confirm the current free-tier quotas and all data/image redistribution terms before launch; provider plans and upstream terms can change.

## Sync and recovery

Sync is opt-in and manual; no scheduled catalog job runs. When you choose to refresh data, run `cards-sync --languages en --dry-run` to inspect the scope, then omit `--dry-run` to apply it. Sync upserts catalog rows and commits by set. A rerun after interruption is safe; existing thumbnails are reused, and a failed image download does not erase the existing image path. Use R2 credentials only in the sync environment. Check TCGdex availability, database connectivity, and R2 permissions if a set repeatedly fails.

The WebP thumbnails are the grid assets. `image_hires_url` is retained for the zoom view; verify permission and availability before displaying those upstream assets in a public deployment.

## Health and cold starts

- `/health/live` reports that the process is running and does not require Postgres.
- `/health/ready` checks the database and returns `503` if it is unavailable. Use this for readiness, not liveness.
- A sleeping Render instance may take time to answer its first request. The browse screen indicates loading and offers a retry message on failure. Neon can have a separate idle wake-up delay.
- For an incident, inspect API logs, verify `/health/ready`, then check the database and migration state before rerunning a sync.

## Checks

Run `make lint`, `make test`, and `make test-e2e`. The standard API tests use in-memory SQLite locally; CI sets `API_TEST_DATABASE_URL` to a disposable Postgres service and also runs `alembic upgrade head`. The end-to-end test needs local Postgres and an installed Playwright Chromium browser.

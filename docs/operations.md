# Operations

## Deployment checklist

- No hosted demo or deployment is currently configured. Do not deploy imported card data or artwork publicly until the applicable redistribution terms are confirmed.
- Set a unique `CARDS_JWT_SECRET`; do not use the development default.
- Set `CARDS_CORS_ORIGINS` to the exact production frontend origin.
- Set `CARDS_REFRESH_COOKIE_SECURE=true` for HTTPS. With frontend and API custom domains under the same registrable domain, prefer `CARDS_REFRESH_COOKIE_SAMESITE=lax`; use `none` only when a genuinely cross-site deployment requires it.
- Use frontend and API custom domains under the same registrable domain, or put a same-origin proxy in front of the API. Third-party cookie blocking can prevent refresh on unrelated default hosting domains, even with `SameSite=None`.
- Run Alembic once before serving new API code. Compose uses a migration service; Minikube uses `make k8s-migrate`. For Render's single free instance, set the Docker start command to `sh -c 'alembic upgrade head && uvicorn cardtracker.adapters.inbound.http.app:create_app --factory --host 0.0.0.0 --port ${PORT:-8000}'`. Move this to a release step before scaling beyond one instance.
- Keep database credentials, R2 keys, and signing secrets in host secrets, never in the frontend build environment.
- Confirm the current free-tier quotas and all data/image redistribution terms before launch; provider plans and upstream terms can change.
- After release, smoke-test `/health/live`, `/health/ready`, the public browse route, and a register/login/refresh/collection flow on the deployed origin. Confirm that migrations ran once before serving new code and review service logs for startup or database errors.
- Before launch, document the database backup mechanism and practice restoring a backup into a separate disposable database. Do not assume a free-tier provider includes point-in-time recovery or sufficient retention.

## Sync and recovery

Sync is opt-in and manual; no scheduled catalog job runs. When you choose to refresh metadata, run `cards-sync --languages en --dry-run` to inspect the scope, then omit `--dry-run` to apply it. Card-art downloads are disabled by default; only use `--download-images` after confirming redistribution rights. Sync upserts catalog rows and commits by set. A rerun after interruption is safe. Use R2 credentials only in the sync environment. Check TCGdex availability and database connectivity if a set repeatedly fails.

The browser uses TCGdex's `low.webp` image for grid cards and the upstream high-resolution URL for the detail view. Attribution is not a license grant; confirm the terms for both metadata and artwork before public deployment. Existing R2 objects are not deleted by the sync command; review and remove any copied assets only after checking your rights and retention requirements.

## Health and cold starts

- `/health/live` reports that the process is running and does not require Postgres.
- `/health/ready` checks the database and returns `503` if it is unavailable. Use this for readiness, not liveness.
- A sleeping Render instance may take time to answer its first request. The browse screen indicates loading and offers a retry message on failure. Neon can have a separate idle wake-up delay.
- For an incident, inspect API logs, verify `/health/ready`, then check the database and migration state before rerunning a sync.

## Checks

Run `make lint`, `make test`, and `make test-e2e`. The standard API tests use in-memory SQLite locally; CI sets `API_TEST_DATABASE_URL` to a disposable Postgres service and also runs `alembic upgrade head`. The end-to-end test needs local Postgres and an installed Playwright Chromium browser. API schema/client drift is checked in CI by regenerating OpenAPI and TypeScript outputs and asserting the worktree remains unchanged.

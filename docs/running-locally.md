# Running locally (no containers for the app)

```powershell
make install                      # pnpm install + uv sync
docker compose up -d db           # Postgres only
Copy-Item apps/web/.env.example apps/web/.env

# terminal 1: API (applies migrations, serves on :8000)
make dev-api
# terminal 2: card metadata (2 sets, English; card images stay on TCGdex)
make sync
# terminal 3: web on http://localhost:5173
make dev-web
# optional: component docs on :6006
make web-storybook   # or: pnpm web:storybook
```

API settings use the `CARDS_` prefix (see `apps/api/src/cardtracker/config.py`); defaults match the compose Postgres.
Use Node 26 and Python 3.15 for the documented local setup. The API retains a Python `>=3.12` compatibility floor, and CI tests Python 3.12 through 3.15.
The Makefile targets require a POSIX-compatible `make` environment (for example, WSL or Git Bash); the Docker Compose commands work directly in PowerShell.

Checks: `make lint`, `make test`. Generate frontend types from the FastAPI OpenAPI schema with `pnpm api:types`; review and commit both generated files when API contracts change.

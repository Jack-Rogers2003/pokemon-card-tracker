# Running locally (no containers for the app)

```bash
make install                      # pnpm install + uv sync
docker compose up -d db           # Postgres only
cp apps/web/.env.example apps/web/.env

# terminal 1: API (applies migrations, serves on :8000)
make dev-api
# terminal 2: card data (2 sets, English) and thumbnails into ./data/images
make sync
# terminal 3: web on http://localhost:5173
make dev-web
# optional: component docs on :6006
make web-storybook   # or: pnpm web:storybook
```

API settings use the `CARDS_` prefix (see `apps/api/src/cardtracker/config.py`); defaults match the compose Postgres.

Checks: `make lint`, `make test`.

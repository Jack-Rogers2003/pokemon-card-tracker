# Architecture

## API (hexagonal)

```text
adapters/inbound   FastAPI routes, CLI (cards-sync)      ─┐
adapters/outbound  SQLAlchemy, TCGdex, R2/local, JWT      ├─ depend inward only
application        services + ports (Protocols)           │
domain             entities, errors, repository ports    ─┘
```

Rules are enforced in CI by import-linter (`uv run lint-imports`): layers only import downward, and `domain`/`application` import no framework packages.

Keep simple CRUD thin; use ports where there is a real seam to swap (TCGdex, image store, later the matcher).

## Deployment (free tier)

- Web: Cloudflare Pages, build `pnpm --filter @card-tracker/web build`, output `apps/web/dist`; set `VITE_API_URL` and `VITE_IMAGE_BASE_URL`.
- API: Render free web service from `infra/docker/api.Dockerfile` (migrations run on start). Set `CARDS_DATABASE_URL`, `CARDS_JWT_SECRET`, `CARDS_CORS_ORIGINS`, and the `CARDS_R2_*` variables.
- Database: Neon free Postgres (use a `postgresql+psycopg://` URL).
- Images: Cloudflare R2 bucket with public access; `VITE_IMAGE_BASE_URL` is its public URL.
- Cold starts: Render and Neon both idle out. `keep-warm.yml` pings `/health` (set repo variable `API_URL`); `/health` does not touch the database, so Neon can still suspend.
- Card sync: run `cards-sync` once locally against production env vars, then the weekly `sync-cards.yml` picks up new sets. Add repo secrets `DATABASE_URL`, `R2_ENDPOINT_URL`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`.

## Scanner (later)

Add a `Matcher` port in `application/ports.py`, a CLIP adapter under `adapters/outbound`, and keep the index file in R2.

## Code quality

| Area | Tools |
|---|---|
| TypeScript | Biome (format, lint, imports), ESLint with type-aware rules, `tsc` |
| Python | Ruff (lint, format), `ty`, import-linter |
| YAML, workflows | yamllint, actionlint |
| Docker, Kubernetes | hadolint, kubeconform |
| Markdown | markdownlint-cli2 |

Run locally with `make lint`; auto-fix with `make format`. Install the git hook once with
`uv tool install pre-commit && pre-commit install`. All of it also runs in CI.

# Architecture

## API (hexagonal)

```text
adapters/inbound   FastAPI routes, CLI (cards-sync)      ─┐
adapters/outbound  SQLAlchemy, TCGdex, R2/local, JWT      ├─ depend inward only
application        services + ports (Protocols)           │
domain             entities, errors, repository ports    ─┘
```

Rules are enforced in CI by import-linter (`uv run lint-imports`): layers only import downward, and `domain`/`application` import no framework packages.

Keep simple CRUD thin; use ports where there is a real seam to swap (TCGdex, image store, later the matcher). The web client types are generated from the API OpenAPI schema with `pnpm api:types`; regenerate both checked-in schema outputs when an API contract changes.

## System overview

```mermaid
flowchart LR
  Browser[React SPA on Cloudflare Pages] -->|HTTPS JSON, short-lived bearer token| API[FastAPI on Render]
  API -->|SQLAlchemy, Alembic| DB[(Neon Postgres)]
  API -->|catalog sync| TCGdex[TCGdex API]
  Sync[One-off cards-sync job] -->|metadata by default; images only with explicit opt-in| R2[(Cloudflare R2)]
  Sync -->|upsert catalog| DB
  Browser -->|upstream TCGdex images| TCGdex
```

## Deployment (free tier)

- Web: Cloudflare Pages, build `pnpm --filter @card-tracker/web build`, output `apps/web/dist`; set `VITE_API_URL` and `VITE_IMAGE_BASE_URL`.
- API: Render web service from `infra/docker/api.Dockerfile`. The image starts the API without running migrations; configure the Render start command to run `alembic upgrade head` before Uvicorn for a single free instance, or use the platform's release command when available. Do not run that startup migration concurrently across scaled instances. Set `CARDS_DATABASE_URL`, a random `CARDS_JWT_SECRET`, `CARDS_CORS_ORIGINS`, `CARDS_REFRESH_COOKIE_SECURE=true`, `CARDS_REFRESH_COOKIE_SAMESITE=lax` for custom domains under the same registrable domain, and the `CARDS_R2_*` variables.
- Database: Neon free Postgres (use a `postgresql+psycopg://` URL).
- Images: card images use TCGdex-hosted thumbnail and high-resolution URLs by default. The sync command does not download art unless `--download-images` is explicitly supplied. Do not copy or publicly serve card art until redistribution rights are confirmed. If rights are confirmed, R2 can host thumbnails and `VITE_IMAGE_BASE_URL` points to its public URL.
- Auth domains: configure the Pages site and API on subdomains of the same registrable domain (for example, `cards.example.com` and `api.example.com`) and list the exact frontend origin in `CARDS_CORS_ORIGINS`. Browsers may block third-party cookies when using the default Pages and Render hostnames even with `SameSite=None`; use a same-origin proxy if custom domains are unavailable.
- Cold starts: Render's free service can sleep after inactivity, so its first request may be slow. `/health/live` is process liveness and `/health/ready` checks Postgres; the UI has a wake-up loading state. No keep-warm workflow is configured.
- Card sync: run `cards-sync` or the Compose sync profile manually when you choose to refresh the catalog. No scheduled sync workflow or production sync secrets are configured. Work commits one set at a time, so rerunning safely resumes after an interruption.
- Data rights: the UI attributes TCGdex, but attribution is not a license grant. Confirm TCGdex and card-art redistribution terms before public deployment; retain the upstream URL and document provenance for all imported metadata and images.

## Scanner (later)

Add a `Matcher` port in `application/ports.py`, a CLIP adapter under `adapters/outbound`, and keep the index file in R2.

## Decision records

See [architecture and hosting](decisions/0001-architecture-and-hosting.md), [browser authentication](decisions/0002-browser-authentication.md), and [card data provenance](decisions/0003-card-data-provenance.md).

## Runtime support

The web workspace uses Node 26. The API declares Python `>=3.12`; CI tests Python 3.12, 3.13, 3.14, and 3.15. Ruff and `ty` target Python 3.12 so checks continue to enforce compatibility with the declared floor.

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

# Architecture and hosting

- Status: accepted
- Date: 2026-12-19

## Context

The project is a portfolio-scale card collection tracker with a browser client, API, catalog sync, and local/container/Kubernetes development paths. It should remain understandable and inexpensive to run; production provider choices must not force a hosted demo or vendor-specific application logic.

## Decision

- Keep the React/Vite/TypeScript web client and FastAPI API in one pnpm/uv monorepo.
- Keep API business rules framework-independent and enforce the ports/adapters dependency direction with import-linter.
- Use Postgres with SQLAlchemy and Alembic. Treat a local Postgres Compose service as the reproducible development database.
- Keep Cloudflare Pages, Render, Neon, and R2 as possible deployment targets, not a configured or currently running deployment.
- Generate frontend API types from FastAPI's OpenAPI schema and check the generated outputs in CI.
- Require Node 26 for the web workspace. Declare Python `>=3.12` for the API and test Python 3.12 through 3.15 in CI.

## Consequences

The app can be developed and tested without cloud credentials or paid services. Deployment-specific cookie, database, image, and migration requirements remain documented in `docs/operations.md`. A deployment must not be presented as live until it has actually been configured and smoke-tested.

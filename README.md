# Card Tracker

Pokémon card collection tracker: multi-language card browsing, have/want lists, and per-set collection progress. A scanner is a future extension.

| Part | Stack |
|---|---|
| `apps/web` | React, Vite, TypeScript, Tailwind, TanStack Query + Virtual, Storybook, Vitest |
| `apps/api` | FastAPI, SQLAlchemy, Alembic, Postgres, JWT; hexagonal (`domain` / `application` / `adapters`) |
| `infra/` | Dockerfiles, Kubernetes manifests (kustomize) |
| `docker-compose.yml` | Full stack locally |

## Quick start

Prerequisites: Node 26 + pnpm, Python 3.15 + [uv](https://docs.astral.sh/uv/), Docker. The API declares compatibility with Python 3.12 and newer; CI tests Python 3.12, 3.13, 3.14, and 3.15. Open `card-tracker.code-workspace` in VS Code and accept the recommended extensions.

- Local processes: [docs/running-locally.md](docs/running-locally.md)
- Docker Compose: [docs/docker.md](docs/docker.md)
- Kubernetes (minikube): [docs/kubernetes.md](docs/kubernetes.md)
- Architecture and deployment: [docs/architecture.md](docs/architecture.md)
- Decisions: [hosting](docs/decisions/0001-architecture-and-hosting.md), [browser auth](docs/decisions/0002-browser-authentication.md), [data provenance](docs/decisions/0003-card-data-provenance.md)
- API contract generation: `pnpm api:types`

Common tasks: `make install`, `make test`, `make test-e2e`, `make lint`, `make up`.

Browse works without an account. There is no hosted demo deployment; run the stack locally to explore it. To try collection tracking, register a local account. Card artwork is loaded from TCGdex by default; metadata sync does not copy images. See [operations](docs/operations.md) for deployment settings, data sync, and troubleshooting.

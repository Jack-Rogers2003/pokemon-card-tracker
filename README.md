# Card Tracker

Pokémon card collection tracker: self-hosted multi-language card data, have/want lists, scanner later.

| Part | Stack |
|---|---|
| `apps/web` | React, Vite, TypeScript, Tailwind, TanStack Query + Virtual, Storybook, Vitest |
| `apps/api` | FastAPI, SQLAlchemy, Alembic, Postgres, JWT; hexagonal (`domain` / `application` / `adapters`) |
| `infra/` | Dockerfiles, Kubernetes manifests (kustomize) |
| `docker-compose.yml` | Full stack locally |

## Quick start

Prerequisites: Node 22 + pnpm, Python 3.12 + [uv](https://docs.astral.sh/uv/), Docker. Open `card-tracker.code-workspace` in VS Code and accept the recommended extensions.

- Local processes: [docs/running-locally.md](docs/running-locally.md)
- Docker Compose: [docs/docker.md](docs/docker.md)
- Kubernetes (minikube): [docs/kubernetes.md](docs/kubernetes.md)
- Architecture and deployment: [docs/architecture.md](docs/architecture.md)

Common tasks: `make install`, `make test`, `make test-e2e`, `make lint`, `make up`.

Browse works without an account, so a deployed instance can be explored without shared demo credentials. To try collection tracking, register a personal account. See [operations and demo notes](docs/operations.md) for deployment settings, data sync, and troubleshooting.

.PHONY: format install dev-api dev-web web-storybook test test-e2e lint up down k8s-up k8s-down k8s-migrate sync sync-images
install:
	pnpm install
	uv sync
dev-api:
	cd apps/api && uv run alembic upgrade head && uv run uvicorn cardtracker.adapters.inbound.http.app:create_app --reload --factory
dev-web:
	pnpm web:dev
web-storybook:
	pnpm web:storybook
test-e2e:
	pnpm --filter @card-tracker/web test:e2e
test:
	pnpm web:test
	cd apps/api && uv run pytest
lint:
	pnpm lint:biome
	pnpm web:lint
	cd apps/api && uv run ruff check . && uv run ruff format --check . && uv run ty check && uv run lint-imports
up:
	docker compose up --build
down:
	docker compose down
k8s-up:
	docker build -f infra/docker/api.Dockerfile -t card-tracker-api:dev .
	docker build -f infra/docker/web.Dockerfile -t card-tracker-web:dev .
	minikube image load card-tracker-api:dev card-tracker-web:dev
	kubectl apply -k infra/k8s
	kubectl wait --for=condition=ready pod -l app=postgres -n card-tracker --timeout=180s
	$(MAKE) k8s-migrate
k8s-migrate:
	kubectl delete job schema-migrate -n card-tracker --ignore-not-found
	kubectl apply -f infra/k8s/migration-job.yaml
	kubectl wait --for=condition=complete job/schema-migrate -n card-tracker --timeout=180s
k8s-down:
	kubectl delete -k infra/k8s
format:
	pnpm format
	cd apps/api && uv run ruff check --fix . && uv run ruff format .
sync:
	cd apps/api && uv run cards-sync --languages en --max-sets 2
sync-images:
	cd apps/api && uv run cards-sync --languages en --max-sets 2 --download-images

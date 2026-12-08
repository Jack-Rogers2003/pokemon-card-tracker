import { defineConfig } from "@playwright/test";

const apiEnv = {
  CARDS_DATABASE_URL:
    process.env.CARDS_DATABASE_URL ?? "postgresql+psycopg://cards:cards@localhost:5432/cards",
  CARDS_JWT_SECRET: process.env.CARDS_JWT_SECRET ?? "e2e-only-secret-that-is-long-enough",
  CARDS_CORS_ORIGINS: '["http://127.0.0.1:4173"]',
  CARDS_REFRESH_COOKIE_SECURE: "false",
};

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command:
        "cd ../api && uv run alembic upgrade head && uv run uvicorn cardtracker.adapters.inbound.http.app:create_app --factory --host 127.0.0.1 --port 8000",
      url: "http://127.0.0.1:8000/health/ready",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: apiEnv,
    },
    {
      command: "pnpm dev --host 127.0.0.1 --port 4173",
      url: "http://127.0.0.1:4173",
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: { VITE_API_URL: "http://127.0.0.1:8000" },
    },
  ],
});

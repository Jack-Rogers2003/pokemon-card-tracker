import { expect, test } from "@playwright/test";

test("registers an account and restores its session after reload", async ({ page }) => {
  const email = `portfolio-${Date.now()}@example.com`;
  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill("Portfolio-demo-123!");
  await page.getByLabel("Confirm password").fill("Portfolio-demo-123!");
  const registerResponsePromise = page.waitForResponse((response) =>
    response.url().endsWith("/auth/register"),
  );
  await page.getByRole("button", { name: "Create account" }).click();
  const registerResponse = await registerResponsePromise;
  expect(registerResponse.url()).toBe("http://127.0.0.1:8000/auth/register");
  expect(registerResponse.status()).toBe(201);
  expect(registerResponse.headers()["access-control-allow-origin"]).toBe("http://127.0.0.1:4173");
  expect(registerResponse.headers()["access-control-allow-credentials"]).toBe("true");
  const cookies = await page.context().cookies();
  expect(cookies.some((cookie) => cookie.name === "refresh_token")).toBe(true);

  await expect(page).toHaveURL(/\/browse$/);
  await expect(page.getByRole("heading", { name: "Browse cards" })).toBeVisible();
  const refreshResponsePromise = page.waitForResponse((response) =>
    response.url().endsWith("/auth/refresh"),
  );
  await page.reload();
  expect((await refreshResponsePromise).status()).toBe(200);
  await page.goto("/collection");
  await expect(page.getByRole("heading", { name: "My collection" })).toBeVisible();
});

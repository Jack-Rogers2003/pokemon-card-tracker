import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("browse page has no WCAG 2.1 A/AA accessibility violations", async ({ page }) => {
  await page.goto("/browse");
  await expect(page.getByRole("heading", { name: "Browse cards" })).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});

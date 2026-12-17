import { expect, test } from "@playwright/test";

test("repeat search serves cached result and Refresh prices enforces cooldown", async ({
  page,
}) => {
  const query = `boat airdopes ${Date.now()}`;
  await page.goto(`/search?q=${encodeURIComponent(query)}`);
  await expect(page.getByRole("button", { name: "Refresh prices" })).toBeVisible();

  // Second identical search hits cache
  await page.goto(`/search?q=${encodeURIComponent(query)}`);
  await expect(page.getByText(/Cached result/)).toBeVisible();

  // Clicking Refresh prices inside cooldown shows cooldown notice
  await page.getByRole("button", { name: "Refresh prices" }).click();
  await expect(page.getByText(/Prices were checked recently/)).toBeVisible();
});

test("/dev/sources shows local daily and monthly credit budget", async ({ page }) => {
  await page.goto("/dev/sources");
  await expect(page.getByText(/Local daily budget:/)).toBeVisible();
  await expect(page.getByText(/Local monthly budget:/)).toBeVisible();
});

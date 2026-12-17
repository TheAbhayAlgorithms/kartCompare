import { expect, test } from "@playwright/test";

test("invented offerId on /go/[offerId] shows friendly 404", async ({ page }) => {
  const response = await page.goto("/go/invented-offer-id-999");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Store link not found (404)" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to KartCompare" })).toBeVisible();
});

test("boat airdopes search page loads without errors", async ({ page }) => {
  await page.goto("/search?q=boat+airdopes");
  await expect(page.getByRole("heading", { name: /Results for/ })).toBeVisible();
});

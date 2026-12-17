import { expect, test } from "@playwright/test";

test("privacy, terms, disclaimer, affiliate-disclosure, and contact pages render draft notices", async ({
  page,
}) => {
  for (const path of ["/privacy", "/terms", "/disclaimer", "/affiliate-disclosure", "/contact"]) {
    await page.goto(path);
    await expect(page.getByText("DRAFT: needs review by a lawyer")).toBeVisible();
  }

  await page.goto("/privacy");
  await expect(page.getByText("1. What we collect (Data Inventory)")).toBeVisible();
  await expect(page.getByText(/no non-essential cookies/i)).toBeVisible();
});

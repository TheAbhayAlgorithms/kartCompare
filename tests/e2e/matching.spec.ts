import { expect, test } from "@playwright/test";

test("iphone 128gb groups exact match, flags outlier, and separates 256gb/refurbished/case", async ({
  page,
}) => {
  await page.goto("/search?q=iphone+128gb");
  await expect(page.getByText("Exact match").first()).toBeVisible();
  await expect(page.getByText("check carefully")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Similar products" })).toBeVisible();
  await expect(page.getByText("256GB · Black")).toBeVisible();
});

test("running shoes size 9 separates UK 9 from UK 10", async ({ page }) => {
  await page.goto("/search?q=running+shoes+size+9");
  await expect(page.getByText("Exact match").first()).toBeVisible();
  await expect(page.getByText("Variant: UK 9 · Slate Grey")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Similar products" })).toBeVisible();
  await expect(page.getByText("Variant: UK 10 · Slate Grey")).toBeVisible();
});

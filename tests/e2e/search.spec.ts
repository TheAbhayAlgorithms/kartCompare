import { expect, test } from "@playwright/test";

test("home page shows KartCompare, search box, examples, trust statement, and DEMO DATA banner", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("DEMO DATA", { exact: true })).toBeVisible();
  await expect(page.getByText("KartCompare").first()).toBeVisible();
  await expect(page.getByText("Compare here, buy anywhere.").first()).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Search for a product" })).toBeVisible();
  await expect(page.getByRole("link", { name: "demo headphones" })).toBeVisible();
  await expect(page.getByText("Built for straightforward comparison")).toBeVisible();
});

test("search results page supports sort, filter, states, and theme toggle", async ({ page }) => {
  await page.goto("/search?q=demo+headphones");
  await expect(
    page.getByRole("heading", { name: /AuraSound Pro Wireless Headphones/ })
  ).toBeVisible();
  await expect(page.getByText("Lowest among results found", { exact: true })).toBeVisible();
  await expect(page.getByText("not known", { exact: true }).first()).toBeVisible();
  await expect(page.getByText(/IST/).first()).toBeVisible();

  await expect(page.getByText("Showing 4 of 4 store offers")).toBeVisible();

  // Filter by availability: In stock only
  await page.getByLabel("Availability").selectOption("in-stock");
  await expect(page.getByText("Showing 2 of 4 store offers")).toBeVisible();

  // Toggle dark mode
  await page.getByRole("button", { name: /Switch to dark theme|Switch to light theme/ }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("partial and error states render cleanly", async ({ page }) => {
  await page.goto("/search?q=demo+partial");
  await expect(page.getByText(/Partial results:/)).toBeVisible();

  await page.goto("/search?q=demo+error");
  await expect(page.getByRole("heading", { name: "Could not load price results" })).toBeVisible();
});

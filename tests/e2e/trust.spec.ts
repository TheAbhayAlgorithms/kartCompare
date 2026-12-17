import { expect, test } from "@playwright/test";

test("/how-it-works page explains sources, matching, sorting, and limits", async ({ page }) => {
  await page.goto("/how-it-works");
  await expect(page.getByRole("heading", { name: "How we get prices" })).toBeVisible();
  await expect(page.getByText("1. Data sources")).toBeVisible();
  await expect(page.getByText("4. Sorting and fairness")).toBeVisible();
});

test("user can submit a wrong price report without email", async ({ page }) => {
  await page.goto("/search?q=demo+headphones");
  await page.getByRole("button", { name: "Report wrong price or link" }).first().click();
  await page.getByLabel("Optional note (no email required)").fill("Price looks higher on store");
  await page.getByRole("button", { name: "Submit report" }).click();
  await expect(page.getByText("Thanks! Your report has been submitted for review.")).toBeVisible();
});

test("/admin renders sign-in gate cleanly", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "KartCompare Admin" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Admin Sign In" })).toBeVisible();
});

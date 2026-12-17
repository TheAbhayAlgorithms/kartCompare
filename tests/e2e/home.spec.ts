import { expect, test } from "@playwright/test";

test("home page renders KartCompare skeleton", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "KartCompare" })).toBeVisible();
  await expect(page.getByText("Compare here, buy anywhere.")).toBeVisible();
});

test("health endpoint returns ok status", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);

  const body = await response.json();
  expect(body.status).toBe("ok");
  expect(typeof body.version).toBe("string");
  expect(typeof body.time).toBe("string");
});

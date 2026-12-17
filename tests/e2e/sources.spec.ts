import { expect, test } from "@playwright/test";

test("GET /api/search?q=headphones returns offers and short query returns 400", async ({
  request,
}) => {
  const okRes = await request.get("/api/search?q=headphones");
  expect(okRes.status()).toBe(200);
  const okBody = await okRes.json();
  expect(okBody.query).toBe("headphones");
  expect(okBody.offers.length).toBeGreaterThanOrEqual(3);

  const badRes = await request.get("/api/search?q=a");
  expect(badRes.status()).toBe(400);
  const badBody = await badRes.json();
  expect(badBody.error).toBe("Invalid search query");
});

test("/dev/sources shows Enabled, Waiting for credentials, and Unavailable adapters", async ({
  page,
}) => {
  await page.goto("/dev/sources");
  await expect(page.getByRole("heading", { name: "Source Adapters Status" })).toBeVisible();
  await expect(page.getByText("SerpApi Monthly Quota")).toBeVisible();
  await expect(page.getByText("Google Shopping (SerpApi)")).toBeVisible();
  await expect(page.getByText("Amazon.in (Creators API)")).toBeVisible();
  await expect(page.getByText("Flipkart Affiliate API")).toBeVisible();
  await expect(page.getByText("Cuelinks (Myntra, Ajio & Affiliate Links)")).toBeVisible();
  await expect(page.getByText("Demo Catalog")).toBeVisible();
  await expect(page.getByText("Enabled", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Waiting for credentials", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Unavailable", { exact: true }).first()).toBeVisible();
});

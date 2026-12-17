import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("WCAG 2.2 AA accessibility check passes on key pages", async ({ page }) => {
  for (const route of ["/", "/search?q=demo+headphones", "/how-it-works", "/privacy"]) {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    expect(results.violations, `Axe violations on ${route}`).toEqual([]);
  }
});

test("keyboard navigation reaches search input and submits", async ({ page }) => {
  await page.goto("/");
  const searchInput = page.getByRole("searchbox", { name: "Search for a product" });
  await searchInput.focus();
  await expect(searchInput).toBeFocused();
  await searchInput.fill("demo headphones");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/search\?q=demo\+headphones/);
  await expect(
    page.getByRole("heading", { name: /AuraSound Pro Wireless Headphones/ })
  ).toBeVisible();
});

test("sitemap.xml, robots.txt, and search noindex metadata are configured", async ({
  page,
  request,
}) => {
  const sitemapRes = await request.get("/sitemap.xml");
  expect(sitemapRes.status()).toBe(200);
  const sitemapXml = await sitemapRes.text();
  expect(sitemapXml).toContain("/how-it-works");
  expect(sitemapXml).toContain("/privacy");
  expect(sitemapXml).not.toContain("/search");

  const robotsRes = await request.get("/robots.txt");
  expect(robotsRes.status()).toBe(200);
  const robotsTxt = await robotsRes.text();
  expect(robotsTxt).toContain("Disallow: /search");
  expect(robotsTxt).toContain("Disallow: /admin");
  expect(robotsTxt).toContain("Sitemap:");

  await page.goto("/search?q=demo+headphones");
  const robotsMeta = await page.locator('meta[name="robots"]').getAttribute("content");
  expect(robotsMeta).toContain("noindex");
});

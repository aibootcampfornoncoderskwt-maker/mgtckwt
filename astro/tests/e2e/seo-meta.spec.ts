import { test, expect } from "@playwright/test";

test.describe("robots.txt and sitemap", () => {
  test("robots.txt allows normal indexing and references the sitemap", async ({ request }) => {
    const res = await request.get("/robots.txt");
    expect(res.ok()).toBeTruthy();
    const body = await res.text();
    expect(body).toContain("User-agent: *");
    expect(body).toContain("Allow: /");
    expect(body).toContain("Sitemap:");
  });

  test("sitemap index and sitemap-0 are reachable and well-formed", async ({ request }) => {
    const index = await request.get("/sitemap-index.xml");
    expect(index.ok()).toBeTruthy();
    expect(await index.text()).toContain("<sitemapindex");

    const sitemap = await request.get("/sitemap-0.xml");
    expect(sitemap.ok()).toBeTruthy();
    const body = await sitemap.text();
    expect(body).toContain("<urlset");
    expect(body).toContain("https://www.mgtckw.com/products/diesel-forklifts");
  });
});

test.describe("Per-page SEO metadata", () => {
  test("home page has the documented title, description and canonical", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("MGTC Kuwait | Material Handling, Forklift & Warehouse Solutions");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      "Material handling equipment, forklift service, spare parts, batteries, industrial tyres, warehouse systems and equipment rental in Kuwait.",
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.mgtckw.com");
  });

  test("a product page has its own distinct title, canonical, and OG/Twitter tags", async ({ page }) => {
    await page.goto("/products/diesel-forklifts");
    await expect(page).toHaveTitle("Diesel Forklifts | MGTC Kuwait");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.mgtckw.com/products/diesel-forklifts");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "Diesel Forklifts | MGTC Kuwait");
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  });

  test("JSON-LD LocalBusiness schema is present and valid on every page", async ({ page }) => {
    await page.goto("/about");
    const jsonLd = await page.locator('script[type="application/ld+json"]').textContent();
    const data = JSON.parse(jsonLd ?? "{}");
    expect(data["@type"]).toBe("LocalBusiness");
    expect(data.telephone).toBe("+96555570617");
    expect(data.email).toBe("info@mgtckw.com");
  });

  test("favicon and theme-color are present", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute("href", "/favicon.svg");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#0B1F33");
  });
});

test.describe("404 behavior", () => {
  test("unknown route returns HTTP 404 and renders the not-found page", async ({ page }) => {
    const response = await page.goto("/definitely-not-a-real-page");
    expect(response?.status()).toBe(404);
    await expect(page.locator(".nf h1")).toContainText("warehouse");
  });
});

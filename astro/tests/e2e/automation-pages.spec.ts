import { test, expect } from "@playwright/test";
import { AUTOMATION_ROUTES, AUTOMATION_CATEGORY_SLUGS } from "./fixtures/data";
import { trackErrorsAndWarnings, trackFailedLocalRequests } from "./fixtures/helpers";

test.describe("Every automation route returns successfully with a clean console", () => {
  for (const route of AUTOMATION_ROUTES) {
    test(`${route}`, async ({ page, baseURL }) => {
      const errors = trackErrorsAndWarnings(page);
      const failedRequests = trackFailedLocalRequests(page, baseURL!);

      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.ok(), `${route} should return a successful HTTP status`).toBeTruthy();
      await page.waitForTimeout(200);

      const failedAssets = failedRequests.filter((r) => /\.(png|webp|avif|jpg|jpeg|svg|ico)/i.test(r));
      expect(failedAssets, `${route}: no failed local asset requests`).toEqual([]);
      expect(errors.all(), `${route}: no console errors or warnings`).toEqual([]);

      await expect(page.locator("h1")).toHaveCount(1);

      // Every data-lucide icon on the page rendered as a real <svg> —
      // regression guard for the kebab-case/PascalCase lucide bug.
      const hostCount = await page.locator("[data-lucide]").count();
      if (hostCount > 0) {
        const svgCount = await page.locator("svg[data-lucide]").count();
        expect(svgCount, `${route}: every data-lucide element should have rendered as an <svg>`).toBe(hostCount);
      }

      // Every automation category/hero photo has a non-empty alt text —
      // never a missing/broken image with no accessible description.
      const autoImages = page.locator('img[src*="/images/optimized/automation-"]');
      const imgCount = await autoImages.count();
      for (let i = 0; i < imgCount; i++) {
        const alt = await autoImages.nth(i).getAttribute("alt");
        expect(alt && alt.length > 0, `${route}: automation image ${i} has a non-empty alt attribute`).toBeTruthy();
      }
    });
  }
});

test.describe("Automation category pages render complete, distinct content", () => {
  for (const slug of AUTOMATION_CATEGORY_SLUGS) {
    test(`/automation-technology/${slug} has all required sections`, async ({ page }) => {
      await page.goto(`/automation-technology/${slug}`);

      // Breadcrumb: Home / Automation Technology / <category>
      await expect(page.locator(".crumbs a[href='/']")).toHaveCount(1);
      await expect(page.locator(".crumbs a[href='/automation-technology']")).toHaveCount(1);
      await expect(page.locator(".crumbs .cur")).not.toBeEmpty();

      // Hero + overview
      await expect(page.locator("h1")).not.toBeEmpty();
      await expect(page.locator(".detail-info .ov")).not.toBeEmpty();

      // Capabilities, applications, integrations, industries all present
      await expect(page.locator(".detail-info .app-list li")).not.toHaveCount(0);
      const appLists = page.locator(".app-list");
      expect(await appLists.count()).toBeGreaterThanOrEqual(3); // capabilities + applications + integrations
      await expect(page.locator(".chip-row .chip")).not.toHaveCount(0);

      // Why MGTC section
      await expect(page.locator(".why-rows .why-row")).not.toHaveCount(0);

      // CTA + contact actions
      await expect(page.locator(`a[href^="/contact?type=automation&category=${slug}"]`).first()).toHaveCount(1);
      await expect(page.locator('.mini-contact a[href^="tel:"]')).not.toHaveCount(0);
      await expect(page.locator('.mini-contact a[href*="wa.me"]')).not.toHaveCount(0);

      // Category photo is present and visible. Scoped to .detail-media —
      // the header's mega-menu also carries a (visually hidden until
      // opened) featured-category photo on every page.
      await expect(page.locator(".detail-media img").first()).toBeVisible();
    });
  }

  test("no two categories share the same photo (each is visually distinct)", async ({ page }) => {
    const sources = new Set<string>();
    for (const slug of AUTOMATION_CATEGORY_SLUGS) {
      await page.goto(`/automation-technology/${slug}`);
      const src = await page.locator(".detail-media img").first().getAttribute("src");
      expect(src, `${slug} photo should have a src`).toBeTruthy();
      expect(sources.has(src!), `${slug}'s photo "${src}" is a duplicate of another category's`).toBe(false);
      sources.add(src!);
    }
  });
});

test.describe("Related-category links", () => {
  test("category pages link to related categories and each link resolves", async ({ page }) => {
    await page.goto("/automation-technology/io-systems");
    const relatedLinks = page.locator(".related-sec .p-card a[href^='/automation-technology/']");
    const count = await relatedLinks.count();
    expect(count).toBeGreaterThan(0);
    const href = await relatedLinks.first().getAttribute("href");
    const response = await page.request.get(href!);
    expect(response.ok()).toBeTruthy();
  });
});

test.describe("Breadcrumbs", () => {
  test("landing page breadcrumb is Home / Automation Technology", async ({ page }) => {
    await page.goto("/automation-technology");
    const crumbs = page.locator(".crumbs");
    await expect(crumbs.locator('a[href="/"]')).toHaveText("Home");
    await expect(crumbs.locator(".cur")).toHaveText("Automation Technology");
  });

  test("category page breadcrumb includes a working link back to the landing page", async ({ page }) => {
    await page.goto("/automation-technology/controllers");
    const crumbLink = page.locator('.crumbs a[href="/automation-technology"]');
    await expect(crumbLink).toHaveText("Automation Technology");
    await crumbLink.click();
    await page.waitForURL("**/automation-technology");
    await expect(page.locator("h1")).toContainText("Industrial Automation Technology");
  });

  test("breadcrumb structured data (BreadcrumbList) is present and matches the visible trail", async ({ page }) => {
    await page.goto("/automation-technology/controllers");
    const scripts = page.locator('script[type="application/ld+json"]');
    const count = await scripts.count();
    let found = false;
    for (let i = 0; i < count; i++) {
      const text = await scripts.nth(i).textContent();
      const data = JSON.parse(text ?? "{}");
      if (data["@type"] === "BreadcrumbList") {
        found = true;
        expect(data.itemListElement.length).toBe(3);
        expect(data.itemListElement[2].name).toBe("Controllers");
      }
    }
    expect(found, "a BreadcrumbList JSON-LD block should be present").toBe(true);
  });
});

test.describe("Automation SEO metadata", () => {
  test("landing page and every category page have unique titles, descriptions and canonicals", async ({ page }) => {
    const seen = new Set<string>();
    for (const route of AUTOMATION_ROUTES) {
      await page.goto(route);
      const title = await page.title();
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");

      expect(title, `${route} title`).toBeTruthy();
      expect(seen.has(`title:${title}`), `${route} title "${title}" duplicates another page's title`).toBe(false);
      seen.add(`title:${title}`);

      expect(description, `${route} description`).toBeTruthy();
      expect(seen.has(`desc:${description}`), `${route} description duplicates another page's`).toBe(false);
      seen.add(`desc:${description}`);

      expect(canonical).toBe(`https://www.mgtckw.com${route}`);
    }
  });

  test("Open Graph and Twitter metadata present on the landing page", async ({ page }) => {
    await page.goto("/automation-technology");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", await page.title());
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  });

  test("automation pages reference the site's Organization via @id rather than re-declaring LocalBusiness", async ({ page }) => {
    // The full LocalBusiness entity (name, phone, address, etc.) is declared
    // once, on the homepage, with a stable @id — internal pages (including
    // automation category pages) link to it via `about: { "@id": ... }`
    // instead of duplicating it, avoiding conflicting entities across pages.
    // See src/data/schema.ts.
    await page.goto("/automation-technology/edge-devices-ipcs");
    const scripts = page.locator('script[type="application/ld+json"]');
    const count = await scripts.count();
    const nodes: any[] = [];
    for (let i = 0; i < count; i++) {
      nodes.push(JSON.parse((await scripts.nth(i).textContent()) ?? "{}"));
    }
    expect(nodes.some((n) => n["@type"] === "LocalBusiness")).toBe(false);
    const webPage = nodes.find((n) => n["@type"] === "WebPage");
    expect(webPage?.about?.["@id"]).toBe("https://www.mgtckw.com/#organization");
  });
});

test.describe("Sitemap includes every automation route", () => {
  test("sitemap-0.xml lists the landing page and all seven categories", async ({ request }) => {
    const res = await request.get("/sitemap-0.xml");
    expect(res.ok()).toBeTruthy();
    const body = await res.text();
    for (const route of AUTOMATION_ROUTES) {
      expect(body, `sitemap should include ${route}`).toContain(`https://www.mgtckw.com${route}`);
    }
  });
});

import { test, expect } from "@playwright/test";
import { ALL_ROUTES, CONTACT } from "./fixtures/data";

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

  test("sitemap covers every public route exactly, excludes 404, and uses the canonical host", async ({ request }) => {
    const res = await request.get("/sitemap-0.xml");
    const body = await res.text();
    const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

    expect(locs.some((l) => l.includes("/404"))).toBe(false);
    expect(locs.every((l) => l.startsWith("https://www.mgtckw.com"))).toBe(true);
    expect(locs.some((l) => /[?#]/.test(l))).toBe(false);

    const sitemapPaths = new Set(
      locs.map((l) => {
        const p = new URL(l).pathname;
        return p.length > 1 && p.endsWith("/") ? p.slice(0, -1) : p || "/";
      }),
    );
    for (const route of ALL_ROUTES) {
      expect(sitemapPaths.has(route), `sitemap should include ${route}`).toBe(true);
    }
    expect(sitemapPaths.size).toBe(ALL_ROUTES.length);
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
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index, follow");
  });

  test("a product page has its own distinct title, canonical, and OG/Twitter tags", async ({ page }) => {
    await page.goto("/products/diesel-forklifts");
    await expect(page).toHaveTitle("Diesel Forklifts | MGTC Kuwait");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.mgtckw.com/products/diesel-forklifts");
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "Diesel Forklifts | MGTC Kuwait");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://www.mgtckw.com/products/diesel-forklifts");
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  });

  // Cross-route uniqueness (no two routes sharing a title/description/canonical
  // target) is checked exhaustively and cheaply by `npm run seo:audit` against
  // the full dist/ build. These per-route tests verify each route's own tags
  // are well-formed and self-consistent in a real browser.
  for (const route of ALL_ROUTES) {
    test(`${route}: has a non-empty title/description, a self-referencing canonical, and indexable robots/OG tags`, async ({
      page,
      baseURL,
    }) => {
      await page.goto(route);
      const title = await page.title();
      expect(title.length, `${route}: title should not be empty`).toBeGreaterThan(0);

      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description, `${route}: description should exist`).toBeTruthy();

      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      const expected = new URL(route, baseURL!.replace("http://localhost:4321", "https://www.mgtckw.com")).toString().replace(/\/$/, "");
      expect(canonical, `${route}: canonical should self-reference`).toBe(expected || "https://www.mgtckw.com");

      await expect(page.locator('meta[name="robots"]'), `${route}: should be indexable`).toHaveAttribute("content", "index, follow");
      await expect(page.locator('meta[property="og:locale"]'), `${route}: og:locale`).toHaveAttribute("content", "en_KW");
      await expect(page.locator('meta[property="og:site_name"]'), `${route}: og:site_name`).toHaveCount(1);
    });
  }

  test("404 route is noindex and excluded from normal crawling expectations", async ({ page }) => {
    await page.goto("/this-route-does-not-exist");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, follow");
  });

  test("favicon and theme-color are present", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute("href", "/favicon.svg");
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#0B1F33");
  });
});

test.describe("Structured data (JSON-LD)", () => {
  for (const route of ALL_ROUTES) {
    test(`${route}: emits at least one valid JSON-LD block`, async ({ page }) => {
      await page.goto(route);
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks.length, `${route}: should emit at least one JSON-LD block`).toBeGreaterThan(0);
      for (const block of blocks) {
        expect(() => JSON.parse(block), `${route}: JSON-LD should parse (${block.slice(0, 120)})`).not.toThrow();
      }
    });
  }

  test("homepage declares WebSite + Organization/LocalBusiness with linked @id values", async ({ page }) => {
    await page.goto("/");
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const graph = blocks.map((b) => JSON.parse(b)).find((d) => Array.isArray(d["@graph"]));
    expect(graph, "homepage should have a @graph JSON-LD block").toBeTruthy();

    const website = graph["@graph"].find((n: any) => n["@type"] === "WebSite");
    const org = graph["@graph"].find((n: any) => n["@type"] === "LocalBusiness");
    expect(website).toBeTruthy();
    expect(org).toBeTruthy();
    expect(website.publisher["@id"]).toBe(org["@id"]);
    expect(org.telephone).toBe(CONTACT.tel);
    expect(org.email).toBe(CONTACT.email);
    expect(org.address.addressLocality).toBe("Fahaheel");
    expect(org.address.addressCountry).toBe("KW");
    // No invented business facts.
    expect(org.foundingDate).toBeUndefined();
    expect(org.aggregateRating).toBeUndefined();
    expect(org.geo).toBeUndefined();
  });

  test("internal pages reference the homepage's Organization via @id instead of re-declaring it", async ({ page }) => {
    await page.goto("/about");
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const nodes = blocks.map((b) => JSON.parse(b));
    const aboutPage = nodes.find((n) => n["@type"] === "AboutPage");
    expect(aboutPage).toBeTruthy();
    expect(aboutPage.about["@id"]).toBe("https://www.mgtckw.com/#organization");
    expect(aboutPage.isPartOf["@id"]).toBe("https://www.mgtckw.com/#website");
    // Should not duplicate the full LocalBusiness entity on an internal page.
    expect(nodes.some((n) => n["@type"] === "LocalBusiness")).toBe(false);
  });

  test("a service detail page emits Service schema referencing the Organization as provider", async ({ page }) => {
    await page.goto("/services/forklift-service");
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const nodes = blocks.map((b) => JSON.parse(b));
    const service = nodes.find((n) => n["@type"] === "Service");
    expect(service).toBeTruthy();
    expect(service.provider["@id"]).toBe("https://www.mgtckw.com/#organization");
    expect(service.areaServed.name).toBe("Kuwait");
  });

  test("a product detail page does not claim Product/Offer schema", async ({ page }) => {
    await page.goto("/products/diesel-forklifts");
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const nodes = blocks.map((b) => JSON.parse(b));
    expect(nodes.some((n) => n["@type"] === "Product" || n["@type"] === "Offer")).toBe(false);
  });

  test("listing pages emit a CollectionPage with an ItemList of their child routes", async ({ page }) => {
    await page.goto("/products");
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const nodes = blocks.map((b) => JSON.parse(b));
    const collection = nodes.find((n) => n["@type"] === "CollectionPage");
    expect(collection).toBeTruthy();
    expect(collection.mainEntity["@type"]).toBe("ItemList");
    expect(collection.mainEntity.itemListElement.length).toBeGreaterThan(5);
    expect(collection.mainEntity.itemListElement[0].url).toContain("/products/");
  });
});

test.describe("Breadcrumbs", () => {
  test("a product detail page has visible breadcrumbs matching a valid BreadcrumbList", async ({ page }) => {
    await page.goto("/products/diesel-forklifts");
    const crumbs = page.locator("nav.crumbs a");
    await expect(crumbs.first()).toHaveAttribute("href", "/");
    await expect(page.locator("nav.crumbs .cur")).toHaveText("Diesel Forklifts");

    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const nodes = blocks.map((b) => JSON.parse(b));
    const breadcrumb = nodes.find((n) => n["@type"] === "BreadcrumbList");
    expect(breadcrumb).toBeTruthy();
    expect(breadcrumb.itemListElement).toHaveLength(3);
    expect(breadcrumb.itemListElement[0]).toMatchObject({ position: 1, name: "Home", item: "https://www.mgtckw.com" });
    expect(breadcrumb.itemListElement[2].item).toBeUndefined(); // current page is not self-linked
  });

  test("every top-level indexable page has a breadcrumb trail back to Home", async ({ page }) => {
    const topLevel = ["/products", "/services", "/spare-parts", "/solutions", "/equipment-rental", "/about", "/contact", "/automation-technology"];
    for (const route of topLevel) {
      await page.goto(route);
      await expect(page.locator("nav.crumbs a", { hasText: "Home" }), `${route}: breadcrumb should link Home`).toHaveAttribute(
        "href",
        "/",
      );
    }
  });
});

test.describe("Internal linking / no orphan routes", () => {
  test("every product slug is linked from the products listing page", async ({ page }) => {
    await page.goto("/products");
    const hrefs = await page.locator("#pGrid a.p-card-media, #pGrid h3 a").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
    const productRoutes = ALL_ROUTES.filter((r) => r.startsWith("/products/"));
    for (const route of productRoutes) {
      expect(hrefs, `${route} should be linked from /products`).toContain(route);
    }
  });

  test("every service slug is linked from the services listing page", async ({ page }) => {
    await page.goto("/services");
    const hrefs = await page.locator('a[href^="/services/"]').evaluateAll((els) => els.map((e) => e.getAttribute("href")));
    const serviceRoutes = ALL_ROUTES.filter((r) => r.startsWith("/services/"));
    for (const route of serviceRoutes) {
      expect(hrefs, `${route} should be linked from /services`).toContain(route);
    }
  });

  test("every automation category slug is linked from the automation landing page", async ({ page }) => {
    await page.goto("/automation-technology");
    const hrefs = await page
      .locator('a[href^="/automation-technology/"]')
      .evaluateAll((els) => els.map((e) => e.getAttribute("href")));
    const autoRoutes = ALL_ROUTES.filter((r) => r.startsWith("/automation-technology/"));
    for (const route of autoRoutes) {
      expect(hrefs, `${route} should be linked from /automation-technology`).toContain(route);
    }
  });
});

test.describe("Server-rendered content (splash / SSR integrity)", () => {
  test("homepage H1 and hero copy are present in the raw server-rendered HTML, before any JavaScript runs", async ({ request }) => {
    const res = await request.get("/");
    const html = await res.text();
    expect(html).toContain("Powering Smarter");
    expect((html.match(/<h1[\s>]/g) ?? []).length).toBe(1);
    // The splash overlay must not introduce a second H1 or replace real content.
    expect(html).toContain('id="mgtc-splash"');
  });

  test("splash overlay is hidden by default (no mgtc-splash-show class) unless the pre-paint script adds it", async ({ page }) => {
    await page.goto("/");
    const shown = await page.evaluate(() => document.documentElement.classList.contains("mgtc-splash-show"));
    // First visit in a fresh context should show it once; either way it must not persist as visible after load.
    await page.waitForTimeout(2600);
    const stillShown = await page.evaluate(() => document.documentElement.classList.contains("mgtc-splash-show"));
    expect(stillShown, "splash must not remain visible after its lifecycle completes").toBe(false);
    void shown;
  });
});

test.describe("NAP (Name/Address/Phone) consistency", () => {
  test("phone and email match across header, footer, contact page, and homepage structured data", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(`a[href="tel:${CONTACT.tel}"]`).first()).toBeVisible();
    await expect(page.locator(`a[href="mailto:${CONTACT.email}"]`).first()).toBeVisible();

    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const graph = blocks.map((b) => JSON.parse(b)).find((d) => Array.isArray(d["@graph"]));
    const org = graph["@graph"].find((n: any) => n["@type"] === "LocalBusiness");
    expect(org.telephone).toBe(CONTACT.tel);
    expect(org.email).toBe(CONTACT.email);

    await page.goto("/contact");
    await expect(page.locator(`a[href="tel:${CONTACT.tel}"]`).first()).toBeVisible();
    await expect(page.locator(`a[href="mailto:${CONTACT.email}"]`).first()).toBeVisible();
  });
});

test.describe("Client-side navigation updates SEO metadata correctly", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("navigating client-side to a product page updates title, canonical and og:url", async ({ page }) => {
    await page.goto("/products");
    await page.locator('.p-card a[href="/products/diesel-forklifts"]').first().click();
    await page.waitForURL("**/products/diesel-forklifts");
    await expect(page).toHaveTitle("Diesel Forklifts | MGTC Kuwait");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.mgtckw.com/products/diesel-forklifts");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://www.mgtckw.com/products/diesel-forklifts");
  });
});

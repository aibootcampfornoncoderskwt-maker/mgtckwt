import { test, expect } from "@playwright/test";
import { CONTACT } from "./fixtures/data";
import { trackFailedLocalRequests } from "./fixtures/helpers";

test.describe("Homepage hero eyebrow", () => {
  test("contains MGTC", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hero-kicker .eb-idx")).toHaveText("MGTC");
  });

  test("no longer starts with isolated KW", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator(".hero-kicker .eyebrow").textContent();
    expect(text?.trim().startsWith("KW")).toBe(false);
  });
});

test.describe("Vertical hero-image label", () => {
  test("no longer exists on the homepage hero", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hero .v-label")).toHaveCount(0);
  });

  test("the shared .v-label class still renders elsewhere (Service Spotlight)", async ({ page }) => {
    await page.goto("/");
    await page.locator(".svc-spot").scrollIntoViewIfNeeded();
    await expect(page.locator(".svc-spot .v-label")).toHaveCount(1);
  });

});

test.describe("Hero coordinate badge", () => {
  test("no longer exists on the homepage hero", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hero-media-tag")).toHaveCount(0);
    const text = await page.locator(".hero-media").textContent();
    expect(text).not.toContain("29.09");
    expect(text).not.toContain("Fahaheel");
  });

  test("removal leaves no empty container or stray absolute-position artifact", async ({ page }) => {
    await page.goto("/");
    // Every remaining direct child of .hero-media should be an
    // intentional element (the image-clip wrapper) — nothing empty
    // left behind where the badge used to sit.
    const childCount = await page.locator(".hero-media > *").count();
    expect(childCount).toBe(1);
    await expect(page.locator(".hero-media > *").first()).toHaveClass(/hero-media-clip/);
  });
});

test.describe("Hero CTA row", () => {
  test("all three actions still exist with correct destinations", async ({ page }) => {
    await page.goto("/");
    const quote = page.locator(".hero-ctas a.btn-primary");
    const solutions = page.locator(".hero-ctas a.btn-outline");
    const call = page.locator(".hero-ctas a.hero-call");

    await expect(quote).toHaveText(/Request a Quote/);
    await expect(quote).toHaveAttribute("href", "/contact?type=equipment");

    await expect(solutions).toHaveText("Explore Solutions");
    await expect(solutions).toHaveAttribute("href", "/solutions");

    await expect(call).toContainText(CONTACT.phone);
    await expect(call).toHaveAttribute("href", `tel:${CONTACT.tel}`);
  });

  test("all three actions are vertically centered on the same row at desktop width", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForTimeout(2200); // hero entrance timeline settles
    const centers = await page.evaluate(() => {
      const rect = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
      const centerY = (r: DOMRect) => r.top + r.height / 2;
      return {
        primary: centerY(rect(".hero-ctas .btn-primary")),
        outline: centerY(rect(".hero-ctas .btn-outline")),
        call: centerY(rect(".hero-ctas .hero-call")),
      };
    });
    expect(Math.abs(centers.primary - centers.outline)).toBeLessThan(1);
    expect(Math.abs(centers.primary - centers.call)).toBeLessThan(1);
  });

  test("phone action has a touch target of at least 44px", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForTimeout(2200);
    const height = await page.locator(".hero-call").evaluate((el) => el.getBoundingClientRect().height);
    expect(height).toBeGreaterThanOrEqual(44);
  });

  test("the two buttons keep a consistent visual height", async ({ page }) => {
    await page.goto("/");
    const primaryH = await page.locator(".hero-ctas .btn-primary").evaluate((el) => el.getBoundingClientRect().height);
    const outlineH = await page.locator(".hero-ctas .btn-outline").evaluate((el) => el.getBoundingClientRect().height);
    expect(primaryH).toBe(outlineH);
  });

  test("CTA row wraps without causing horizontal overflow at narrow widths", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
});

test.describe("Homepage hero paragraph", () => {
  test("supporting paragraph text is unchanged", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hero-sub")).toContainText(
      "Material handling equipment, forklift maintenance, spare parts, warehouse systems and industrial solutions from one dependable partner.",
    );
  });
});

test.describe("Homepage headline", () => {
  test("headline text is unchanged", async ({ page }) => {
    await page.goto("/");
    const lines = await page.locator(".hero-title .line").allTextContents();
    expect(lines).toEqual(["Powering Smarter", "Warehouses &", "Industrial Operations."]);
  });
});

test.describe("Logo", () => {
  test("header logo loads successfully with no failed request", async ({ page, baseURL }) => {
    const failed = trackFailedLocalRequests(page, baseURL!);
    await page.goto("/");
    const logo = page.locator("header .brand-logo");
    await expect(logo).toBeVisible();
    const naturalWidth = await logo.evaluate((el) => (el as HTMLImageElement).naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);
    expect(failed.filter((u) => u.includes("mgtc-logo"))).toEqual([]);
  });

  test("footer logo loads successfully with no failed request", async ({ page, baseURL }) => {
    const failed = trackFailedLocalRequests(page, baseURL!);
    await page.goto("/");
    await page.locator("footer").scrollIntoViewIfNeeded();
    const logo = page.locator("footer .brand-logo");
    const naturalWidth = await logo.evaluate((el) => (el as HTMLImageElement).naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);
    expect(failed.filter((u) => u.includes("mgtc-logo"))).toEqual([]);
  });

  test("header logo keeps its documented display height (52px, 42px scrolled)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const before = await page.locator("header .brand-logo").evaluate((el) => el.getBoundingClientRect().height);
    expect(Math.round(before)).toBe(52);
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.waitForTimeout(400);
    const after = await page.locator("header .brand-logo").evaluate((el) => el.getBoundingClientRect().height);
    expect(Math.round(after)).toBe(42);
  });
});

import { test, expect } from "@playwright/test";
import { trackErrors } from "./fixtures/helpers";

test.describe("Astro ClientRouter navigation", () => {
  // The desktop header nav-link is the intended target of these
  // generic "click an internal link" checks, but a[href="/about"] also
  // matches the footer and mobile-menu copies of the same link — an
  // explicit desktop viewport (matching header.spec.ts's pattern)
  // keeps the header's copy first-and-visible so it resolves
  // unambiguously, independent of whatever Playwright's own default
  // viewport happens to be.
  test.use({ viewport: { width: 1440, height: 900 } });

  test("clicking an internal link navigates client-side and updates the title", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/about"]');
    await page.waitForURL("**/about");
    await expect(page).toHaveTitle(/About MGTC/);
    await expect(page.locator("h1")).toContainText("Industrial support built around operational needs");
  });

  test("browser back and forward work across client-side navigations", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    await page.click('a[href="/about"]');
    await page.waitForURL("**/about");
    await page.waitForLoadState("networkidle");

    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(page).toHaveTitle(/MGTC Kuwait/);
    await page.waitForLoadState("networkidle");

    await page.goForward();
    await page.waitForURL("**/about");
    await expect(page).toHaveTitle(/About MGTC/);
    await page.waitForLoadState("networkidle");

    // The browser's native document.startViewTransition() throws this
    // specific, benign AbortError when a fast-follow navigation
    // interrupts an in-flight transition — an inherent race in rapid
    // programmatic back/forward under test automation, not a site bug:
    // every URL/title assertion above already proves back/forward
    // actually works correctly. Any *other* console error still fails
    // this test.
    const realErrors = errors.all().filter((e) => !/AbortError: Transition was skipped/.test(e));
    expect(realErrors).toEqual([]);
  });

  test("main content transition does not duplicate script initialization across 5 round-trips", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    for (let i = 0; i < 5; i++) {
      await page.click('a[href="/about"]');
      await page.waitForURL("**/about");
      await page.click('a[href="/"]');
      await page.waitForURL((url) => url.pathname === "/");
    }
    expect(errors.all()).toEqual([]);

    // A scroll-triggered GSAP animation still needs to fire correctly
    // after repeated navigations — proof ScrollTrigger instances were
    // properly cleaned up rather than accumulating or breaking.
    await page.locator('.whs-item[data-node="conveyor"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await expect(page.locator("#node-conveyor")).toHaveClass(/lit/);
  });
});

test.describe("Legacy hash-router redirects", () => {
  test("redirects a legacy product deep link", async ({ page }) => {
    await page.goto("/#/products/diesel-forklifts");
    await page.waitForURL("**/products/diesel-forklifts");
    await expect(page).toHaveURL(/\/products\/diesel-forklifts$/);
  });

  test("redirects a legacy spare-parts query link and preserves the query string", async ({ page }) => {
    await page.goto("/#/spare-parts?s=batteries");
    await page.waitForURL((url) => url.pathname === "/spare-parts" && url.search === "?s=batteries");
    await expect(page).toHaveURL(/\/spare-parts\?s=batteries$/);
  });

  test("redirects the legacy automation landing page hash", async ({ page }) => {
    await page.goto("/#/automation-technology");
    await page.waitForURL("**/automation-technology");
    await expect(page).toHaveURL(/\/automation-technology$/);
  });

  test("redirects every legacy automation category hash", async ({ page }) => {
    const slugs = [
      "io-systems",
      "controllers",
      "engineering-tools",
      "touch-panels-hmi",
      "sensor-actuator-boxes",
      "industrial-ethernet-switches",
      "edge-devices-ipcs",
    ];
    for (const slug of slugs) {
      await page.goto(`/#/automation-technology/${slug}`);
      await page.waitForURL(`**/automation-technology/${slug}`);
      await expect(page).toHaveURL(new RegExp(`/automation-technology/${slug}$`));
    }
  });

  test("falls back to home for the retired logo-setup route", async ({ page }) => {
    await page.goto("/#/logo-setup");
    await page.waitForURL((url) => url.pathname === "/");
    await expect(page).toHaveURL(/\/$/);
  });

  test("falls back to home for an unrecognized legacy route", async ({ page }) => {
    await page.goto("/#/something/nonexistent");
    await page.waitForURL((url) => url.pathname === "/");
  });
});

test.describe("Spare-parts ?s= deep linking", () => {
  test("scrolls to and flashes the matching category block", async ({ page }) => {
    await page.goto("/spare-parts?s=batteries");
    await page.waitForTimeout(500);
    await expect(page.locator("#sp-batteries")).toHaveClass(/flash/);
  });

  test("each documented category anchor exists", async ({ page }) => {
    await page.goto("/spare-parts");
    for (const id of ["forklift-parts", "batteries", "chargers", "tyres", "components"]) {
      await expect(page.locator(`#sp-${id}`)).toHaveCount(1);
    }
  });
});

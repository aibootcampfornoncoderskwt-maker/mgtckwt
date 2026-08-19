import { test, expect } from "@playwright/test";
import { trackErrors } from "./fixtures/helpers";

test.describe("FAQ accordion", () => {
  test("opens on click and toggles aria-expanded", async ({ page }) => {
    await page.goto("/");
    const item = page.locator(".faq-item").first();
    const btn = item.locator(".faq-q");
    await btn.scrollIntoViewIfNeeded();
    await expect(item).not.toHaveClass(/open/);
    await btn.click();
    await expect(item).toHaveClass(/open/);
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await btn.click();
    await expect(item).not.toHaveClass(/open/);
  });
});

test.describe("Equipment showcase", () => {
  test("clicking a tab swaps the active image and info", async ({ page }) => {
    await page.goto("/");
    const before = await page.locator("#eqImg").getAttribute("src");
    await page.click('.eq-tab[data-eq="2"]');
    await page.waitForTimeout(900);
    const after = await page.locator("#eqImg").getAttribute("src");
    expect(after).not.toBe(before);
    await expect(page.locator('.eq-tab[data-eq="2"]')).toHaveClass(/active/);
  });
});

test.describe("Service spotlight", () => {
  test("selecting an item swaps the active image", async ({ page }) => {
    await page.goto("/");
    await page.locator('.svc-item[data-svc="1"]').scrollIntoViewIfNeeded();
    await page.click('.svc-item[data-svc="1"]');
    await page.waitForTimeout(300);
    await expect(page.locator("#svcMedia img").nth(1)).toHaveClass(/on/);
    await expect(page.locator('.svc-item[data-svc="1"]')).toHaveClass(/active/);
  });
});

test.describe("GSAP initialization and cleanup", () => {
  test("scroll-triggered animation fires once and does not error", async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto("/");
    await page.locator('.whs-item[data-node="conveyor"]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await expect(page.locator("#node-conveyor")).toHaveClass(/lit/);
    expect(errors.all()).toEqual([]);
  });

  test("hero entrance timeline completes without leaving content invisible", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(2000);
    await expect(page.locator(".hero-title")).toBeVisible();
    const opacity = await page.locator(".hero-sub").evaluate((el) => getComputedStyle(el).opacity);
    expect(Number(opacity)).toBeGreaterThan(0.9);
  });
});

test.describe("Reduced motion", () => {
  test("home page loads without console errors and content is immediately visible", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    const errors = trackErrors(page);
    await page.goto("/");
    await page.waitForTimeout(500);
    expect(errors.all()).toEqual([]);
    await expect(page.locator(".hero-title")).toBeVisible();
    const opacity = await page.locator(".hero-sub").evaluate((el) => getComputedStyle(el).opacity);
    expect(Number(opacity)).toBeGreaterThan(0.9);
    await context.close();
  });

  test("marquee animation is disabled", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    const animationName = await page.locator(".marquee-track").evaluate((el) => getComputedStyle(el).animationName);
    expect(animationName).toBe("none");
    await context.close();
  });
});

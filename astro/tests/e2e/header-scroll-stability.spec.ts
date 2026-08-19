import { test, expect } from "@playwright/test";
import { HEADER_SCROLL_WIDTHS } from "./fixtures/data";
import {
  installHeaderTransitionTracker,
  getHeaderTransitions,
  wheelScrollTo,
  sampleHeaderHeights,
  getHeightSamples,
  isMonotonic,
  hasHorizontalOverflow,
  trackErrorsAndWarnings,
} from "./fixtures/helpers";

// Mirrors ENTER_SCROLLED_AT / EXIT_SCROLLED_AT in src/scripts/header.ts.
const ENTER = 72;
const EXIT = 8;

test.describe("Header scroll hysteresis — no shake, across widths", () => {
  for (const width of HEADER_SCROLL_WIDTHS) {
    test(`collapses and expands cleanly with no flicker @ ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const errors = trackErrorsAndWarnings(page);
      await page.goto("/");
      await installHeaderTransitionTracker(page);

      // 1: load at scrollY = 0, expanded.
      await expect(page.locator("#siteHeader")).not.toHaveClass(/scrolled/);

      // 2 & 3: slowly scroll across the collapse threshold, sampling
      // header/topbar heights every frame for the duration of the CSS
      // transition, then pause.
      await sampleHeaderHeights(page, 500);
      await wheelScrollTo(page, ENTER + 40); // comfortably past the enter threshold
      await page.waitForTimeout(550);

      await expect.poll(async () => (await getHeaderTransitions(page)).length).toBe(1);
      expect(await getHeaderTransitions(page)).toEqual([true]);
      await expect(page.locator("#siteHeader")).toHaveClass(/scrolled/);

      const heights = await getHeightSamples(page);
      expect(heights.length).toBeGreaterThan(2);
      // The bug's signature: header/topbar height reversing direction
      // mid-collapse because the class got removed and re-added.
      // Collapsing should be a single monotonic decrease.
      expect(isMonotonic(heights.map((h) => h.header), "decreasing")).toBe(true);
      expect(isMonotonic(heights.map((h) => h.topbar), "decreasing")).toBe(true);

      // 4: scroll slightly upward, remaining above the exit threshold — must stay collapsed.
      await wheelScrollTo(page, ENTER);
      await page.waitForTimeout(150);
      expect(await getHeaderTransitions(page)).toEqual([true]);
      await expect(page.locator("#siteHeader")).toHaveClass(/scrolled/);

      // 5: scroll slightly downward again — still collapsed, still no new transition.
      await wheelScrollTo(page, ENTER + 30);
      await page.waitForTimeout(150);
      expect(await getHeaderTransitions(page)).toEqual([true]);

      // 6: rapidly alternate scroll position while staying inside the
      // collapsed band (never touching either threshold) — must not flicker.
      for (let i = 0; i < 4; i++) {
        await wheelScrollTo(page, ENTER + 10, 8, 5);
        await wheelScrollTo(page, ENTER + 35, 8, 5);
      }
      await page.waitForTimeout(150);
      expect(await getHeaderTransitions(page)).toEqual([true]);
      await expect(page.locator("#siteHeader")).toHaveClass(/scrolled/);

      // 7: return fully to the top — expands exactly once.
      await wheelScrollTo(page, 0);
      await expect.poll(async () => (await getHeaderTransitions(page)).length).toBe(2);
      expect(await getHeaderTransitions(page)).toEqual([true, false]);
      await expect(page.locator("#siteHeader")).not.toHaveClass(/scrolled/);

      const overflow = await hasHorizontalOverflow(page);
      expect(overflow.overflow, `horizontal overflow at ${width}px`).toBe(false);
      expect(errors.all(), `console errors/warnings at ${width}px`).toEqual([]);
    });
  }
});

test.describe("Header never collapses on old-threshold-level jitter alone", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test(`rapid tiny scrolls straddling the pre-fix ${EXIT}px threshold never trigger a collapse`, async ({ page }) => {
    await page.goto("/");
    await installHeaderTransitionTracker(page);
    for (let i = 0; i < 5; i++) {
      await wheelScrollTo(page, EXIT - 4 > 0 ? EXIT - 4 : 0, 4, 5);
      await wheelScrollTo(page, EXIT + 6, 4, 5);
    }
    await page.waitForTimeout(150);
    expect(await getHeaderTransitions(page)).toEqual([]);
    await expect(page.locator("#siteHeader")).not.toHaveClass(/scrolled/);
  });
});

test.describe("Header scroll stability across navigation", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("collapses cleanly (exactly one transition) after an Astro ClientRouter navigation", async ({ page }) => {
    await page.goto("/");
    await installHeaderTransitionTracker(page);
    await wheelScrollTo(page, 200);
    await expect.poll(async () => (await getHeaderTransitions(page)).length).toBe(1);

    await page.click('a[href="/about"]');
    await page.waitForURL("**/about");
    // The header is fully swapped (not transition:persist) on navigation,
    // so it starts fresh at scrollY 0 on the new page.
    await expect(page.locator("#siteHeader")).not.toHaveClass(/scrolled/);

    await installHeaderTransitionTracker(page);
    await wheelScrollTo(page, 200);
    await expect.poll(async () => (await getHeaderTransitions(page)).length).toBe(1);
    expect(await getHeaderTransitions(page)).toEqual([true]);
  });

  test("collapses cleanly after browser back navigation", async ({ page }) => {
    await page.goto("/");
    await page.click('a[href="/about"]');
    await page.waitForURL("**/about");
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("#siteHeader")).toBeVisible();

    await installHeaderTransitionTracker(page);
    await wheelScrollTo(page, 200);
    await expect.poll(async () => (await getHeaderTransitions(page)).length).toBe(1);
    expect(await getHeaderTransitions(page)).toEqual([true]);
  });

  test("exactly one scroll listener remains active after repeated client-side navigations", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __scrollListenerCount: number };
      w.__scrollListenerCount = 0;
      const originalAdd = window.addEventListener.bind(window) as (...a: unknown[]) => void;
      const originalRemove = window.removeEventListener.bind(window) as (...a: unknown[]) => void;
      (window as unknown as { addEventListener: (...a: unknown[]) => void }).addEventListener = (...args: unknown[]) => {
        if (args[0] === "scroll") w.__scrollListenerCount++;
        originalAdd(...args);
      };
      (window as unknown as { removeEventListener: (...a: unknown[]) => void }).removeEventListener = (...args: unknown[]) => {
        if (args[0] === "scroll") w.__scrollListenerCount--;
        originalRemove(...args);
      };
    });
    await page.goto("/");
    for (let i = 0; i < 3; i++) {
      await page.click('a[href="/about"]');
      await page.waitForURL("**/about");
      await page.click('a[href="/"]');
      await page.waitForURL((url) => url.pathname === "/");
    }
    const count = await page.evaluate(() => (window as unknown as { __scrollListenerCount: number }).__scrollListenerCount);
    expect(count).toBe(1);
  });

  for (const route of ["/products", "/services", "/automation-technology", "/contact"]) {
    test(`collapses and expands cleanly on ${route}`, async ({ page }) => {
      await page.goto(route);
      await installHeaderTransitionTracker(page);
      await wheelScrollTo(page, 200);
      await expect.poll(async () => (await getHeaderTransitions(page)).length).toBe(1);
      expect(await getHeaderTransitions(page)).toEqual([true]);

      await wheelScrollTo(page, 0);
      await expect.poll(async () => (await getHeaderTransitions(page)).length).toBe(2);
      expect(await getHeaderTransitions(page)).toEqual([true, false]);
    });
  }
});

test.describe("Mobile menu unaffected by scroll-hysteresis changes", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("mobile menu still opens and closes correctly after the header has collapsed from scrolling", async ({ page }) => {
    await page.goto("/");
    await wheelScrollTo(page, 200);
    await expect.poll(async () => page.locator("#siteHeader").evaluate((el) => el.classList.contains("scrolled"))).toBe(true);

    await page.click("#burger");
    await expect(page.locator("#mobileMenu")).toHaveClass(/open/);
    await page.click("#mClose");
    await expect(page.locator("#mobileMenu")).not.toHaveClass(/open/);
  });
});

test.describe("Reduced motion", () => {
  test("header still collapses/expands cleanly with instant (non-animated) transitions", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors = trackErrorsAndWarnings(page);
    await page.goto("/");
    await installHeaderTransitionTracker(page);

    await wheelScrollTo(page, 200);
    await expect.poll(async () => (await getHeaderTransitions(page)).length).toBe(1);
    expect(await getHeaderTransitions(page)).toEqual([true]);

    await wheelScrollTo(page, 0);
    await expect.poll(async () => (await getHeaderTransitions(page)).length).toBe(2);
    expect(await getHeaderTransitions(page)).toEqual([true, false]);

    expect(errors.all()).toEqual([]);
    await context.close();
  });
});

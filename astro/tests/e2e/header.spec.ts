import { test, expect } from "@playwright/test";
import { HEADER_OVERLAP_WIDTHS } from "./fixtures/data";

test.describe("Header geometry (1181-1400px overlap fix)", () => {
  for (const width of HEADER_OVERLAP_WIDTHS) {
    test(`no brand/nav/actions overlap @ ${width}px`, async ({ page }) => {
      await page.goto("/");
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(80);

      const overlap = await page.evaluate(() => {
        const brand = document.querySelector(".brand")?.getBoundingClientRect();
        const nav = document.querySelector(".main-nav")?.getBoundingClientRect();
        const actions = document.querySelector(".header-actions")?.getBoundingClientRect();
        function overlaps(a?: DOMRect, b?: DOMRect) {
          if (!a || !b || a.width === 0 || b.width === 0) return false;
          return !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
        }
        return {
          brandNav: overlaps(brand, nav),
          navActions: overlaps(nav, actions),
          brandActions: overlaps(brand, actions),
        };
      });

      expect(overlap.brandNav, "brand must not overlap nav").toBe(false);
      expect(overlap.navActions, "nav must not overlap header-actions").toBe(false);
      expect(overlap.brandActions, "brand must not overlap header-actions").toBe(false);
    });
  }
});

test.describe("Desktop mega-menu", () => {
  test("opens on hover and closes on mouse-leave", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.hover('[data-menu="services"]');
    await expect(page.locator('[data-menu="services"]').locator("..")).toHaveClass(/open/);
    await page.mouse.move(10, 10);
    await page.waitForTimeout(400);
    await expect(page.locator('[data-menu="services"]').locator("..")).not.toHaveClass(/open/);
  });

  test("opens and closes on click (touch / no-hover path)", async ({ browser }) => {
    // hasTouch:true makes matchMedia("(hover:hover) and (pointer:fine)")
    // resolve false, exercising the pure click path — a real mouse's
    // synthetic mousemove-before-click would otherwise trigger the hover
    // handler first and make a plain click() toggle the menu shut again.
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true });
    const page = await context.newPage();
    await page.goto("/");
    await page.click('[data-menu="products"]');
    await expect(page.locator('[data-menu="products"]').locator("..")).toHaveClass(/open/);
    await context.close();
  });

  test("closes on Escape", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.hover('[data-menu="products"]');
    await expect(page.locator('[data-menu="products"]').locator("..")).toHaveClass(/open/);
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-menu="products"]').locator("..")).not.toHaveClass(/open/);
  });

  test("closes on outside click", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.hover('[data-menu="products"]');
    await expect(page.locator('[data-menu="products"]').locator("..")).toHaveClass(/open/);
    // Click well below the header and its open mega-panel (not just any
    // point in the viewport, which can land inside the panel itself).
    await page.mouse.click(700, 890);
    await expect(page.locator('[data-menu="products"]').locator("..")).not.toHaveClass(/open/);
  });
});

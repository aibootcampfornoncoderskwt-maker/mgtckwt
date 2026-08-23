import { test, expect } from "@playwright/test";
import { OVERFLOW_WIDTHS, HEADER_OVERLAP_WIDTHS, DESKTOP_NAV_MIN_WIDTH } from "./fixtures/data";
import { hasHorizontalOverflow } from "./fixtures/helpers";

const PAGES_TO_CHECK = ["/", "/automation-technology", "/automation-technology/industrial-ethernet-switches"];

test.describe("No horizontal overflow with the expanded nav (Home + Automation Technology)", () => {
  for (const route of PAGES_TO_CHECK) {
    test(`${route}`, async ({ page }) => {
      await page.goto(route, { waitUntil: "networkidle" });
      for (const width of OVERFLOW_WIDTHS) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(60);
        const { overflow, scrollWidth, clientWidth } = await hasHorizontalOverflow(page);
        expect(overflow, `${route} @ ${width}px — scrollWidth=${scrollWidth} clientWidth=${clientWidth}`).toBe(false);
      }
    });
  }
});

test.describe("No desktop header overlap across the transition range", () => {
  for (const route of PAGES_TO_CHECK) {
    for (const width of HEADER_OVERLAP_WIDTHS) {
      test(`${route} @ ${width}px`, async ({ page }) => {
        await page.goto(route);
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(80);

        const result = await page.evaluate(() => {
          const brand = document.querySelector(".brand")?.getBoundingClientRect();
          const navVisible = getComputedStyle(document.querySelector(".main-nav")!).display !== "none";
          const navBoxes = navVisible
            ? Array.from(document.querySelectorAll(".main-nav .nav-link, .main-nav .nav-btn, .mega-toggle")).map((el) => el.getBoundingClientRect())
            : [];
          const phone = document.querySelector(".header-phone")?.getBoundingClientRect();
          const quoteEl = document.querySelector(".header-actions .btn-sm");
          const quoteVisible = quoteEl ? getComputedStyle(quoteEl).display !== "none" : false;
          const quote = quoteVisible ? quoteEl!.getBoundingClientRect() : null;
          const burgerVisible = getComputedStyle(document.querySelector(".burger")!).display !== "none";
          const burger = burgerVisible ? document.querySelector(".burger")!.getBoundingClientRect() : null;

          function overlaps(a: DOMRect | null | undefined, b: DOMRect | null | undefined) {
            if (!a || !b || a.width === 0 || b.width === 0) return false;
            return !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
          }
          const boxes: [string, DOMRect | null | undefined][] = [["brand", brand], ["phone", phone], ["quote", quote], ["burger", burger]];
          navBoxes.forEach((r, i) => boxes.push([`nav${i}`, r]));
          const collisions: string[] = [];
          for (let i = 0; i < boxes.length; i++) {
            for (let j = i + 1; j < boxes.length; j++) {
              if (overlaps(boxes[i][1], boxes[j][1])) collisions.push(`${boxes[i][0]}<->${boxes[j][0]}`);
            }
          }
          return { navVisible, burgerVisible, quoteVisible, collisions };
        });

        expect(result.collisions, `collisions at ${width}px: ${JSON.stringify(result.collisions)}`).toEqual([]);
        // Exactly one of desktop-nav / burger-menu should be visible, never both, never neither.
        expect(result.navVisible).toBe(!result.burgerVisible);
        // The nav-visible/burger-visible split should land on the correct
        // side of the measured fit boundary for the 9-item nav.
        expect(result.navVisible).toBe(width >= DESKTOP_NAV_MIN_WIDTH);
      });
    }
  }
});

test.describe("Request a Quote CTA always has a reachable equivalent", () => {
  test("visible in the header above 430px", async ({ page }) => {
    await page.goto("/automation-technology");
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(page.locator(".header-actions .btn-sm")).toBeVisible();
  });

  test("reachable via the mobile menu drawer at <=430px (no bottom bar; header copy is hidden there as redundant)", async ({
    page,
  }) => {
    await page.goto("/automation-technology");
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(".mobile-bar")).toHaveCount(0);
    await page.click("#burger");
    await expect(page.locator("#mobileMenu .m-act-quote")).toBeVisible();
  });
});

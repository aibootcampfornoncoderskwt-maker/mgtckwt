import { test, expect } from "@playwright/test";
import { ALL_ROUTES, OVERFLOW_WIDTHS } from "./fixtures/data";
import { hasHorizontalOverflow } from "./fixtures/helpers";

// Regression test for the mobile horizontal-overflow bug found and fixed
// during the production-hardening pass (brand-tag beside the logo,
// header-actions "Request a Quote" duplicating the mobile bar, bare 1fr/
// Nfr grid tracks not implying minmax(0,...), and .p-grid's fixed
// minmax(310px,1fr) floor). Every public route must pass at every
// approved width, permanently.
test.describe("No horizontal overflow at any approved width", () => {
  for (const route of ALL_ROUTES) {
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

import { test, expect } from "@playwright/test";
import { ALL_ROUTES } from "./fixtures/data";
import { trackErrors, trackFailedLocalRequests } from "./fixtures/helpers";

test.describe("Every public route", () => {
  for (const route of ALL_ROUTES) {
    test(`${route} loads with no console errors and no failed local image requests`, async ({ page, baseURL }) => {
      const errors = trackErrors(page);
      const failedRequests = trackFailedLocalRequests(page, baseURL!);

      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.ok(), `${route} should return a successful HTTP status`).toBeTruthy();

      await page.waitForTimeout(200);

      const failedImages = failedRequests.filter((r) => /\.(png|webp|avif|jpg|jpeg|svg|ico)/i.test(r));
      expect(failedImages, `${route}: no failed local image requests`).toEqual([]);
      expect(errors.all(), `${route}: no console/page errors`).toEqual([]);

      // Exactly one <h1> per rendered page — a basic structural sanity
      // check that the route actually rendered real content, not a blank
      // shell.
      await expect(page.locator("h1")).toHaveCount(1);

      // Regression guard: lucide's createIcons() looks icons up by
      // PascalCase-ing the data-lucide value (e.g. "arrow-right" ->
      // "ArrowRight") — a kebab-case icons map silently fails this
      // lookup and every <i data-lucide> is left un-rendered as plain
      // text, with only a console *warning* (not an error) as a trace.
      // Assert real <svg> icons exist wherever the page has any.
      const iconHosts = page.locator("[data-lucide]");
      const hostCount = await iconHosts.count();
      if (hostCount > 0) {
        const svgCount = await page.locator("svg[data-lucide]").count();
        expect(svgCount, `${route}: every data-lucide element should have rendered as an <svg>`).toBe(hostCount);
      }
    });
  }
});

test("unknown route returns 404 with custom not-found content", async ({ page }) => {
  const response = await page.goto("/this-route-does-not-exist", { waitUntil: "networkidle" });
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toContainText("warehouse");
  await expect(page.locator('.nf a[href="/"]')).toContainText("Back to Home");
});

import { test, expect } from "@playwright/test";

test.describe("Service detail routes", () => {
  test("a service detail page renders title, coverage list, and related services", async ({ page }) => {
    await page.goto("/services/forklift-service");
    await expect(page.locator("h1")).toHaveText("Forklift Service & Repair");
    await expect(page.locator(".app-list li")).not.toHaveCount(0);
    await expect(page.locator(".related-sec .p-card")).not.toHaveCount(0);
  });

  test("service list links navigate to the correct detail route", async ({ page }) => {
    await page.goto("/services");
    // Scope to the page body content — the same href also exists,
    // permanently hidden (visibility:hidden), inside the header's
    // mega-menu, which .first() could otherwise resolve to.
    await page.locator('.container-t a[href="/services/preventive-maintenance"]').first().click();
    await page.waitForURL("**/services/preventive-maintenance");
    await expect(page.locator("h1")).toHaveText("Preventive Maintenance");
  });
});

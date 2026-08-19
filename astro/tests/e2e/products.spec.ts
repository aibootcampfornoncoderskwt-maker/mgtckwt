import { test, expect } from "@playwright/test";

test.describe("Product filters", () => {
  test("filtering narrows the grid and updates the count text", async ({ page }) => {
    await page.goto("/products");
    const initialCount = await page.locator(".p-grid .p-card").count();
    expect(initialCount).toBeGreaterThan(0);

    await page.click('[data-filter="reach"]');
    await page.waitForTimeout(400);
    const filteredCount = await page.locator(".p-grid .p-card").count();
    expect(filteredCount).toBeGreaterThan(0);
    expect(filteredCount).toBeLessThan(initialCount);
    await expect(page.locator("#filterCount")).toContainText(`Showing ${filteredCount} of ${initialCount}`);
  });

  test("selecting 'All Equipment' restores the full grid", async ({ page }) => {
    await page.goto("/products");
    const initialCount = await page.locator(".p-grid .p-card").count();
    await page.click('[data-filter="stackers"]');
    await page.waitForTimeout(300);
    await page.click('[data-filter="all"]');
    await page.waitForTimeout(300);
    await expect(page.locator(".p-grid .p-card")).toHaveCount(initialCount);
  });
});

test.describe("Product detail routes", () => {
  test("a product detail page renders title, overview, applications and related products", async ({ page }) => {
    await page.goto("/products/diesel-forklifts");
    await expect(page.locator("h1")).toHaveText("Diesel Forklifts");
    await expect(page.locator(".detail-info .ov")).not.toBeEmpty();
    await expect(page.locator(".app-list li")).not.toHaveCount(0);
    await expect(page.locator(".related-sec .p-card")).not.toHaveCount(0);
  });

  test("product card links navigate to the correct detail route", async ({ page }) => {
    await page.goto("/products");
    await page.locator('.p-card a[href="/products/diesel-forklifts"]').first().click();
    await page.waitForURL("**/products/diesel-forklifts");
    await expect(page.locator("h1")).toHaveText("Diesel Forklifts");
  });
});

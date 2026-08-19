import { test, expect } from "@playwright/test";

test.describe("Mobile menu", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens, locks body scroll, and closes", async ({ page }) => {
    await page.goto("/");
    await page.click("#burger");
    await expect(page.locator("#mobileMenu")).toHaveClass(/open/);
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");

    await page.click("#mClose");
    await expect(page.locator("#mobileMenu")).not.toHaveClass(/open/);
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  });

  test("accordion sections expand and collapse independently", async ({ page }) => {
    await page.goto("/");
    await page.click("#burger");

    const firstAcc = page.locator("#mobileMenu .m-acc").first();
    const firstBtn = firstAcc.locator(".m-acc-btn");
    await expect(firstAcc).not.toHaveClass(/open/);

    await firstBtn.click();
    await expect(firstAcc).toHaveClass(/open/);
    await expect(firstBtn).toHaveAttribute("aria-expanded", "true");

    // A second accordion opens independently, without closing the first
    // (matches the original — each accordion toggles its own panel only).
    const secondAcc = page.locator("#mobileMenu .m-acc").nth(1);
    await secondAcc.locator(".m-acc-btn").click();
    await expect(secondAcc).toHaveClass(/open/);
    await expect(firstAcc).toHaveClass(/open/);

    await firstBtn.click();
    await expect(firstAcc).not.toHaveClass(/open/);
    await expect(firstBtn).toHaveAttribute("aria-expanded", "false");
  });

  test("clicking a link inside the menu closes it and navigates", async ({ page }) => {
    await page.goto("/");
    await page.click("#burger");
    await page.click("#mobileMenu .m-acc-btn"); // expand "Products" accordion
    await page.click('#mobileMenu a[href="/products"]');
    await page.waitForURL("**/products");
    await expect(page.locator("#mobileMenu")).not.toHaveClass(/open/);
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
  });

  test("body scroll lock cannot remain active after a client-side navigation", async ({ page }) => {
    await page.goto("/");
    await page.click("#burger");
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
    // "/about" lives in the "Company" accordion (the last one), not
    // "Products" (the first) — expand the one that actually holds it.
    await page.click('#mobileMenu .m-acc:has-text("Company") .m-acc-btn');
    await page.click('#mobileMenu a[href="/about"]');
    await page.waitForURL("**/about");
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    await expect(page.locator("#mobileMenu")).not.toHaveClass(/open/);
  });
});

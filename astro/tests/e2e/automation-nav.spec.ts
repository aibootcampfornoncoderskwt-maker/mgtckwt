import { test, expect } from "@playwright/test";
import { AUTOMATION_CATEGORY_SLUGS } from "./fixtures/data";

test.describe("Home in navigation", () => {
  test("Home is the first item in desktop navigation and links to /", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const firstItem = page.locator(".main-nav ul > li").first();
    const homeLink = firstItem.locator("a");
    await expect(homeLink).toHaveText("Home");
    await expect(homeLink).toHaveAttribute("href", "/");
  });

  test("Home is the first item in the mobile menu", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.click("#burger");
    const firstItem = page.locator(".m-menu-nav > *").first();
    await expect(firstItem).toHaveText("Home");
    await expect(firstItem).toHaveAttribute("href", "/");
  });

  test("Home has an accessible active state on /", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator('[data-nav="home"]')).toHaveClass(/active/);
  });

  test("Home does not have an active state on another page", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/about");
    await expect(page.locator('[data-nav="home"]')).not.toHaveClass(/active/);
    await expect(page.locator('[data-nav="about"]')).toHaveClass(/active/);
  });
});

test.describe("Automation Technology in desktop navigation", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("appears in the nav and its label links to the landing page", async ({ page }) => {
    await page.goto("/");
    const link = page.locator('[data-nav="automation-technology"]');
    await expect(link).toHaveText("Automation");
    await expect(link).toHaveAttribute("href", "/automation-technology");
  });

  test("clicking the label navigates to the landing page (not just toggles the dropdown)", async ({ page }) => {
    await page.goto("/");
    await page.click('[data-nav="automation-technology"]');
    await page.waitForURL("**/automation-technology");
    await expect(page.locator("h1")).toContainText("Industrial Automation Technology");
  });

  test("has an accessible active state on the landing page and every category page", async ({ page }) => {
    await page.goto("/automation-technology");
    await expect(page.locator('[data-nav="automation-technology"]')).toHaveClass(/active/);
    await page.goto("/automation-technology/io-systems");
    await expect(page.locator('[data-nav="automation-technology"]')).toHaveClass(/active/);
  });

  test("dropdown opens on hover and closes on mouse-leave", async ({ page }) => {
    await page.goto("/");
    await page.hover('[data-menu="automation"]');
    await expect(page.locator('[data-menu="automation"]').locator("..")).toHaveClass(/open/);
    await expect(page.locator('[data-menu="automation"]')).toHaveAttribute("aria-expanded", "true");
    await page.mouse.move(10, 10);
    await page.waitForTimeout(400);
    await expect(page.locator('[data-menu="automation"]').locator("..")).not.toHaveClass(/open/);
    await expect(page.locator('[data-menu="automation"]')).toHaveAttribute("aria-expanded", "false");
  });

  test("dropdown opens on click of the chevron toggle (touch/no-hover path)", async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true });
    const page = await context.newPage();
    await page.goto("/");
    await page.click('[data-menu="automation"]');
    await expect(page.locator('[data-menu="automation"]').locator("..")).toHaveClass(/open/);
    await context.close();
  });

  test("dropdown opens via keyboard (Tab to the toggle, then Enter/Space)", async ({ page }) => {
    await page.goto("/");
    await page.locator('[data-menu="automation"]').focus();
    await expect(page.locator('[data-menu="automation"]')).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator('[data-menu="automation"]').locator("..")).toHaveClass(/open/);
    await expect(page.locator('[data-menu="automation"]')).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Enter");
    await expect(page.locator('[data-menu="automation"]').locator("..")).not.toHaveClass(/open/);

    await page.keyboard.press("Space");
    await expect(page.locator('[data-menu="automation"]').locator("..")).toHaveClass(/open/);
  });

  test("Escape closes the dropdown", async ({ page }) => {
    await page.goto("/");
    await page.hover('[data-menu="automation"]');
    await expect(page.locator('[data-menu="automation"]').locator("..")).toHaveClass(/open/);
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-menu="automation"]').locator("..")).not.toHaveClass(/open/);
  });

  test("outside click closes the dropdown", async ({ page }) => {
    await page.goto("/");
    await page.hover('[data-menu="automation"]');
    await expect(page.locator('[data-menu="automation"]').locator("..")).toHaveClass(/open/);
    await page.mouse.click(700, 890);
    await expect(page.locator('[data-menu="automation"]').locator("..")).not.toHaveClass(/open/);
  });

  test("has correct aria-controls referencing the panel's id", async ({ page }) => {
    await page.goto("/");
    const toggle = page.locator('[data-menu="automation"]');
    const controls = await toggle.getAttribute("aria-controls");
    expect(controls).toBe("mega-automation-panel");
    await expect(page.locator(`#${controls}`)).toHaveCount(1);
  });

  test("every submenu link resolves to the correct category route", async ({ page }) => {
    await page.goto("/");
    await page.hover('[data-menu="automation"]');
    // Scoped to the plain category list — the mega-feature card
    // intentionally links to the same (first) category a second time
    // as a visual highlight, exactly like the existing Products menu's
    // own mega-feature duplicates one of its list links.
    for (const slug of AUTOMATION_CATEGORY_SLUGS) {
      await expect(page.locator(`.mega-panel .mega-links a[href="/automation-technology/${slug}"]`)).toHaveCount(1);
    }
  });

  test("the mega-panel's featured link and image are present", async ({ page }) => {
    await page.goto("/");
    await page.hover('[data-menu="automation"]');
    const feature = page.locator("#mega-automation-panel .mega-feature");
    await expect(feature).toHaveCount(1);
    await expect(feature.locator("img")).toHaveCount(1);
  });
});

test.describe("Automation Technology mobile accordion", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("accordion expands and lists the landing page plus all seven categories", async ({ page }) => {
    await page.goto("/");
    await page.click("#burger");
    const acc = page.locator('#mobileMenu .m-acc:has-text("Automation Technology")');
    await acc.locator(".m-acc-btn").click();
    await expect(acc).toHaveClass(/open/);
    await expect(acc.locator('a[href="/automation-technology"]')).toHaveCount(1);
    for (const slug of AUTOMATION_CATEGORY_SLUGS) {
      await expect(acc.locator(`a[href="/automation-technology/${slug}"]`)).toHaveCount(1);
    }
  });

  test("selecting a category closes the mobile menu, releases scroll lock, and navigates", async ({ page }) => {
    await page.goto("/");
    await page.click("#burger");
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
    const acc = page.locator('#mobileMenu .m-acc:has-text("Automation Technology")');
    await acc.locator(".m-acc-btn").click();
    await acc.locator('a[href="/automation-technology/controllers"]').click();
    await page.waitForURL("**/automation-technology/controllers");
    await expect(page.locator("#mobileMenu")).not.toHaveClass(/open/);
    await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    await expect(page.locator("h1")).toHaveText("Controllers");
  });

  test("the landing page itself remains reachable from the accordion", async ({ page }) => {
    await page.goto("/");
    await page.click("#burger");
    const acc = page.locator('#mobileMenu .m-acc:has-text("Automation Technology")');
    await acc.locator(".m-acc-btn").click();
    await acc.locator('a[href="/automation-technology"]').click();
    await page.waitForURL("**/automation-technology");
    await expect(page.locator("h1")).toContainText("Industrial Automation Technology");
  });
});

import { test, expect } from "@playwright/test";
import { CONTACT, WA_LINK_PREFIX } from "./fixtures/data";

test.describe("Phone, email, and WhatsApp links", () => {
  test("header phone link uses the correct number", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.locator(".header-phone")).toHaveAttribute("href", `tel:${CONTACT.tel}`);
  });

  test("footer phone and email links are correct", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".footer-contact a", { hasText: CONTACT.phone })).toHaveAttribute("href", `tel:${CONTACT.tel}`);
    await expect(page.locator(`.footer-contact a[href="mailto:${CONTACT.email}"]`)).toHaveCount(1);
  });

  test("floating WhatsApp button links to the correct number with a prefilled message", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto("/");
    const href = await page.locator(".wa-float").getAttribute("href");
    expect(href).toContain(WA_LINK_PREFIX);
    expect(decodeURIComponent(href ?? "")).toContain("Hello MGTC");
  });

  test("mobile call and WhatsApp access are correct (no bottom bar — header phone icon + floating WhatsApp button)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.locator(".mobile-bar")).toHaveCount(0);
    await expect(page.locator(".header-phone")).toHaveAttribute("href", `tel:${CONTACT.tel}`);
    const waHref = await page.locator(".wa-float").getAttribute("href");
    expect(waHref).toContain(WA_LINK_PREFIX);
  });

  test("product detail mini-contact links are correct", async ({ page }) => {
    await page.goto("/products/diesel-forklifts");
    await expect(page.locator(`.mini-contact a[href="tel:${CONTACT.tel}"]`)).toHaveCount(1);
    await expect(page.locator(`.mini-contact a[href="mailto:${CONTACT.email}"]`)).toHaveCount(1);
    const waHref = await page.locator(".mini-contact a", { hasText: "WhatsApp" }).getAttribute("href");
    expect(waHref).toContain(WA_LINK_PREFIX);
  });
});

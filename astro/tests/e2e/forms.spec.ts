import { test, expect } from "@playwright/test";
import { CONTACT } from "./fixtures/data";

test.describe("Contact form validation and demo submission", () => {
  test("empty submit shows inline validation errors and does not submit", async ({ page }) => {
    await page.goto("/contact");
    await page.click("form[data-form] [type=submit]");
    await page.waitForTimeout(200);
    const invalidCount = await page.locator(".field.invalid").count();
    expect(invalidCount).toBeGreaterThan(0);
    await expect(page.locator("form[data-form]")).toHaveCount(1); // form still present, not replaced
  });

  test("invalid email and phone show field-specific errors", async ({ page }) => {
    await page.goto("/contact");
    await page.fill("#f-email", "not-an-email");
    await page.fill("#f-phone", "x");
    await page.click("form[data-form] [type=submit]");
    await page.waitForTimeout(200);
    await expect(page.locator("#f-email").locator("..").locator(".field-error")).toHaveText(/valid email/i);
    await expect(page.locator("#f-phone").locator("..").locator(".field-error")).toHaveText(/valid phone/i);
  });

  test("a valid submit shows the documented demo success message (no real backend)", async ({ page }) => {
    await page.goto("/contact");
    await page.fill("#f-fullname", "Test User");
    await page.fill("#f-phone", CONTACT.phone);
    await page.fill("#f-email", "test@example.com");
    await page.fill("#f-subject", "Test enquiry");
    await page.fill("#f-message", "Automated test message.");
    await page.click("form[data-form] [type=submit]");

    // Original demo behavior: ~1.1s simulated delay, then the form is
    // replaced with a static success block. This is intentionally NOT a
    // real submission — see the migration report's form-status warning.
    await expect(page.locator(".form-success")).toBeVisible({ timeout: 3000 });
    await expect(page.locator(".form-success .demo-note")).toContainText("DEMO MODE");
    await expect(page.locator("form[data-form]")).toHaveCount(0);
  });

  test("clearing an invalid field removes its error state on input", async ({ page }) => {
    await page.goto("/contact");
    await page.click("form[data-form] [type=submit]");
    await page.waitForTimeout(200);
    const field = page.locator("#f-fullname").locator("..");
    await expect(field).toHaveClass(/invalid/);
    await page.fill("#f-fullname", "Someone");
    await expect(field).not.toHaveClass(/invalid/);
  });
});

test.describe("Spare-parts enquiry form", () => {
  test("is locked to the Spare Parts Enquiry type and validates its own required fields", async ({ page }) => {
    await page.goto("/spare-parts");
    const chip = page.locator("#et-parts");
    await expect(chip).toBeChecked();
    await page.locator("form[data-form][novalidate]").last().locator("[type=submit]").click();
    await page.waitForTimeout(200);
    const invalidCount = await page.locator(".form-card .field.invalid").count();
    expect(invalidCount).toBeGreaterThan(0);
  });
});

test.describe("Contact ?type= preset", () => {
  const cases: [string, string][] = [
    ["equipment", "et-equipment"],
    ["service", "et-service"],
    ["parts", "et-parts"],
    ["rental", "et-rental"],
    ["solution", "et-solution"],
  ];

  for (const [type, id] of cases) {
    test(`?type=${type} pre-selects the matching chip`, async ({ page }) => {
      await page.goto(`/contact?type=${type}`);
      await page.waitForTimeout(200);
      await expect(page.locator(`#${id}`)).toBeChecked();
    });
  }

  test("no query string defaults to General Enquiry", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator("#et-general")).toBeChecked();
  });
});

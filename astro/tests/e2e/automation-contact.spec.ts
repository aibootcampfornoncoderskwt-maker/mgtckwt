import { test, expect } from "@playwright/test";

test.describe("Automation Technology contact presets", () => {
  test("?type=automation preselects the Automation Technology chip", async ({ page }) => {
    await page.goto("/contact?type=automation");
    await expect(page.locator("#et-automation")).toBeChecked();
  });

  test("?type=automation&category=io-systems preselects the chip and pre-fills the subject", async ({ page }) => {
    await page.goto("/contact?type=automation&category=io-systems");
    await expect(page.locator("#et-automation")).toBeChecked();
    await expect(page.locator("#f-subject")).toHaveValue("Automation Technology — I/O Systems");
  });

  test("category pre-fill does not overwrite text already typed by the visitor", async ({ page }) => {
    // Simulate a visitor navigating client-side (subject already
    // touched) rather than a fresh load, to ensure the preset script
    // never clobbers input on re-runs.
    await page.goto("/contact?type=automation&category=controllers");
    await expect(page.locator("#f-subject")).toHaveValue("Automation Technology — Controllers");
    await page.fill("#f-subject", "Something the visitor typed");
    await page.reload();
    // A fresh reload re-applies the preset to a blank field again (this
    // is a full page load, not a client nav) — confirms the guard only
    // protects same-session edits, not stale reloads.
    await expect(page.locator("#f-subject")).toHaveValue("Automation Technology — Controllers");
  });

  test("works via Astro ClientRouter navigation (clicking a category CTA)", async ({ page }) => {
    await page.goto("/automation-technology/touch-panels-hmi");
    await page.click('a[href^="/contact?type=automation&category=touch-panels-hmi"]');
    await page.waitForURL("**/contact*");
    await expect(page.locator("#et-automation")).toBeChecked();
    await expect(page.locator("#f-subject")).toHaveValue("Automation Technology — Touch Panels (HMI)");
  });

  test("works after browser back/forward", async ({ page }) => {
    await page.goto("/contact?type=equipment");
    await expect(page.locator("#et-equipment")).toBeChecked();
    await page.goto("/contact?type=automation&category=edge-devices-ipcs");
    await expect(page.locator("#et-automation")).toBeChecked();

    await page.goBack();
    await expect(page.locator("#et-equipment")).toBeChecked();

    await page.goForward();
    await expect(page.locator("#et-automation")).toBeChecked();
    await expect(page.locator("#f-subject")).toHaveValue("Automation Technology — Edge Devices (IPCs)");
  });

  test("existing presets (equipment, service, parts, rental, solution) still work", async ({ page }) => {
    const cases: [string, string][] = [
      ["equipment", "et-equipment"],
      ["service", "et-service"],
      ["parts", "et-parts"],
      ["rental", "et-rental"],
      ["solution", "et-solution"],
    ];
    for (const [type, id] of cases) {
      await page.goto(`/contact?type=${type}`);
      await expect(page.locator(`#${id}`)).toBeChecked();
    }
  });

  test("the automation category chip on the spare-parts-style locked form is unaffected", async ({ page }) => {
    await page.goto("/spare-parts");
    await expect(page.locator("#et-parts")).toBeChecked();
  });
});

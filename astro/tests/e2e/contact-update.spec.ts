import { test, expect } from "@playwright/test";
import { ALL_ROUTES, CONTACT } from "./fixtures/data";

// Permanent regression coverage for the 2026-08-24 contact-data update:
// mobile number 55570617 -> 55570610, and the new Service & After-Sales
// email (support@mgtckw.com) alongside the existing general email
// (info@mgtckw.com). See src/data/contact.ts for the single source of
// truth these assertions are checked against.

const OLD_PHONE = "55570617";
const OLD_TEL = "+96555570617";
const OLD_WA = "96555570617";

test.describe("Old phone number is fully retired", () => {
  for (const route of ALL_ROUTES) {
    test(`${route}: no trace of the old number in rendered HTML`, async ({ request }) => {
      const res = await request.get(route);
      const html = await res.text();
      expect(html, `${route} should not contain the old compact number`).not.toContain(OLD_PHONE);
      expect(html, `${route} should not contain the old tel: number`).not.toContain(OLD_TEL);
      expect(html, `${route} should not contain the old WhatsApp number`).not.toContain(OLD_WA);
    });
  }
});

test.describe("New phone number is used everywhere, consistently", () => {
  test("every tel: link on the homepage resolves to the one new number", async ({ request }) => {
    const res = await request.get("/");
    const html = await res.text();
    const hrefs = [...html.matchAll(/href="(tel:[^"]+)"/g)].map((m) => m[1]);
    expect(hrefs.length, "homepage should contain at least one tel: link").toBeGreaterThan(0);
    const distinct = new Set(hrefs);
    expect([...distinct], "no duplicate/conflicting tel: values").toEqual([`tel:${CONTACT.tel}`]);
  });

  test("every wa.me link on the homepage uses the one new WhatsApp number", async ({ request }) => {
    const res = await request.get("/");
    const html = await res.text();
    const hrefs = [...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)].map((m) => m[1]);
    expect(hrefs.length, "homepage should contain at least one wa.me link").toBeGreaterThan(0);
    for (const href of hrefs) {
      expect(href.startsWith(`https://wa.me/${CONTACT.wa}`), `unexpected WhatsApp target: ${href}`).toBe(true);
    }
  });

  test("the approved WhatsApp prefilled message is preserved and correctly encoded", async ({ page }) => {
    await page.goto("/");
    const href = await page.locator(".wa-float").getAttribute("href");
    expect(href).toContain(`https://wa.me/${CONTACT.wa}`);
    expect(decodeURIComponent(href ?? "")).toContain(
      "Hello MGTC, I’m contacting you through your website. I would like to enquire about your products/services.",
    );
  });

  test("contact page shows the detailed +965 5557 0610 format without changing the underlying tel: link", async ({ page }) => {
    await page.goto("/contact");
    const phoneLink = page.locator(`.cs-row a[href="tel:${CONTACT.tel}"]`).first();
    await expect(phoneLink).toBeVisible();
    await expect(phoneLink).toHaveText(CONTACT.phoneDisplay);
  });
});

test.describe("General email is preserved", () => {
  test("info@mgtckw.com remains present and clickable on the homepage and contact page", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(`a[href="mailto:${CONTACT.email}"]`).first()).toBeVisible();
    await page.goto("/contact");
    await expect(page.locator(`a[href="mailto:${CONTACT.email}"]`).first()).toBeVisible();
  });
});

test.describe("Service & After-Sales email is placed where users expect it", () => {
  test("support@mgtckw.com appears on the Contact page with the correct mailto: subject", async ({ page }) => {
    await page.goto("/contact");
    const link = page.locator(`a[href^="mailto:${CONTACT.supportEmail}"]`).first();
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", `mailto:${CONTACT.supportEmail}?subject=Service%20%26%20After-Sales%20Enquiry`);
  });

  test("support@mgtckw.com appears on the Services listing page", async ({ page }) => {
    await page.goto("/services");
    await expect(page.locator(`a[href^="mailto:${CONTACT.supportEmail}"]`).first()).toBeVisible();
  });

  test("support@mgtckw.com appears as an email CTA on a service detail page, alongside the phone CTA", async ({ page }) => {
    await page.goto("/services/forklift-service");
    await expect(page.locator(`.detail-ctas a[href^="mailto:${CONTACT.supportEmail}"]`)).toBeVisible();
    await expect(page.locator(`.detail-ctas a[href="tel:${CONTACT.tel}"]`)).toBeVisible();
  });

  test("support@mgtckw.com appears in the footer on every page, alongside the general email", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(`.footer-contact a[href^="mailto:${CONTACT.supportEmail}"]`)).toBeVisible();
    await expect(page.locator(`.footer-contact a[href="mailto:${CONTACT.email}"]`)).toBeVisible();
  });

  test("support email is not scattered onto unrelated general-enquiry surfaces (product mini-contact, CTA band)", async ({ page }) => {
    // The footer is global and intentionally carries the support email on
    // every page (that's the one approved "Footer" placement) — this test
    // checks the *product page's own* contact surfaces, not the footer.
    await page.goto("/products/diesel-forklifts");
    await expect(page.locator(`.mini-contact a[href^="mailto:${CONTACT.supportEmail}"]`)).toHaveCount(0);
    await expect(page.locator(`.cta-band a[href^="mailto:${CONTACT.supportEmail}"]`)).toHaveCount(0);
  });
});

test.describe("Structured data reflects the new contact details", () => {
  test("Organization JSON-LD uses the new telephone and preserves the general email", async ({ page }) => {
    await page.goto("/");
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const graph = blocks.map((b) => JSON.parse(b)).find((d) => Array.isArray(d["@graph"]));
    const org = graph["@graph"].find((n: any) => n["@type"] === "LocalBusiness");
    expect(org.telephone).toBe(CONTACT.tel);
    expect(org.email).toBe(CONTACT.email);
  });

  test("Organization JSON-LD includes both General enquiries and Service and after-sales ContactPoints", async ({ page }) => {
    await page.goto("/");
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const graph = blocks.map((b) => JSON.parse(b)).find((d) => Array.isArray(d["@graph"]));
    const org = graph["@graph"].find((n: any) => n["@type"] === "LocalBusiness");
    expect(Array.isArray(org.contactPoint)).toBe(true);
    expect(org.contactPoint).toHaveLength(2);

    const general = org.contactPoint.find((c: any) => c.contactType === "General enquiries");
    expect(general).toMatchObject({ "@type": "ContactPoint", telephone: CONTACT.tel, email: CONTACT.email });
    expect(general.areaServed.name).toBe("Kuwait");

    const support = org.contactPoint.find((c: any) => c.contactType === "Service and after-sales support");
    expect(support).toMatchObject({ "@type": "ContactPoint", telephone: CONTACT.tel, email: CONTACT.supportEmail });
    expect(support.areaServed.name).toBe("Kuwait");
  });

  test("no duplicate or conflicting phone numbers exist across the Organization node", async ({ page }) => {
    await page.goto("/");
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const graph = blocks.map((b) => JSON.parse(b)).find((d) => Array.isArray(d["@graph"]));
    const org = graph["@graph"].find((n: any) => n["@type"] === "LocalBusiness");
    const phones = [org.telephone, ...org.contactPoint.map((c: any) => c.telephone)];
    expect(new Set(phones).size, "every phone value in the Organization node should be identical").toBe(1);
    expect(phones[0]).toBe(CONTACT.tel);
    // No invented facts alongside the new contact points.
    expect(org.openingHours).toBeUndefined();
    expect(org.contactPoint.some((c: any) => "availableLanguage" in c || "hoursAvailable" in c)).toBe(false);
  });
});

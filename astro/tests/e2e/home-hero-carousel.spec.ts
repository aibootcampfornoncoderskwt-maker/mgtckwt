import { test, expect } from "@playwright/test";
import { HERO_CAROUSEL_WIDTHS } from "./fixtures/data";
import { trackErrorsAndWarnings, trackFailedLocalRequests, hasHorizontalOverflow } from "./fixtures/helpers";

const SLIDE_MS = 5500;
const IMAGE_NAMES = ["hero-material-handling", "hero-warehouse-automation", "hero-after-sales-service"];

/** Reads the carousel's current DOM state in one round trip. */
async function carouselState(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const slides = Array.from(document.querySelectorAll(".hero-slide"));
    const dots = Array.from(document.querySelectorAll(".hero-dot"));
    return {
      activeSlides: slides.filter((s) => s.classList.contains("is-active")).map((s) => s.getAttribute("data-slide")),
      hiddenSlides: slides.filter((s) => s.getAttribute("aria-hidden") === "true").map((s) => s.getAttribute("data-slide")),
      activeDots: dots.filter((d) => d.classList.contains("is-active")).map((d) => d.getAttribute("data-dot")),
      currentDots: dots.filter((d) => d.getAttribute("aria-current") === "true").map((d) => d.getAttribute("data-dot")),
      slideCount: slides.length,
      dotCount: dots.length,
    };
  });
}

test.describe("Hero carousel — images and initial state", () => {
  test("all three hero images are present with correct alt text and src", async ({ page }) => {
    await page.goto("/");
    const slides = page.locator(".hero-slide");
    await expect(slides).toHaveCount(3);

    const expectedAlt = [
      "Modern forklift handling palletized goods inside a high-bay warehouse",
      "Automated warehouse transport system moving palletized goods",
      "Service technicians inspecting and maintaining an industrial forklift",
    ];
    for (let i = 0; i < 3; i++) {
      const img = slides.nth(i).locator("img");
      await expect(img).toHaveAttribute("alt", expectedAlt[i]);
      const src = await img.getAttribute("src");
      expect(src).toContain(IMAGE_NAMES[i]);
    }
  });

  test("first image is active on initial render; other two are hidden from the a11y tree", async ({ page }) => {
    await page.goto("/");
    const state = await carouselState(page);
    expect(state.activeSlides).toEqual(["0"]);
    expect(state.hiddenSlides.sort()).toEqual(["1", "2"]);
    expect(state.activeDots).toEqual(["0"]);
    expect(state.currentDots).toEqual(["0"]);
  });

  test("first slide's image is eager + high priority; the other two are lazy", async ({ page }) => {
    await page.goto("/");
    const slides = page.locator(".hero-slide");
    await expect(slides.nth(0).locator("img")).toHaveAttribute("loading", "eager");
    await expect(slides.nth(0).locator("img")).toHaveAttribute("fetchpriority", "high");
    await expect(slides.nth(1).locator("img")).toHaveAttribute("loading", "lazy");
    await expect(slides.nth(2).locator("img")).toHaveAttribute("loading", "lazy");
  });

  test("only the first slide's AVIF variant is preloaded", async ({ page }) => {
    await page.goto("/");
    const preloads = await page.locator('link[rel="preload"][as="image"]').all();
    expect(preloads.length).toBe(1);
    const srcset = await preloads[0].getAttribute("imagesrcset");
    expect(srcset).toContain("hero-material-handling");
    expect(srcset).not.toContain("hero-warehouse-automation");
    expect(srcset).not.toContain("hero-after-sales-service");
  });
});

test.describe("Hero carousel — rotation and dot navigation", () => {
  test("advances automatically to the next slide after ~5.5s", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1000);
    expect((await carouselState(page)).activeSlides).toEqual(["0"]);
    await page.waitForTimeout(SLIDE_MS + 1000);
    expect((await carouselState(page)).activeSlides).toEqual(["1"]);
  });

  test("loops back to the first image after the third", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1000);
    await page.locator('.hero-dot[data-dot="2"]').click();
    expect((await carouselState(page)).activeSlides).toEqual(["2"]);
    await page.waitForTimeout(SLIDE_MS + 1000);
    expect((await carouselState(page)).activeSlides).toEqual(["0"]);
  });

  test("clicking a dot displays that slide and restarts the timing cycle", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(1000);

    await page.locator('.hero-dot[data-dot="2"]').click();
    const state = await carouselState(page);
    expect(state.activeSlides).toEqual(["2"]);
    expect(state.activeDots).toEqual(["2"]);
    expect(state.currentDots).toEqual(["2"]);

    // Restarted cycle: 4s after the click (< 5.5s) it must still be on
    // slide 2 — proving the click reset the timer rather than the
    // pre-click countdown continuing to run underneath it.
    await page.waitForTimeout(4000);
    expect((await carouselState(page)).activeSlides).toEqual(["2"]);
  });

  test("only one slide and one dot are ever active at once, across several interactions", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(500);
    for (const dot of [1, 0, 2, 0]) {
      await page.locator(`.hero-dot[data-dot="${dot}"]`).click();
      const state = await carouselState(page);
      expect(state.activeSlides.length).toBe(1);
      expect(state.activeDots.length).toBe(1);
      expect(state.currentDots.length).toBe(1);
      expect(state.activeSlides[0]).toBe(String(dot));
    }
  });
});

test.describe("Hero carousel — reduced motion", () => {
  test("does not auto-advance when prefers-reduced-motion is set", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await page.waitForTimeout(500);
    expect((await carouselState(page)).activeSlides).toEqual(["0"]);
    await page.waitForTimeout(SLIDE_MS + 1500);
    expect((await carouselState(page)).activeSlides).toEqual(["0"]);
    await context.close();
  });

  test("manual dot clicks still work under reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await page.locator('.hero-dot[data-dot="1"]').click();
    expect((await carouselState(page)).activeSlides).toEqual(["1"]);
    await context.close();
  });
});

test.describe("Hero carousel — ClientRouter lifecycle", () => {
  // >=1350px so .main-nav (rather than the collapsed burger menu) is
  // the visible nav — below that breakpoint .main-nav is display:none
  // and its links, though still selectable, aren't clickable.
  test.use({ viewport: { width: 1440, height: 900 } });

  test("no duplicate rotation timers survive repeated client-side navigations", async ({ page }) => {
    // Filters specifically for the carousel's own 5500ms interval —
    // GSAP's ScrollTrigger keeps its own unrelated 250ms sync interval
    // running site-wide, which a naive "count every setInterval" check
    // would misreport as a leak.
    await page.addInitScript(() => {
      const w = window as unknown as { __slideIntervals: number };
      w.__slideIntervals = 0;
      const origSet = window.setInterval.bind(window);
      const origClear = window.clearInterval.bind(window);
      const known = new Set<number>();
      (window as unknown as { setInterval: typeof setInterval }).setInterval = ((fn: TimerHandler, ms?: number, ...rest: unknown[]) => {
        const id = origSet(fn, ms, ...rest) as unknown as number;
        if (ms === 5500) {
          known.add(id);
          w.__slideIntervals++;
        }
        return id;
      }) as typeof setInterval;
      (window as unknown as { clearInterval: typeof clearInterval }).clearInterval = ((id?: number) => {
        if (id !== undefined && known.has(id)) {
          known.delete(id);
          w.__slideIntervals--;
        }
        origClear(id);
      }) as typeof clearInterval;
    });

    await page.goto("/");
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => (window as unknown as { __slideIntervals: number }).__slideIntervals)).toBe(1);

    for (let i = 0; i < 3; i++) {
      await page.click('.main-nav a[data-nav="about"]');
      await page.waitForURL("**/about");
      await page.waitForTimeout(300);
      expect(await page.evaluate(() => (window as unknown as { __slideIntervals: number }).__slideIntervals)).toBe(0);

      await page.click('.main-nav a[data-nav="home"]');
      await page.waitForURL((url) => url.pathname === "/");
      await page.waitForTimeout(300);
      expect(await page.evaluate(() => (window as unknown as { __slideIntervals: number }).__slideIntervals)).toBe(1);
    }
  });

  test("carousel still functions correctly after navigating away and back", async ({ page }) => {
    await page.goto("/");
    await page.click('.main-nav a[data-nav="about"]');
    await page.waitForURL("**/about");
    await page.click('.main-nav a[data-nav="home"]');
    await page.waitForURL((url) => url.pathname === "/");
    await page.waitForTimeout(500);

    await page.locator('.hero-dot[data-dot="1"]').click();
    expect((await carouselState(page)).activeSlides).toEqual(["1"]);
  });
});

test.describe("Hero carousel — no console errors, no CLS, no overflow", () => {
  test("no console errors or warnings through a full rotation and dot interaction", async ({ page }) => {
    const errors = trackErrorsAndWarnings(page);
    await page.goto("/");
    await page.waitForTimeout(SLIDE_MS + 1000);
    await page.locator('.hero-dot[data-dot="0"]').click();
    await page.waitForTimeout(500);
    expect(errors.all()).toEqual([]);
  });

  test("carousel rotation causes no layout shift (CLS)", async ({ page }) => {
    await page.goto("/");
    // Let the splash/entrance animation (unrelated to the carousel)
    // finish first, then start observing fresh (no `buffered: true`) so
    // this measures only shift caused by what happens next — the
    // carousel's own transitions — not the page's initial entrance.
    await page.waitForTimeout(3000);
    await page.evaluate(() => {
      const w = window as unknown as { __cls: number };
      w.__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
          if (!entry.hadRecentInput) w.__cls += entry.value;
        }
      }).observe({ type: "layout-shift" });
    });
    // Cover one full auto-advance plus a manual dot click.
    await page.waitForTimeout(SLIDE_MS + 500);
    await page.locator('.hero-dot[data-dot="2"]').click();
    await page.waitForTimeout(1000);
    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls);
    expect(cls).toBeLessThan(0.01);
  });

  test("hero-media panel's box size and page position never change across slide transitions", async ({ page }) => {
    // Advances the carousel via an in-page click (el.click()) rather
    // than Playwright's page.click() — the latter scrolls its target
    // into view first as part of its actionability checks, which would
    // cross the site's sticky-header collapse threshold and shift
    // .hero-media's position for a reason entirely unrelated to the
    // carousel (see header-scroll-stability.spec.ts). This test's
    // subject is the carousel's own layout stability, so it advances
    // slides without involving any scrolling at all.
    const box = () =>
      page.locator(".hero-media").evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { width: r.width, height: r.height, top: r.top };
      });
    const clickDot = (i: number) => page.locator(`.hero-dot[data-dot="${i}"]`).evaluate((el) => (el as HTMLElement).click());

    await page.goto("/");
    await page.waitForTimeout(1000);
    const before = await box();
    await clickDot(1);
    await page.waitForTimeout(1000);
    const during = await box();
    await page.waitForTimeout(SLIDE_MS);
    const after = await box();
    expect(during).toEqual(before);
    expect(after).toEqual(before);
  });

  for (const width of HERO_CAROUSEL_WIDTHS) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      await page.waitForTimeout(500);
      const overflow = await hasHorizontalOverflow(page);
      expect(overflow.overflow, `scrollWidth=${overflow.scrollWidth} clientWidth=${overflow.clientWidth}`).toBe(false);
    });
  }

  // Header scroll stability on "/" (with the carousel now present) is
  // already covered exhaustively by header-scroll-stability.spec.ts,
  // which navigates to "/" and drives the same wheelScrollTo/transition
  // -tracker helpers across HEADER_SCROLL_WIDTHS — not duplicated here.
});

test.describe("Hero carousel — optimized image delivery", () => {
  test("all three images' optimized AVIF/WebP/PNG variants return successful responses", async ({ page, baseURL }) => {
    const failed = trackFailedLocalRequests(page, baseURL!);
    await page.goto("/");
    // The two off-screen-priority slides are decode()'d immediately on
    // init (see hero-carousel.ts), so their fetches are already
    // in-flight well before this — no need to wait through a full
    // rotation just to prove the URLs are servable.
    await page.waitForTimeout(1500);

    for (const name of IMAGE_NAMES) {
      for (const width of [640, 960]) {
        for (const ext of ["avif", "webp"]) {
          const res = await page.request.get(`/images/optimized/${name}-${width}.${ext}`);
          expect(res.ok(), `${name}-${width}.${ext}`).toBe(true);
        }
      }
      const png = await page.request.get(`/images/optimized/${name}-640.png`);
      expect(png.ok(), `${name}-640.png`).toBe(true);
    }

    expect(failed).toEqual([]);
  });
});

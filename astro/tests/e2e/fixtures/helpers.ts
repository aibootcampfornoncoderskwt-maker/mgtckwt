import type { Page } from "@playwright/test";

/** Collects console errors + uncaught page errors from the moment this is called. */
export function trackErrors(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(String(err)));
  return {
    consoleErrors,
    pageErrors,
    all: () => [...consoleErrors, ...pageErrors],
  };
}

/**
 * Same as trackErrors but also captures console *warnings* — added
 * after a real bug (lucide's kebab-case-vs-PascalCase icon lookup) was
 * found to only ever log at "warning" level, invisible to trackErrors
 * alone. Used on the new automation pages so a similar class of
 * regression can't slip through silently again.
 */
export function trackErrorsAndWarnings(page: Page) {
  const consoleErrors: string[] = [];
  const consoleWarnings: string[] = [];
  const pageErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
    if (msg.type() === "warning") consoleWarnings.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(String(err)));
  return {
    consoleErrors,
    consoleWarnings,
    pageErrors,
    all: () => [...consoleErrors, ...consoleWarnings, ...pageErrors],
  };
}

/** Collects failed local (same-origin) requests — used to catch broken local images/assets. */
export function trackFailedLocalRequests(page: Page, baseURL: string) {
  const failed: string[] = [];
  page.on("response", (res) => {
    const url = res.url();
    if (url.startsWith(baseURL) && res.status() >= 400) failed.push(`${res.status()} ${url}`);
  });
  page.on("requestfailed", (req) => {
    const url = req.url();
    if (url.startsWith(baseURL)) failed.push(`FAILED ${url} (${req.failure()?.errorText})`);
  });
  return failed;
}

export async function hasHorizontalOverflow(page: Page): Promise<{ overflow: boolean; scrollWidth: number; clientWidth: number }> {
  return page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
}

/**
 * Installs a MutationObserver on #siteHeader that records every time the
 * `scrolled` class actually *changes membership* (not every attribute
 * mutation — Astro/other scripts can touch class= without affecting
 * this bit). Used to prove the hysteresis fix doesn't flicker: a
 * single continuous scroll past the threshold should record exactly
 * one transition, not several. Must be called after the header exists
 * in the DOM (i.e. after page.goto resolves).
 */
export async function installHeaderTransitionTracker(page: Page): Promise<void> {
  await page.evaluate(() => {
    const header = document.querySelector("#siteHeader");
    if (!header) return;
    const w = window as unknown as { __headerTransitions: boolean[] };
    w.__headerTransitions = [];
    let last = header.classList.contains("scrolled");
    const observer = new MutationObserver(() => {
      const now = header.classList.contains("scrolled");
      if (now !== last) {
        last = now;
        w.__headerTransitions.push(now);
      }
    });
    observer.observe(header, { attributes: true, attributeFilter: ["class"] });
  });
}

/** Reads the transitions recorded by installHeaderTransitionTracker so far. */
export async function getHeaderTransitions(page: Page): Promise<boolean[]> {
  return page.evaluate(() => (window as unknown as { __headerTransitions?: boolean[] }).__headerTransitions ?? []);
}

/**
 * Scrolls window.scrollY to targetY via small incremental wheel steps
 * with a short wait between each — approximates a real continuous
 * scroll gesture (rather than one instantaneous jump) so the header's
 * rAF-throttled handler and CSS height transition both run across
 * several real frames, the same conditions the shaking bug needs to
 * reproduce under.
 */
export async function wheelScrollTo(page: Page, targetY: number, stepPx = 15, stepDelayMs = 20): Promise<void> {
  const current = await page.evaluate(() => window.scrollY);
  const delta = targetY - current;
  const steps = Math.max(1, Math.round(Math.abs(delta) / stepPx));
  const stepDelta = delta / steps;
  for (let i = 0; i < steps; i++) {
    await page.mouse.wheel(0, stepDelta);
    await page.waitForTimeout(stepDelayMs);
  }
}

/**
 * Starts an in-page requestAnimationFrame loop that records #siteHeader
 * and .topbar rendered heights for durationMs, sampled every real paint
 * frame (not Node-side polling, which would race the browser's own
 * transition timing). Returns a getter for the collected samples once
 * the caller has waited at least durationMs. Used to prove the header's
 * height changes monotonically during a collapse/expand instead of
 * bouncing, which is what the shaking bug looks like at the geometry
 * level.
 */
export async function sampleHeaderHeights(page: Page, durationMs: number): Promise<void> {
  await page.evaluate((duration) => {
    const header = document.querySelector("#siteHeader");
    const topbar = document.querySelector(".topbar");
    const w = window as unknown as { __heightSamples: { header: number; topbar: number }[] };
    w.__heightSamples = [];
    const start = performance.now();
    function tick() {
      if (!header || !topbar) return;
      w.__heightSamples.push({
        header: header.getBoundingClientRect().height,
        topbar: topbar.getBoundingClientRect().height,
      });
      if (performance.now() - start < duration) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, durationMs);
}

export async function getHeightSamples(page: Page): Promise<{ header: number; topbar: number }[]> {
  return page.evaluate(() => (window as unknown as { __heightSamples?: { header: number; topbar: number }[] }).__heightSamples ?? []);
}

/** True if the sequence only ever moves in one direction (with a small epsilon for sub-pixel float noise), i.e. never reverses. */
export function isMonotonic(values: number[], direction: "increasing" | "decreasing", epsilon = 0.5): boolean {
  for (let i = 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    if (direction === "decreasing" && diff > epsilon) return false;
    if (direction === "increasing" && diff < -epsilon) return false;
  }
  return true;
}

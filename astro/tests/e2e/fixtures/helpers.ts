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

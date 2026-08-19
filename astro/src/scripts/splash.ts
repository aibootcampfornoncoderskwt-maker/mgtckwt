import { onPageLoad } from "./dom";

// Homepage-only, first-entry-per-tab-session splash. Whether it should
// show at all was already decided pre-paint by the tiny inline script
// in BaseLayout's <head> (adds `mgtc-splash-show` to <html> from
// sessionStorage, before body content is even parsed — see that
// script for the full contract, including the storage-failure and
// non-homepage-entry cases). This module only handles the *lifecycle*
// of an already-decided-to-show splash: inert-ing the rest of the
// page, listening for the CSS exit animation to finish, and a hard
// safety timeout — never the show/hide decision itself.
const SHOW_CLASS = "mgtc-splash-show";
const DONE_EVENT = "mgtc:splash:done";
// Comfortably under the 2.5s CSS-only fallback (see global.css) so the
// JS-driven path is always the one that actually fires in practice;
// the CSS fallback exists purely for the case where this script never
// runs at all.
const SAFETY_MS = 2400;

// The splash is rendered as a direct <body> child (via BaseLayout's
// "splash" named slot — see that layout for why it can't live inside
// #main), so every other top-level body child (skip-link, header,
// #main's entire content, footer, mobile menu, mobile bar, WhatsApp
// float) is a sibling of it — exactly the set that needs to become
// non-interactive/unfocusable while the splash is up.
function collectInertTargets(splash: HTMLElement): HTMLElement[] {
  if (!splash.parentElement) return [];
  return Array.from(splash.parentElement.children).filter((el): el is HTMLElement => el !== splash && el instanceof HTMLElement);
}

function initSplash(): void {
  const root = document.documentElement;
  const splash = document.getElementById("mgtc-splash");

  if (!root.classList.contains(SHOW_CLASS) || !splash) {
    // Repeat visit this tab, non-home entry, or the component simply
    // isn't on this page — nothing to do. Dispatched unconditionally
    // so any future listener has a consistent signal, though hero.ts's
    // own class check already makes this a no-op for it specifically.
    document.dispatchEvent(new CustomEvent(DONE_EVENT));
    return;
  }

  let finished = false;
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const targets = collectInertTargets(splash);

  for (const el of targets) el.setAttribute("inert", "");
  splash.setAttribute("aria-hidden", "false");

  function finish(): void {
    if (finished) return;
    finished = true;
    if (timeoutId) clearTimeout(timeoutId);
    splash?.removeEventListener("animationend", onAnimationEnd);
    for (const el of targets) el.removeAttribute("inert");
    root.classList.remove(SHOW_CLASS);
    if (splash) {
      splash.setAttribute("aria-hidden", "true");
      if (splash.isConnected) splash.remove();
    }
    document.dispatchEvent(new CustomEvent(DONE_EVENT));
  }

  function onAnimationEnd(e: AnimationEvent): void {
    if (e.animationName === "mgtc-splash-exit" || e.animationName === "mgtc-splash-exit-reduced") finish();
  }

  splash.addEventListener("animationend", onAnimationEnd);
  timeoutId = setTimeout(finish, SAFETY_MS);
}

onPageLoad(initSplash);

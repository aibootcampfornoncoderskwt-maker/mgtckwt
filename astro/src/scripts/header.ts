import { $, $$, onPageLoad } from "./dom";

// Desktop sticky-shadow + mega-menu (hover on fine pointers, click/tap
// everywhere, Escape and outside-click to dismiss). Ported 1:1 from the
// original setupMega()/openMega()/closeMega() behavior.
let megaCurrent: string | null = null;
let megaTimer: ReturnType<typeof setTimeout> | undefined;
let activeScrollHandler: (() => void) | null = null;

function panelFor(id: string): HTMLElement | null {
  const btn = $(`[data-menu="${id}"]`);
  return btn ? (btn.closest("li")?.querySelector<HTMLElement>(".mega-panel") ?? null) : null;
}

function openMega(id: string): void {
  if (megaCurrent === id) return;
  closeMega();
  megaCurrent = id;
  const btn = $(`[data-menu="${id}"]`);
  btn?.setAttribute("aria-expanded", "true");
  btn?.closest("li")?.classList.add("open");
  panelFor(id)?.classList.add("open");
}

export function closeMega(): void {
  if (!megaCurrent) return;
  const btn = $(`[data-menu="${megaCurrent}"]`);
  if (btn) {
    btn.setAttribute("aria-expanded", "false");
    btn.closest("li")?.classList.remove("open");
  }
  panelFor(megaCurrent)?.classList.remove("open");
  megaCurrent = null;
}

// Sticky-header collapse uses hysteresis, not a single threshold: the
// topbar (38px) + header-inner (86px -> 66px) collapse is a ~58px total
// height change on an element that is `position: sticky` and still
// occupies its box in normal document flow. Animating that height while
// scrolled just past a single 8px threshold lets the browser's scroll
// anchoring (which compensates scrollY to prevent the visible content
// jump caused by the shrinking box above the viewport) retrace scrollY
// back down across that same 8px line mid-transition — toggling the
// `scrolled` class straight back off, which re-expands the header,
// which shifts scrollY again, repeating for a few frames as a visible
// shake. Two thresholds with a gap wider than the ~58px collapse delta
// (ENTER well above it, EXIT at the original low value) mean the
// anchoring-induced dip during collapse can't reach back down into the
// exit zone. `overflow-anchor: none` on the header (see global.css)
// additionally stops the browser from adjusting scroll position for the
// header's own layout shift in the first place, addressing the root
// geometry issue directly rather than only reacting to it.
const ENTER_SCROLLED_AT = 72; // px — above the ~58px max collapse delta, so mid-transition
// scroll-anchoring compensation can't retrace below this on its own.
const EXIT_SCROLLED_AT = 8; // px — original threshold; only used for the return (collapsed -> expanded) trip.

function initHeader(): void {
  megaCurrent = null;
  const header = $("#siteHeader");
  if (!header) return;

  const canHover = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  $$("[data-menu]").forEach((btn) => {
    const id = btn.getAttribute("data-menu") ?? "";
    const li = btn.closest("li");
    if (canHover && li) {
      li.addEventListener("mouseenter", () => {
        clearTimeout(megaTimer);
        openMega(id);
      });
      li.addEventListener("mouseleave", () => {
        megaTimer = setTimeout(closeMega, 170);
      });
    }
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      megaCurrent === id ? closeMega() : openMega(id);
    });
  });

  // window (unlike the swapped body/header) persists across navigations,
  // so the previous page's listener must be removed before attaching a
  // new one — otherwise handlers referencing detached headers would pile
  // up on every client-side navigation. isScrolled/ticking live inside
  // this call's closure (not module scope) so a fresh, correctly-reset
  // state is created per page and nothing from a previous page's
  // handler can leak into this one.
  if (activeScrollHandler) window.removeEventListener("scroll", activeScrollHandler);

  let isScrolled = false;
  let ticking = false;

  const syncState = () => {
    const y = window.scrollY;
    const next = isScrolled ? y > EXIT_SCROLLED_AT : y > ENTER_SCROLLED_AT;
    if (next !== isScrolled) {
      isScrolled = next;
      header.classList.toggle("scrolled", isScrolled);
    }
  };

  activeScrollHandler = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      syncState();
    });
  };

  syncState(); // correct state on direct load/refresh, before any scroll event fires
  window.addEventListener("scroll", activeScrollHandler, { passive: true });
}

onPageLoad(initHeader);

// document itself is never replaced across client-side navigations (only
// document.body is), so this is registered exactly once for the whole
// session — it always resolves against whatever header markup is live
// on the current page at the time it fires. The Escape-key handler for
// closeMega() lives in keyboard.ts alongside closeMobile().
document.addEventListener("click", (e) => {
  if (!(e.target as Element)?.closest?.(".has-menu")) closeMega();
});

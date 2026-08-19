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
  // up on every client-side navigation.
  if (activeScrollHandler) window.removeEventListener("scroll", activeScrollHandler);
  activeScrollHandler = () => header.classList.toggle("scrolled", window.scrollY > 8);
  activeScrollHandler();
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

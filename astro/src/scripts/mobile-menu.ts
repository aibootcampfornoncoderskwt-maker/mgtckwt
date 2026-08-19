import { $, $$, onPageLoad } from "./dom";

// The mobile overlay menu and its accordion sections. mMenu/burger are
// fresh DOM nodes on every navigation (never transition:persist'ed), so
// re-wiring listeners on every astro:page-load is safe — nothing here
// accumulates, and body.style.overflow can never leak across a real
// navigation because Astro replaces document.body wholesale on swap.
export function closeMobile(): void {
  const mMenu = $("#mobileMenu");
  if (!mMenu) return;
  mMenu.classList.remove("open");
  mMenu.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  $("#burger")?.setAttribute("aria-expanded", "false");
}

function openMobile(): void {
  const mMenu = $("#mobileMenu");
  if (!mMenu) return;
  mMenu.classList.add("open");
  mMenu.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  $("#burger")?.setAttribute("aria-expanded", "true");
}

function initMobileMenu(): void {
  const mMenu = $("#mobileMenu");
  const burger = $("#burger");
  if (!mMenu || !burger) return;

  // Always start closed on a fresh page, matching the pre-Astro router
  // (which force-closed the menu at the top of every render()).
  closeMobile();

  burger.addEventListener("click", () => {
    mMenu.classList.contains("open") ? closeMobile() : openMobile();
  });
  $("#mClose")?.addEventListener("click", closeMobile);
  mMenu.addEventListener("click", (e) => {
    if ((e.target as Element).closest("a")) closeMobile();
  });
  $$(".m-acc-btn", mMenu).forEach((btn) => {
    btn.addEventListener("click", () => {
      const acc = btn.closest(".m-acc");
      const open = acc?.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
}

onPageLoad(initMobileMenu);

import { $, onPageLoad, REDUCED } from "./dom";

// Spare Parts page deep link: /spare-parts?s=batteries scrolls to and
// flashes the matching #sp-batteries block.
function initAnchorScroll(): void {
  const params = new URLSearchParams(window.location.search);
  const sp = params.get("s");
  if (!sp) return;
  const target = $("#sp-" + sp);
  if (!target) return;
  setTimeout(() => {
    target.scrollIntoView({ behavior: REDUCED() ? "auto" : "smooth", block: "center" });
    target.classList.add("flash");
  }, 150);
}

onPageLoad(initAnchorScroll);

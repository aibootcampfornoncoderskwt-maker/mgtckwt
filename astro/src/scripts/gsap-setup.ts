import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Kill every ScrollTrigger tied to the outgoing page before Astro swaps
// in the new document — mirrors the original SPA's killMotion(), which
// ran at the top of every hash-router render() for the same reason.
document.addEventListener("astro:before-swap", () => {
  ScrollTrigger.getAll().forEach((t) => t.kill());
});

// The original called ScrollTrigger.refresh() at the end of every
// route render(). Trigger start/end offsets computed before images have
// finished loading (and pushed later content down the page) go stale —
// refreshing once everything has actually loaded recalculates them
// against final layout.
document.addEventListener("astro:page-load", () => {
  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  if (document.readyState === "complete") ScrollTrigger.refresh();
});

export { gsap, ScrollTrigger };

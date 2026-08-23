import { $, $$, onPageLoad, REDUCED } from "./dom";

// Homepage hero image carousel: material handling -> warehouse
// automation -> after-sales service -> loops. Rotation is a plain
// setInterval flipping .is-active/aria-hidden/aria-current classes;
// every visual effect (crossfade, slow zoom) lives in CSS
// (.hero-slide-img in global.css) so this file only ever touches
// classes/attributes, never inline styles or layout-affecting
// properties — nothing here can shift the page the way the header
// scroll-shake bug once did.
const SLIDE_MS = 5500;

// Holds the previous call's teardown so a stray re-init (or the
// astro:before-swap below) always leaves at most one interval/observer
// alive — mirrors the activeScrollHandler pattern in header.ts.
let activeCleanup: (() => void) | null = null;

function initHeroCarousel(): void {
  activeCleanup?.();
  activeCleanup = null;

  const root = $<HTMLElement>("[data-hero-carousel]");
  if (!root) return;
  const slides = $$<HTMLElement>(".hero-slide", root);
  const dots = $$<HTMLButtonElement>(".hero-dot", root);
  if (slides.length === 0 || slides.length !== dots.length) return;

  // Kick off decode for the two off-screen-priority slides right away —
  // by the time the first 5.5s hold elapses (the earliest they could
  // possibly be needed), both are long since decoded regardless of how
  // the browser scheduled their (already in-viewport) `loading="lazy"` fetch.
  slides.slice(1).forEach((slide) => {
    const img = slide.querySelector("img");
    img?.decode?.().catch(() => {});
  });

  let current = 0;
  let timer: ReturnType<typeof setInterval> | undefined;
  let tabHidden = document.hidden;
  let outOfView = false;

  function show(index: number): void {
    if (index === current) return;
    slides[current].classList.remove("is-active");
    slides[current].setAttribute("aria-hidden", "true");
    dots[current].classList.remove("is-active");
    dots[current].removeAttribute("aria-current");

    current = index;

    slides[current].classList.add("is-active");
    slides[current].removeAttribute("aria-hidden");
    dots[current].classList.add("is-active");
    dots[current].setAttribute("aria-current", "true");
  }

  function stop(): void {
    if (timer === undefined) return;
    clearInterval(timer);
    timer = undefined;
  }

  // Always restarts from a fresh full-length interval rather than
  // resuming a partially-elapsed one — so coming back from a hidden tab
  // or scrolling the hero back into view can never fast-forward through
  // several missed slides at once.
  function start(): void {
    stop();
    if (REDUCED() || tabHidden || outOfView) return;
    timer = setInterval(() => show((current + 1) % slides.length), SLIDE_MS);
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => {
      show(i);
      start();
    });
  });

  const onVisibility = () => {
    tabHidden = document.hidden;
    start();
  };
  document.addEventListener("visibilitychange", onVisibility);

  // Observes .hero-media (the static outer panel), not `root`
  // (.hero-media-clip) — hero.ts applies GSAP scale/translate transforms
  // to .hero-media-clip (entrance zoom + mousemove parallax), and a
  // transformed target's bounding rect moves under the observer,
  // triggering spurious extra callbacks mid-animation. .hero-media is
  // never transformed, so its intersection only changes on a real scroll.
  let io: IntersectionObserver | null = null;
  const viewportRoot = root.closest<HTMLElement>(".hero-media") ?? root;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(
      (entries) => {
        outOfView = !entries[0]?.isIntersecting;
        start();
      },
      { threshold: 0 },
    );
    io.observe(viewportRoot);
  }

  start();

  activeCleanup = () => {
    stop();
    document.removeEventListener("visibilitychange", onVisibility);
    io?.disconnect();
  };
}

onPageLoad(initHeroCarousel);

// document (unlike the swapped #main content) persists across
// client-side navigations, so this listener is only ever registered
// once for the whole session — see gsap-setup.ts for the identical
// before-swap/page-load teardown-then-setup pairing.
document.addEventListener("astro:before-swap", () => activeCleanup?.());

import { gsap } from "./gsap-setup";
import { $, $$, onPageLoad, REDUCED } from "./dom";

// Home-page hero entrance timeline + parallax. Guarded on `.hero` so it
// silently no-ops on every other page.
function initHero(): void {
  const heroSection = $(".hero");
  if (!heroSection || REDUCED()) return;

  const lines = $$(".hero-title .line");
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.fromTo('[data-hero="eb"]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5 }, 0.15)
    .fromTo(
      lines,
      { opacity: 0, y: 26, clipPath: "inset(0 0 100% 0)" },
      { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)", duration: 0.85, stagger: 0.12 },
      0.25,
    )
    .add(() => gsap.set(lines, { clearProps: "clipPath,transform,opacity" }))
    .fromTo('[data-hero="sub"]', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, 0.95)
    .fromTo('[data-hero="ctas"]', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, 1.1)
    .fromTo(
      '[data-hero="clip"]',
      { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power3.inOut" },
      0.5,
    )
    .fromTo(".hero-media img", { scale: 1.06 }, { scale: 1, duration: 1.6, ease: "power2.out" }, 0.6)
    .fromTo('[data-hero="trust"]', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6 }, 1.3);

  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    const media = $(".hero-media");
    media?.addEventListener("mousemove", (e) => {
      const evt = e as MouseEvent;
      const r = media.getBoundingClientRect();
      const dx = ((evt.clientX - r.left) / r.width - 0.5) * 6;
      const dy = ((evt.clientY - r.top) / r.height - 0.5) * 4;
      gsap.to(".hero-media img", { x: dx, y: dy, duration: 0.6, ease: "power2.out" });
    });
  }
}

onPageLoad(initHero);

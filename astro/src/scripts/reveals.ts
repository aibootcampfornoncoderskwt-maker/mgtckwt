import { gsap } from "./gsap-setup";
import { $$, onPageLoad, REDUCED } from "./dom";

// [data-reveal] / [data-clip] scroll-in animations, used across the
// home page and every product/service detail page.
function initReveals(): void {
  if (REDUCED()) return;
  $$("[data-reveal]").forEach((el) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } },
    );
  });
  $$("[data-clip]").forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: "inset(0 100% 0 0)" },
      {
        clipPath: "inset(0 0% 0 0)",
        duration: 1,
        ease: "power3.inOut",
        scrollTrigger: { trigger: el, start: "top 86%", once: true },
        onComplete: () => gsap.set(el, { clearProps: "clipPath" }),
      },
    );
  });
}

onPageLoad(initReveals);

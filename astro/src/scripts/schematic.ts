import { gsap, ScrollTrigger } from "./gsap-setup";
import { $, $$, onPageLoad, REDUCED } from "./dom";

function initSchematic(): void {
  const path = $("#convPath");
  const items = $$(".whs-item");
  if (!path && items.length === 0) return;

  if (path && !REDUCED()) {
    gsap.fromTo(
      path,
      { strokeDashoffset: 240 },
      { strokeDashoffset: 0, duration: 1.4, ease: "none", scrollTrigger: { trigger: ".whs-grid", start: "top 70%", once: true } },
    );
  }

  items.forEach((item) => {
    const node = $("#node-" + item.getAttribute("data-node"));
    if (!node) return;
    ScrollTrigger.create({
      trigger: item,
      start: "top 62%",
      onEnter: () => node.classList.add("lit"),
      onLeaveBack: () => node.classList.remove("lit"),
    });
  });
}

onPageLoad(initSchematic);

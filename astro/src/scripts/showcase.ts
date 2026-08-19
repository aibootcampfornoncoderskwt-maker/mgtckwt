import { gsap } from "./gsap-setup";
import { $, $$, onPageLoad, REDUCED } from "./dom";
import { renderIcons } from "./lucide-icons";
import { SHOWCASE } from "../data/showcase";
import { PRODUCTS } from "../data/products";
import { toOptimizedBase } from "../data/images";

// #eqImg is a single plain <img> (not a <picture>) since the tab-switch
// crossfade only ever needs one source — WebP is universally supported
// by every realistic 2026 browser, so this skips AVIF/PNG-fallback
// negotiation for this one dynamic swap.
const showcaseImgSrc = (imgPath: string) => `${toOptimizedBase(imgPath)}-960.webp`;

function infoHTML(i: number): string {
  const s = SHOWCASE[i];
  const p = PRODUCTS.find((x) => x.slug === s.slug);
  if (!p) return "";
  return (
    `<p class="mono show-cat">${p.cat}</p><h3 class="show-title h3">${p.title}</h3><p class="show-desc">${p.short}</p>` +
    `<div class="chip-row">${s.uses.map((u) => `<span class="chip">${u}</span>`).join("")}</div>` +
    `<div class="show-ctas"><a class="btn btn-primary" href="/contact?type=equipment">Request Product Information</a>` +
    `<a class="link-arrow" href="/products/${p.slug}">View Equipment <i data-lucide="arrow-up-right" class="lic"></i></a></div>`
  );
}

function initShowcase(): void {
  const img = $<HTMLImageElement>("#eqImg");
  const info = $("#eqInfo");
  const count = $("#eqCount");
  const bar = $<HTMLElement>("#eqBar");
  const tabs = $$(".eq-tab[data-eq]");
  if (!img || !info || !count || !bar || tabs.length === 0) return;

  let idx = 0;
  let busy = false;

  function paint(i: number): void {
    if (!info || !img || !count || !bar) return;
    info.innerHTML = infoHTML(i);
    renderIcons();
    const p = PRODUCTS.find((x) => x.slug === SHOWCASE[i].slug);
    if (p) img.src = showcaseImgSrc(p.img);
    img.alt = SHOWCASE[i].tab;
    count.textContent = "0" + (i + 1) + " / 0" + SHOWCASE.length;
    bar.style.width = ((i + 1) / SHOWCASE.length) * 100 + "%";
  }

  paint(0);
  SHOWCASE.forEach((s) => {
    const p = PRODUCTS.find((x) => x.slug === s.slug);
    if (p) {
      const im = new Image();
      im.src = showcaseImgSrc(p.img);
    }
  });

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const n = parseInt(btn.getAttribute("data-eq") ?? "0", 10);
      if (n === idx || busy) return;
      busy = true;
      tabs.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      idx = n;

      if (REDUCED()) {
        paint(n);
        busy = false;
        return;
      }
      gsap
        .timeline({ onComplete: () => (busy = false) })
        .to(img, { opacity: 0, x: -25, scale: 0.97, duration: 0.32, ease: "power2.in" })
        .to(info, { opacity: 0, x: -16, duration: 0.22, ease: "power2.in" }, 0)
        .add(() => paint(n))
        .fromTo(img, { opacity: 0, x: 25, scale: 1.03 }, { opacity: 1, x: 0, scale: 1, duration: 0.6, ease: "power3.out" })
        .fromTo(info, { opacity: 0, x: 16 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, "-=.42");
    });
  });
}

onPageLoad(initShowcase);

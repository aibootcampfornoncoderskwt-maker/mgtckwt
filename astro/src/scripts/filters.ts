import { gsap } from "./gsap-setup";
import { $, $$, onPageLoad, REDUCED } from "./dom";
import { renderIcons } from "./lucide-icons";
import { productCardHTML } from "./product-card-html";
import { PRODUCTS } from "../data/products";

function initFilters(): void {
  const bar = $("#filterBar");
  const grid = $("#pGrid");
  const countEl = $("#filterCount");
  if (!bar || !grid || !countEl) return;

  function paint(f: string): void {
    if (!grid || !countEl) return;
    const items = f === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.tags.indexOf(f) > -1);
    countEl.textContent = `Showing ${items.length} of ${PRODUCTS.length} equipment types`;
    grid.innerHTML = items.length
      ? items.map(productCardHTML).join("")
      : '<p style="color:var(--c-steel)">No equipment in this category yet — <a class="link-arrow" href="/contact">send us your requirement</a>.</p>';
    renderIcons();
    if (!REDUCED()) {
      gsap.fromTo("#pGrid .p-card", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.07, ease: "power3.out" });
    }
  }

  const activeBtn = bar.querySelector<HTMLElement>(".active");
  paint(activeBtn?.getAttribute("data-filter") ?? "all");

  bar.addEventListener("click", (e) => {
    const btn = (e.target as Element).closest<HTMLElement>("[data-filter]");
    if (!btn) return;
    $$("[data-filter]", bar).forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    paint(btn.getAttribute("data-filter") ?? "all");
  });
}

onPageLoad(initFilters);

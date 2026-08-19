import { $$, onPageLoad } from "./dom";

function initServiceSpot(): void {
  const imgs = $$("#svcMedia img");
  const items = $$(".svc-item");
  if (items.length === 0 || imgs.length === 0) return;

  items.forEach((btn) => {
    const act = () => {
      items.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const n = parseInt(btn.getAttribute("data-svc") ?? "0", 10);
      imgs.forEach((im, i) => im.classList.toggle("on", i === n));
    };
    btn.addEventListener("click", act);
    btn.addEventListener("mouseenter", act);
  });
}

onPageLoad(initServiceSpot);

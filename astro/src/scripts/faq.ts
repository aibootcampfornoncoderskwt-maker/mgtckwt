import { $, $$, onPageLoad } from "./dom";

function initFAQ(): void {
  $$(".faq-item").forEach((item) => {
    const btn = $(".faq-q", item);
    const panel = $<HTMLElement>(".faq-a", item);
    if (!btn || !panel) return;
    btn.addEventListener("click", () => {
      const open = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      panel.style.maxHeight = open ? panel.scrollHeight + "px" : "0px";
    });
  });
}

onPageLoad(initFAQ);

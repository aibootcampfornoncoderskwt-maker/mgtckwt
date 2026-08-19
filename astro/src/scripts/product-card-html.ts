import type { Product } from "../data/products";

// Client-side re-render needs an HTML-string template (the filter script
// mutates #pGrid.innerHTML directly, exactly like the original
// productCard()). Keep this markup identical to
// src/components/ProductCard.astro — the two must stay in sync since the
// initial server-rendered grid and the post-filter re-render share the
// same visual result.
export function productCardHTML(p: Product): string {
  return (
    `<article class="p-card"><a class="p-card-media" href="/products/${p.slug}" aria-label="${p.title}">` +
    `<img loading="lazy" src="${p.img}" alt="${p.title}"><span class="p-card-cat mono">${p.cat}</span></a>` +
    `<div class="p-card-body"><h3><a href="/products/${p.slug}">${p.title}</a></h3><p>${p.short}</p>` +
    `<div class="p-card-actions"><a class="link-arrow" href="/products/${p.slug}">View Details <i data-lucide="arrow-up-right" class="lic"></i></a>` +
    `<a class="link-quiet" href="/contact?type=equipment">Request Quote</a></div></div></article>`
  );
}

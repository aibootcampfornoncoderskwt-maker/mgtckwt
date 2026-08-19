import type { Product } from "../data/products";
import { toOptimizedBase } from "../data/images";

const SIZES = "(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw";

// Client-side re-render needs an HTML-string template (the filter script
// mutates #pGrid.innerHTML directly, exactly like the original
// productCard()). Keep this markup identical to
// src/components/ProductCard.astro / OptimizedImage.astro — the two
// must stay in sync since the initial server-rendered grid and the
// post-filter re-render share the same visual result.
export function productCardHTML(p: Product): string {
  const base = toOptimizedBase(p.img);
  const picture =
    `<picture>` +
    `<source type="image/avif" srcset="${base}-640.avif 640w, ${base}-960.avif 960w" sizes="${SIZES}">` +
    `<source type="image/webp" srcset="${base}-640.webp 640w, ${base}-960.webp 960w" sizes="${SIZES}">` +
    `<img src="${base}-640.png" alt="${p.title}" width="960" height="960" loading="lazy" decoding="async">` +
    `</picture>`;
  return (
    `<article class="p-card"><a class="p-card-media" href="/products/${p.slug}" aria-label="${p.title}">` +
    `${picture}<span class="p-card-cat mono">${p.cat}</span></a>` +
    `<div class="p-card-body"><h3><a href="/products/${p.slug}">${p.title}</a></h3><p>${p.short}</p>` +
    `<div class="p-card-actions"><a class="link-arrow" href="/products/${p.slug}">View Details <i data-lucide="arrow-up-right" class="lic"></i></a>` +
    `<a class="link-quiet" href="/contact?type=equipment">Request Quote</a></div></div></article>`
  );
}

#!/usr/bin/env node
// Lightweight, dependency-free SEO regression check over the built
// dist/ output (npm run build must run first). Fails the process
// (non-zero exit) on any of the checks in the CLAUDE.md SEO unit's
// "permanent SEO audit command" section. Intentionally hand-rolled
// regex/string parsing rather than a DOM library — the HTML this
// project emits is fully server-rendered and structurally consistent,
// so this stays fast and dependency-free.
import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(SCRIPT_DIR, "..");
const DIST = path.join(ROOT, "dist");
const SITE_HOST = "www.mgtckw.com";

if (!existsSync(DIST)) {
  console.error("dist/ not found — run `npm run build` before `npm run seo:audit`.");
  process.exit(1);
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const allFiles = walk(DIST);
const htmlFiles = allFiles.filter((f) => f.endsWith(".html"));

/** dist/products/diesel-forklifts/index.html -> /products/diesel-forklifts */
function fileToUrl(file) {
  let rel = "/" + path.relative(DIST, file).split(path.sep).join("/");
  rel = rel.replace(/index\.html$/, "");
  rel = rel.replace(/\.html$/, "");
  if (rel.length > 1 && rel.endsWith("/")) rel = rel.slice(0, -1);
  return rel === "" ? "/" : rel;
}

const pages = htmlFiles.map((file) => ({ file, url: fileToUrl(file), html: readFileSync(file, "utf8") }));
const publicPages = pages.filter((p) => p.url !== "/404");

const errors = [];
const warnings = [];
const err = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

// ---- per-page checks ----
const titleOwners = new Map();
const descOwners = new Map();
const canonicalOwners = new Map();
const urlToPage = new Map(pages.map((p) => [p.url, p]));

for (const p of pages) {
  const is404 = p.url === "/404";
  const label = p.url;

  const titleMatch = p.html.match(/<title>([\s\S]*?)<\/title>/);
  if (!titleMatch) err(`${label}: missing <title>`);
  else {
    const title = titleMatch[1].trim();
    if (!title) err(`${label}: empty <title>`);
    else if (titleOwners.has(title)) err(`${label}: duplicate title with ${titleOwners.get(title)} ("${title}")`);
    else titleOwners.set(title, label);
  }

  const descMatch = p.html.match(/<meta name="description" content="([^"]*)"/);
  if (!descMatch) err(`${label}: missing meta description`);
  else {
    const desc = descMatch[1].trim();
    if (!desc) err(`${label}: empty meta description`);
    else if (!is404 && descOwners.has(desc)) err(`${label}: duplicate description with ${descOwners.get(desc)}`);
    else if (!is404) descOwners.set(desc, label);
  }

  const canonMatch = p.html.match(/<link rel="canonical" href="([^"]*)"/);
  if (!canonMatch) err(`${label}: missing canonical`);
  else {
    const canon = canonMatch[1];
    if (!canon.startsWith("https://")) err(`${label}: canonical is not https: ${canon}`);
    let host = null;
    try {
      host = new URL(canon).host;
    } catch {
      // leave host null; reported below
    }
    if (host !== SITE_HOST) err(`${label}: canonical host mismatch (${host ?? "unparsable"}): ${canon}`);
    if (/localhost|127\.0\.0\.1|\.vercel\.app|qwenlm\.ai|#\/|astro\.build/i.test(canon)) {
      err(`${label}: canonical contains a dev/preview/hash/runtime artifact: ${canon}`);
    }
    if (!is404) {
      if (canonicalOwners.has(canon)) err(`${label}: duplicate canonical target with ${canonicalOwners.get(canon)} (${canon})`);
      else canonicalOwners.set(canon, label);
    }
  }

  const h1Count = (p.html.match(/<h1[\s>]/g) ?? []).length;
  if (h1Count === 0) err(`${label}: missing H1`);
  if (h1Count > 1) err(`${label}: ${h1Count} H1 elements (expected exactly 1)`);

  for (const prop of ["og:title", "og:description", "og:type", "og:url", "og:image", "og:site_name", "og:locale"]) {
    if (!p.html.includes(`property="${prop}"`)) err(`${label}: missing ${prop}`);
  }
  const ogUrlMatch = p.html.match(/property="og:url" content="([^"]*)"/);
  if (ogUrlMatch && canonMatch && ogUrlMatch[1] !== canonMatch[1]) {
    err(`${label}: og:url (${ogUrlMatch[1]}) does not match canonical (${canonMatch[1]})`);
  }

  for (const name of ["twitter:card", "twitter:title", "twitter:description", "twitter:image"]) {
    if (!p.html.includes(`name="${name}"`)) err(`${label}: missing ${name}`);
  }

  const ldMatches = [...p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  for (const m of ldMatches) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      err(`${label}: invalid JSON-LD (${e.message})`);
    }
  }

  const robotsMatch = p.html.match(/<meta name="robots" content="([^"]*)"/);
  const robots = robotsMatch?.[1] ?? null;
  if (is404) {
    if (!robots || !/noindex/.test(robots)) err(`${label}: 404 page must be noindex`);
  } else if (robots && /noindex/.test(robots)) {
    err(`${label}: unexpected noindex on public page`);
  }

  const imgTags = [...p.html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  for (const img of imgTags) {
    if (!/\balt="/.test(img)) err(`${label}: <img> missing alt attribute: ${img.slice(0, 100)}`);
  }

  // Local image src/srcset existence.
  const srcMatches = [...p.html.matchAll(/\bsrc="(\/[^"]+)"/g), ...p.html.matchAll(/\bhref="(\/[^"]+\.(?:png|jpg|jpeg|svg|ico|webp|avif))"/g)];
  for (const m of srcMatches) {
    const src = m[1].split("?")[0].split("#")[0];
    if (!existsSync(path.join(DIST, src))) err(`${label}: referenced local asset does not exist: ${src}`);
  }
  const srcsetMatches = [...p.html.matchAll(/\bsrcset="([^"]+)"/g)];
  for (const m of srcsetMatches) {
    for (const part of m[1].split(",")) {
      const src = part.trim().split(/\s+/)[0];
      if (src?.startsWith("/") && !existsSync(path.join(DIST, src))) err(`${label}: referenced srcset asset does not exist: ${src}`);
    }
  }
}

// ---- internal link / orphan check ----
const linkTargets = new Set(); // every local href seen sitewide
const inboundLinks = new Map(); // url -> Set of pages linking to it

for (const p of pages) {
  const hrefs = [...p.html.matchAll(/\bhref="(\/[^"#?]*)[^"]*"/g)].map((m) => m[1]);
  for (let href of hrefs) {
    if (href.length > 1 && href.endsWith("/")) href = href.slice(0, -1);
    if (href === "") href = "/";
    linkTargets.add(href);
    if (!inboundLinks.has(href)) inboundLinks.set(href, new Set());
    inboundLinks.get(href).add(p.url);
  }
}

for (const href of linkTargets) {
  // Skip static files (images/icons/etc.) and only check page-like routes.
  if (/\.[a-z0-9]+$/i.test(href)) continue;
  if (!urlToPage.has(href)) err(`broken internal link: "${href}" is linked but no such page exists in dist/`);
}

for (const p of publicPages) {
  if (p.url === "/") continue;
  const inbound = inboundLinks.get(p.url);
  if (!inbound || inbound.size === 0) err(`orphan route: ${p.url} has no inbound internal <a href> from any other page`);
}

// ---- sitemap checks ----
const sitemapPath = path.join(DIST, "sitemap-0.xml");
if (!existsSync(sitemapPath)) {
  err("sitemap-0.xml not found in dist/");
} else {
  const sitemapXml = readFileSync(sitemapPath, "utf8");
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const sitemapPaths = new Set(
    locs.map((loc) => {
      const u = new URL(loc);
      return u.pathname.length > 1 && u.pathname.endsWith("/") ? u.pathname.slice(0, -1) : u.pathname || "/";
    }),
  );

  for (const loc of locs) {
    if (!loc.startsWith(`https://${SITE_HOST}`)) err(`sitemap: URL does not use canonical https host: ${loc}`);
    if (/[?#]/.test(loc)) err(`sitemap: URL contains a query string or hash fragment: ${loc}`);
  }
  if (sitemapPaths.has("/404")) err("sitemap: 404 route must be excluded");

  for (const p of publicPages) {
    if (!sitemapPaths.has(p.url)) err(`sitemap: public page missing from sitemap: ${p.url}`);
  }
  for (const sp of sitemapPaths) {
    if (!urlToPage.has(sp)) warn(`sitemap: references a URL with no matching built page: ${sp}`);
  }
  if (/<lastmod>/.test(sitemapXml)) warn("sitemap: contains <lastmod> — confirm these are real, not generated build timestamps");
}

// ---- robots.txt ----
const robotsTxtPath = path.join(DIST, "robots.txt");
if (!existsSync(robotsTxtPath)) {
  err("robots.txt not found in dist/");
} else {
  const robotsTxt = readFileSync(robotsTxtPath, "utf8");
  if (!/Allow:\s*\//.test(robotsTxt)) err("robots.txt does not Allow crawling of /");
  if (!/Sitemap:\s*https:\/\//.test(robotsTxt)) err("robots.txt does not reference an absolute https sitemap URL");
}

// ---- report ----
console.log(`SEO audit: ${pages.length} pages checked (${publicPages.length} public + 404).`);
if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`);
  for (const w of warnings) console.log(`  ! ${w}`);
}
if (errors.length) {
  console.log(`\n${errors.length} error(s):`);
  for (const e of errors) console.log(`  x ${e}`);
  console.log("\nSEO audit FAILED.");
  process.exit(1);
}
console.log("\nSEO audit passed.");

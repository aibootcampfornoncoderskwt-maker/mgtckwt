# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The production marketing website for **MGTC — Modern Global Technologies Company** (Kuwait), a material handling / forklift / warehouse equipment supplier. Site: `mgtckw.com`.

The entire site is **one static file**: [index.html](index.html), plus [mgtc-logo.png](mgtc-logo.png). There is no build step, no package manager, no framework, and no test suite — this repo has no `package.json`. This is unrelated to any other project context that may exist in parent directories (e.g. RECAFCO); nothing outside this folder applies here.

## Running / previewing

Just open [index.html](index.html) in a browser, or serve the folder statically (e.g. `npx serve .`). It fetches fonts, GSAP, and Lucide icons from CDNs at runtime, so a working internet connection is needed for full styling/animation to render.

## Architecture

Everything lives in [index.html](index.html) (~1580 lines): `<head>` with meta/SEO tags and inline `<style>` design tokens, static header/mobile-menu markup in `<body>`, an empty `<main id="main">` mount point, and a single closing `<script>` block containing a hand-rolled hash-router SPA (IIFE, `"use strict"`, no framework).

**Routing** — `route()` parses `location.hash` into segments + query params; `render()` (~line 1505) is the dispatcher: matches segments against routes (`products`, `products/:slug`, `services`, `services/:slug`, `spare-parts`, `solutions`, `equipment-rental`, `about`, `contact`, `logo-setup`), calls the matching `render*()` function to build an HTML string, injects it into `#main`, updates `document.title`/meta description/canonical, then re-runs icon/animation/form init on the new DOM. Bound to `hashchange` and called once on load.

**Content as data** — Page content is defined as JS arrays/objects near the top of the script: `PRODUCTS`, `SERVICES`, `SHOWCASE`, `FILTERS`, `INDUSTRIES`, `SOLUTION_ITEMS`, `FAQS`, and an `IMG` map of remote image URLs (hosted on `image.qwenlm.ai`). Each `render*()` function (`renderHome`, `renderProducts`, `renderProduct`, `renderServices`, `renderService`, `renderParts`, `renderSolutions`, `renderRental`, `renderAbout`, `renderContact`, `render404`) builds its markup by string-concatenating over these arrays — there is no templating engine, just template literals / `+` concatenation returning HTML strings. To add/edit a product or service, edit the relevant array entry; to change a page's layout, edit its `render*()` function.

**Logo loading** — The header `<img data-logo>` tries `mgtc-logo.png` first (via `onerror="logoFallback(this)"`), then walks `LOGO_CHAIN` (other filename/extension guesses), then falls back to an inline SVG monogram (`LOGO_MONO`). A hidden `#/logo-setup` route lets someone upload a replacement logo that's persisted to `localStorage` (key `mgtcLogo`) and applied via `applyStoredLogo()`, overriding the file-based chain everywhere `img[data-logo]` appears. When touching logo/branding code, preserve this fallback order — don't assume `mgtc-logo.png` is the only source.

**Other runtime pieces**: `initHero`/`initShowcase`/`initServiceSpot`/`initSchematic` (GSAP/ScrollTrigger-driven home page animations, home route only), `initFilters` (products listing filter chips), `initForms` (contact/enquiry form wiring — forms are client-side only, no backend submission endpoint exists in this file), `initFAQ` (accordion), `setupMega`/`openMega`/`closeMega` (desktop mega-menu), `openMobile`/`closeMobile` (mobile nav drawer). `CONTACT` and `WA_LINK` centralize phone/email/WhatsApp details used across the header, footer, and CTA bands.

## Conventions to preserve when editing

- No build tooling is being introduced — keep changes as plain HTML/CSS/JS edits directly in `index.html` unless the user explicitly asks to restructure the project.
- Design tokens (colors, fonts, spacing, radii) are CSS custom properties on `:root` near the top of `<style>` — reuse them (`var(--c-navy)`, `var(--sec)`, etc.) rather than hardcoding new values.
- New pages/sections should follow the existing pattern: add a data entry (if listing-driven) or a `render*()` function, wire it into the `render()` dispatcher's route matching, and add `TITLES`/`DESCS` entries for the tab title and meta description.

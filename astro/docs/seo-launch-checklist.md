# MGTC — Post-Deployment SEO Launch Checklist

Everything below requires the live production domain, DNS, hosting, or a
Google account with access to that property. None of it was performed as
part of the pre-launch SEO unit — it's the follow-up work once `mgtckw.com`
is actually deployed and pointed at production.

1. **Confirm the canonical `www` / apex redirect.** Decide whether
   `mgtckw.com` redirects to `www.mgtckw.com` (matching the canonical host
   already baked into `astro.config.mjs` / `src/data/site.ts`) or the
   reverse, and configure that redirect at the DNS/hosting layer — not in
   application code.
2. **Verify HTTPS** is enforced on every route, including the apex, with a
   valid certificate and no mixed-content warnings.
3. **Confirm `robots.txt`** is served at the production domain and still
   correctly allows crawling and references
   `https://www.mgtckw.com/sitemap-index.xml`.
4. **Confirm the sitemap** resolves at the production URL and returns the
   same route set validated by `npm run seo:audit`.
5. **Create or verify the Google Search Console property** for
   `www.mgtckw.com` (domain or URL-prefix property, per your DNS access).
6. **Complete DNS verification** for that Search Console property.
7. **Submit the sitemap** (`sitemap-index.xml`) inside Search Console.
8. **Inspect key URLs** in Search Console's URL Inspection tool: Home,
   Products, Services, Automation Technology, Spare Parts, Solutions,
   Equipment Rental, and Contact.
9. **Request indexing** for the highest-priority pages (Home, Products,
   Services, Automation Technology landing, Contact) once inspection
   confirms they're fetchable and indexable.
10. **Validate structured data** for Home, a product page, a service page,
    and an automation category page with Google's Rich Results Test,
    using the live production URLs.
11. **Check mobile rendering** on real devices/network conditions once
    live (this unit validated mobile viewport rendering locally via
    Playwright, but real-device/real-network confirmation is a
    post-deployment step).
12. **Monitor Page Indexing** in Search Console over the following weeks
    to confirm all 35 public routes get indexed and none are excluded
    unexpectedly.
13. **Monitor Core Web Vitals** (Search Console's report, plus CrUX/field
    data once enough real traffic accumulates) — this unit only measured
    lab conditions locally.
14. **Connect or update the legitimate Google Business Profile** for MGTC
    (Fahaheel, Kuwait), if one exists or once one is created — do this
    through Google's own verification flow, not by inventing profile data
    in code.
15. **Keep NAP consistent** going forward: any future change to phone,
    email, or location must be made once in `src/data/contact.ts` (single
    source of truth already established) and reflected in the Business
    Profile / any directory listings at the same time.
16. **Add verified social profiles later if/when they exist** — do not
    add `sameAs` structured-data entries or footer social icons pointing
    at profiles that aren't real and actively maintained.
17. **Monitor queries, impressions, CTR and conversions** in Search
    Console once meaningful traffic accumulates, and feed findings back
    into the keyword map (`docs/seo-keyword-map.md`) as real query data
    replaces the starting themes used pre-launch.
18. **Review results after sufficient indexing time** (typically several
    weeks) before making further on-page changes based on performance —
    avoid reacting to short-term noise.

## Deferred / explicitly out of scope for this unit

- **Arabic localization.** The site is English-only. A genuine Arabic
  version (translated by a person, not machine-translated) with proper
  `hreflang` alternates is a reasonable future SEO expansion once there's
  budget for it — not part of this pre-launch pass.
- **Analytics / tracking scripts.** No analytics, tag manager, or
  conversion-tracking script was added. Adding one requires a real,
  approved property ID and a conscious decision on cookie consent — both
  outside this unit's scope.
- **Contact form backend.** The enquiry form remains a client-side demo
  (no submission endpoint). Search Console/indexing work above does not
  depend on this, but real lead capture does — track separately.

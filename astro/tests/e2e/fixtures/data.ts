// Shared fixtures for the e2e suite — kept in sync with src/data/*.ts by
// hand since tests intentionally don't import site source (keeps the
// suite honest: it asserts against what's actually rendered, not
// against the same data module that generated it).

export const CONTACT = {
  phone: "55570617",
  tel: "+96555570617",
  wa: "96555570617",
  email: "info@mgtckw.com",
};

export const WA_LINK_PREFIX = `https://wa.me/${CONTACT.wa}`;

// All 27 statically generated routes (mirrors dist/sitemap-0.xml).
export const ALL_ROUTES = [
  "/",
  "/about",
  "/contact",
  "/equipment-rental",
  "/products",
  "/products/diesel-forklifts",
  "/products/electric-counterbalance-trucks",
  "/products/electric-high-lift-order-pickers",
  "/products/electric-pedestrian-pallet-trucks",
  "/products/electric-platform-scissor-lifts",
  "/products/electric-reach-trucks",
  "/products/electric-stackers",
  "/products/electric-tri-lateral-stackers",
  "/products/hand-pallet-jacks",
  "/products/internal-combustion-forklifts",
  "/products/lpg-petrol-forklift-trucks",
  "/services",
  "/services/building-management-systems",
  "/services/cctv-security",
  "/services/conveyor-installation",
  "/services/dock-door-service",
  "/services/equipment-repair",
  "/services/forklift-service",
  "/services/preventive-maintenance",
  "/services/pvc-curtains",
  "/solutions",
  "/spare-parts",
];

// Representative subset used by checks that don't need every route
// (interaction tests, mainly) to keep the suite fast.
export const SAMPLE_ROUTES = [
  "/",
  "/products",
  "/products/diesel-forklifts",
  "/services",
  "/services/forklift-service",
  "/spare-parts",
  "/solutions",
  "/equipment-rental",
  "/about",
  "/contact",
];

// Widths required by the production-hardening brief: the original
// responsive-parity set plus the additional narrow-phone set added when
// the mobile overflow bug was found and fixed.
export const OVERFLOW_WIDTHS = [
  1600, 1440, 1366, 1280, 1181, 1200, 1250, 1300, 1350, 1380, 1400, 1180, 1024, 768, 430, 414, 390, 375, 360, 320,
];

// The documented header-overlap fix zone.
export const HEADER_OVERLAP_WIDTHS = [1181, 1200, 1250, 1280, 1300, 1350, 1380, 1400];

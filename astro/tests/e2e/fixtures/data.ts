// Shared fixtures for the e2e suite — kept in sync with src/data/*.ts by
// hand since tests intentionally don't import site source (keeps the
// suite honest: it asserts against what's actually rendered, not
// against the same data module that generated it).

export const CONTACT = {
  phone: "55570610",
  phoneDisplay: "+965 5557 0610",
  tel: "+96555570610",
  wa: "96555570610",
  email: "info@mgtckw.com",
  supportEmail: "support@mgtckw.com",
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
  "/automation-technology",
  "/automation-technology/io-systems",
  "/automation-technology/controllers",
  "/automation-technology/engineering-tools",
  "/automation-technology/touch-panels-hmi",
  "/automation-technology/sensor-actuator-boxes",
  "/automation-technology/industrial-ethernet-switches",
  "/automation-technology/edge-devices-ipcs",
];

export const AUTOMATION_ROUTES = [
  "/automation-technology",
  "/automation-technology/io-systems",
  "/automation-technology/controllers",
  "/automation-technology/engineering-tools",
  "/automation-technology/touch-panels-hmi",
  "/automation-technology/sensor-actuator-boxes",
  "/automation-technology/industrial-ethernet-switches",
  "/automation-technology/edge-devices-ipcs",
];

export const AUTOMATION_CATEGORY_SLUGS = [
  "io-systems",
  "controllers",
  "engineering-tools",
  "touch-panels-hmi",
  "sensor-actuator-boxes",
  "industrial-ethernet-switches",
  "edge-devices-ipcs",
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

// Widths required across both hardening units: the production-hardening
// brief's original set, plus the Automation Technology unit's explicit
// list (1600 down to 320px). 1350 is included in addition to the
// brief's own list because it's the exact measured fit boundary for the
// new nine-item nav — see header-overlap.spec.ts.
export const OVERFLOW_WIDTHS = [
  1600, 1440, 1400, 1380, 1366, 1350, 1300, 1280, 1250, 1200, 1181, 1180, 1024, 768, 430, 414, 390, 375, 360, 320,
];

// Desktop nav is visible at >=1350px and collapses to the burger menu
// at <=1349px (raised from the original 1180px threshold — see the
// "Automation Technology hardening" comments in global.css for why).
// This list spans both sides of that boundary.
export const HEADER_OVERLAP_WIDTHS = [1181, 1200, 1250, 1280, 1300, 1350, 1366, 1380, 1400, 1440, 1600];
export const DESKTOP_NAV_MIN_WIDTH = 1350;

// Widths required for the header scroll-stability (hysteresis) regression
// suite — spans well above and below the 1350px nav breakpoint since the
// bug is about header height-collapse geometry, not nav layout, so it
// must be verified on both sides of that unrelated boundary.
export const HEADER_SCROLL_WIDTHS = [1600, 1440, 1350, 1349, 1280, 1180, 1024, 768, 430, 390, 360];

// The exact breakpoint set specified for the hero image carousel.
export const HERO_CAROUSEL_WIDTHS = [1440, 1350, 1024, 768, 430, 390, 360, 320];

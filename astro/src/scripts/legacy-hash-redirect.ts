// One-time compatibility shim for visitors arriving with an old
// hash-router URL from the pre-Astro SPA (e.g. "#/products/diesel-forklifts").
// Hash fragments never reach the server, so this must run client-side,
// as early as possible, before the visible page settles.
(function redirectLegacyHash() {
  const hash = window.location.hash;
  if (!hash || hash.charAt(0) !== "#" || hash.charAt(1) !== "/") return;

  const raw = hash.slice(1); // "/products/diesel-forklifts?f=electric"
  const [pathPart, queryPart] = raw.split("?");
  const segs = pathPart.split("/").filter(Boolean);

  // The legacy SPA had exactly these top-level routes; anything else
  // (including the retired "/logo-setup" utility page) falls back home.
  const known = new Set([
    "products",
    "services",
    "spare-parts",
    "solutions",
    "equipment-rental",
    "about",
    "contact",
    "automation-technology",
  ]);

  let newPath = "/";
  if (segs.length > 0 && known.has(segs[0])) {
    newPath = "/" + segs.join("/");
  }

  const search = queryPart ? "?" + queryPart : "";
  window.location.replace(newPath + search);
})();

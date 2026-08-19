import { $, $$, onPageLoad } from "./dom";
import { AUTOMATION_CATEGORIES } from "../data/automation";

// The enquiry form's "type" chip is pre-selected from a real query string
// now (e.g. /contact?type=equipment) instead of a hash query param. Since
// /contact is a single static HTML file regardless of query string, the
// preset has to be applied client-side after load — this mirrors exactly
// what the original hash router did (it also only ever set this via JS).
// Works identically on a direct page load, an Astro ClientRouter
// navigation, and browser back/forward, since it's re-run on every
// astro:page-load (which fires for all three).
function applyContactPreset(): void {
  const params = new URLSearchParams(window.location.search);
  const type = params.get("type");
  if (type) {
    const radios = $$<HTMLInputElement>('.type-chips input[name="etype"]');
    const target = radios.find((r) => r.value === type);
    if (target && !target.checked) {
      radios.forEach((r) => (r.checked = false));
      target.checked = true;
    }
  }

  // /contact?type=automation&category=io-systems also pre-fills the
  // Subject field with a readable category name, so the enquiry
  // context isn't lost even though "category" isn't its own form field.
  // Never overwrites text a visitor has already typed.
  const categorySlug = params.get("category");
  if (type === "automation" && categorySlug) {
    const category = AUTOMATION_CATEGORIES.find((c) => c.slug === categorySlug);
    const subject = $<HTMLInputElement>("#f-subject");
    if (category && subject && !subject.value) {
      subject.value = `Automation Technology — ${category.name}`;
    }
  }
}

onPageLoad(applyContactPreset);

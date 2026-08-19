import { $$, onPageLoad } from "./dom";

// The enquiry form's "type" chip is pre-selected from a real query string
// now (e.g. /contact?type=equipment) instead of a hash query param. Since
// /contact is a single static HTML file regardless of query string, the
// preset has to be applied client-side after load — this mirrors exactly
// what the original hash router did (it also only ever set this via JS).
function applyContactPreset(): void {
  const params = new URLSearchParams(window.location.search);
  const type = params.get("type");
  if (!type) return;
  const radios = $$<HTMLInputElement>('.type-chips input[name="etype"]');
  const target = radios.find((r) => r.value === type);
  if (!target || target.checked) return;
  radios.forEach((r) => (r.checked = false));
  target.checked = true;
}

onPageLoad(applyContactPreset);

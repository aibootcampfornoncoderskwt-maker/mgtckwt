import { closeMega } from "./header";
import { closeMobile } from "./mobile-menu";

// Registered once for the whole session (document is never replaced by
// Astro's client-side navigation, only document.body is).
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeMega();
    closeMobile();
  }
});

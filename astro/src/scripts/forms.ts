import { $, $$, onPageLoad } from "./dom";
import { renderIcons } from "./lucide-icons";
import { CONTACT } from "../data/contact";

// Client-only validation + a simulated submission — this is the exact
// pre-Astro demo behavior (no backend exists yet). The "DEMO MODE" note
// below already existed on the live site; nothing new was added here.
function validateField(f: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): string {
  const v = (f.value || "").trim();
  if (f instanceof HTMLInputElement && f.type === "file") return "";
  if (f.hasAttribute("required") && !v) return "This field is required.";
  if (f instanceof HTMLInputElement && f.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))
    return "Enter a valid email address.";
  if (f instanceof HTMLInputElement && f.type === "tel" && v && !/^[+\d][\d\s\-()]{6,}$/.test(v)) return "Enter a valid phone number.";
  return "";
}

function initForms(): void {
  $$<HTMLFormElement>("form[data-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const invalidFields: (HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement)[] = [];
      $$<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input,select,textarea", form).forEach((f) => {
        if (f instanceof HTMLInputElement && f.type === "file") return;
        const err = validateField(f);
        const wrap = f.closest(".field");
        if (wrap) {
          wrap.classList.toggle("invalid", !!err);
          const em = wrap.querySelector(".field-error");
          if (em) em.textContent = err;
        }
        if (err) invalidFields.push(f);
      });
      if (invalidFields.length > 0) {
        invalidFields[0].focus();
        return;
      }
      const btn = form.querySelector<HTMLButtonElement>("[type=submit]");
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner"></span>Sending…';
      }
      setTimeout(() => {
        form.outerHTML =
          '<div class="form-success" role="status"><div class="ok-ic"><i data-lucide="check" class="lic"></i></div>' +
          "<h3>Thank you. Your enquiry has been received.</h3>" +
          `<p>Our team will review your enquiry and get back to you. For urgent requirements, call <a class="link-arrow" href="tel:${CONTACT.tel}">${CONTACT.phone}</a> or use WhatsApp.</p>` +
          '<p class="demo-note">DEMO MODE — submission captured locally · email/CRM integration point ready.</p></div>';
        renderIcons();
      }, 1100);
    });

    $$("input,select,textarea", form).forEach((f) => {
      f.addEventListener("input", () => {
        const w = f.closest(".field");
        w?.classList.remove("invalid");
      });
    });

    const fileInput = $<HTMLInputElement>("#f-attach", form);
    fileInput?.addEventListener("change", () => {
      const lbl = $("#fileLabel-attach", form);
      if (lbl && fileInput.files?.length) lbl.textContent = fileInput.files[0].name;
    });
  });
}

onPageLoad(initForms);

import {
  createIcons,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  FileUp,
  LifeBuoy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  X,
} from "lucide";
import { onPageLoad } from "./dom";

// Only the icon names actually referenced by data-lucide="..." across the
// site. createIcons() looks elements up by converting their data-lucide
// value to PascalCase (e.g. "arrow-right" -> "ArrowRight") and reading
// icons[PascalCaseName] — so the keys here must be PascalCase component
// names, not the kebab-case attribute values.
const icons = {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  FileUp,
  LifeBuoy,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  X,
};

export function renderIcons(): void {
  createIcons({ icons });
}

onPageLoad(renderIcons);

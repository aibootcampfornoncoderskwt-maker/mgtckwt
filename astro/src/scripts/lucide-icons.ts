import { createIcons, ArrowRight, ArrowUpRight, Check, ChevronDown, FileUp, Mail, MapPin, MessageCircle, Phone, Send, X } from "lucide";
import { onPageLoad } from "./dom";

// Only the icon names actually referenced by data-lucide="..." across the site.
const icons = {
  "arrow-right": ArrowRight,
  "arrow-up-right": ArrowUpRight,
  check: Check,
  "chevron-down": ChevronDown,
  "file-up": FileUp,
  mail: Mail,
  "map-pin": MapPin,
  "message-circle": MessageCircle,
  phone: Phone,
  send: Send,
  x: X,
};

export function renderIcons(): void {
  createIcons({ icons });
}

onPageLoad(renderIcons);

import { CONTACT } from "./contact";

export interface Faq {
  q: string;
  a: string;
}

export const FAQS: Faq[] = [
  {
    q: "What types of forklifts does MGTC service?",
    a: "MGTC advertises servicing for electric, diesel and LPG forklifts. Share your fleet details and your requirement will be reviewed.",
  },
  {
    q: "Can I enquire about forklift spare parts?",
    a: "Yes. Customers can submit their equipment and part requirements — including a part photo or equipment details — to MGTC for review.",
  },
  {
    q: "Does MGTC provide material-handling equipment rental?",
    a: "MGTC advertises rental options including electric forklifts, stackers, pallet trucks and other material-handling equipment. Enquire to check availability for your requirement.",
  },
  {
    q: "How can I request a quotation?",
    a: `You can contact MGTC through the quotation form on this website, by phone on ${CONTACT.phone}, or by WhatsApp. Our team will review the requirement and coordinate next steps.`,
  },
];

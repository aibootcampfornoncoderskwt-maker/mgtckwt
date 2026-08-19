export const CONTACT = {
  phone: "55570617",
  tel: "+96555570617",
  wa: "96555570617",
  email: "info@mgtckw.com",
  loc: "Fahaheel, Kuwait",
} as const;

export const WA_LINK =
  "https://wa.me/" +
  CONTACT.wa +
  "?text=" +
  encodeURIComponent("Hello MGTC, I’m contacting you through your website. I would like to enquire about your products/services.");

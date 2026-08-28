export const CONTACT = {
  phone: "55570610",
  phoneDisplay: "+965 5557 0610",
  tel: "+96555570610",
  wa: "96555570610",
  salesPhone: "55570617",
  salesPhoneDisplay: "+965 5557 0617",
  salesTel: "+96555570617",
  email: "info@mgtckw.com",
  supportEmail: "support@mgtckw.com",
  loc: "Fahaheel, Kuwait",
} as const;

export const WA_LINK =
  "https://wa.me/" +
  CONTACT.wa +
  "?text=" +
  encodeURIComponent("Hello MGTC, I’m contacting you through your website. I would like to enquire about your products/services.");

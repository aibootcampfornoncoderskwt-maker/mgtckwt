// Central JSON-LD graph builders. One Organization/WebSite node pair is
// declared once (homepage only, via homeGraph()) with stable @id values;
// every other page references those same @id values instead of
// re-declaring the business's identity, address, phone, etc. — this is
// the pattern schema.org / Google's docs describe for avoiding duplicate,
// potentially conflicting entities across a site's structured data.
import { SITE_URL } from "./site";
import { CONTACT } from "./contact";

export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

const ORGANIZATION_NODE = {
  "@type": "LocalBusiness",
  "@id": ORGANIZATION_ID,
  name: "Modern Global Technologies Company",
  alternateName: "MGTC",
  url: SITE_URL,
  logo: `${SITE_URL}/mgtc-logo.png`,
  image: `${SITE_URL}/mgtc-logo.png`,
  email: CONTACT.email,
  telephone: CONTACT.tel,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Fahaheel",
    addressCountry: "KW",
  },
  areaServed: { "@type": "Country", name: "Kuwait" },
  description:
    "Material handling equipment, forklift service and maintenance, spare parts, batteries, chargers, industrial tyres, warehouse systems, equipment rental and industrial automation technology in Kuwait.",
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "General enquiries",
      telephone: CONTACT.tel,
      email: CONTACT.email,
      areaServed: { "@type": "Country", name: "Kuwait" },
    },
    {
      "@type": "ContactPoint",
      contactType: "Sales enquiries",
      telephone: CONTACT.salesTel,
      email: CONTACT.email,
      areaServed: { "@type": "Country", name: "Kuwait" },
    },
    {
      "@type": "ContactPoint",
      contactType: "Service and after-sales support",
      telephone: CONTACT.tel,
      email: CONTACT.supportEmail,
      areaServed: { "@type": "Country", name: "Kuwait" },
    },
  ],
};

const WEBSITE_NODE = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: SITE_URL,
  name: "MGTC",
  alternateName: "Modern Global Technologies Company",
  publisher: { "@id": ORGANIZATION_ID },
  inLanguage: "en-KW",
};

/** Homepage only: the one place Organization + WebSite are fully declared. */
export function homeGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [WEBSITE_NODE, ORGANIZATION_NODE],
  };
}

interface PageNodeArgs {
  url: string;
  name: string;
  description: string;
  /** schema.org WebPage subtype, e.g. "AboutPage", "ContactPage". Defaults to "WebPage". */
  type?: string;
}

export function webPageNode({ url, name, description, type = "WebPage" }: PageNodeArgs) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
  };
}

interface CollectionPageArgs extends PageNodeArgs {
  itemUrls: string[];
}

export function collectionPageNode({ url, name, description, itemUrls }: CollectionPageArgs) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: itemUrls.map((itemUrl, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: itemUrl,
      })),
    },
  };
}

interface ServiceNodeArgs {
  url: string;
  name: string;
  description: string;
}

/** Only for pages that genuinely describe one discrete service MGTC performs. */
export function serviceNode({ url, name, description }: ServiceNodeArgs) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name,
    description,
    url,
    provider: { "@id": ORGANIZATION_ID },
    areaServed: { "@type": "Country", name: "Kuwait" },
  };
}

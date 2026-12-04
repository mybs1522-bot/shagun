import { USER } from "@/data/user";

/**
 * The live domain. archbyshagun.in redirects to www, so www is the one true address.
 * Google uses it for the canonical link, the sitemap and robots.txt.
 */
export const PRODUCTION_URL = "https://www.archbyshagun.in";

function getSiteUrl() {
  const fromEnv = process.env.APP_URL || process.env.NEXT_PUBLIC_APP_URL;
  // Only trust APP_URL if it is a real address (not the old template domain).
  if (fromEnv && !fromEnv.includes("chanhdai")) return fromEnv.replace(/\/+$/, "");
  if (process.env.VERCEL) return PRODUCTION_URL;
  return `http://localhost:${process.env.PORT || 1408}`;
}

export const SITE_INFO = {
  name: USER.displayName,
  url: getSiteUrl(),
  title: USER.metaTitle,
  description: USER.metaDescription,
  keywords: USER.keywords,
};

/** Where the practice is based and who it serves. Used in titles, text and schema. */
export const BUSINESS = {
  name: "ArchBySha",
  city: "Gurugram",
  region: "Haryana",
  regionLabel: "Delhi NCR",
  country: "IN",
  /** Official profiles, so search engines and AI tools link them to this business. */
  sameAs: [
    "https://www.instagram.com/archbyshagun/",
    "https://www.facebook.com/archbyshagun",
    "https://www.youtube.com/@archbyshagun",
  ],
  areaServed: ["Gurugram", "New Delhi", "Noida", "Faridabad", "Delhi NCR", "India"],
  services: [
    "Architectural planning",
    "Residential architecture",
    "Interior design",
    "3D interior visualisation",
    "Modular kitchens and wardrobes",
    "Construction budgeting and cost estimation",
    "Architecture business consulting (ArchBIZ)",
  ],
};

export const META_THEME_COLORS = {
  light: "#ffffff",
  dark: "#09090b",
};

import { MetadataRoute } from "next";

import { SITE_INFO } from "@/config/site";

// Private pages (dashboard, APIs, post-payment pages) are kept out of search.
const PRIVATE = ["/admin", "/api/", "/data", "/thank-you"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      // AI search assistants (ChatGPT search, Claude, Perplexity) may read and cite the site.
      { userAgent: ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"], allow: "/", disallow: PRIVATE },
    ],
    sitemap: `${SITE_INFO.url}/sitemap.xml`,
    host: SITE_INFO.url,
  };
}

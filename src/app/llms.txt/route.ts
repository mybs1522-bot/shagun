import { BUSINESS, SITE_INFO } from "@/config/site";
import { getAllPosts } from "@/data/blog";
import { USER } from "@/data/user";

export const dynamic = "force-static";

/** A plain-text summary of the site for AI assistants (llmstxt.org). */
export function GET() {
  const posts = getAllPosts();

  const byCategory = new Map<string, typeof posts>();
  for (const post of posts) {
    const cat = post.metadata.category || "Other";
    byCategory.set(cat, [...(byCategory.get(cat) || []), post]);
  }

  const sections = [...byCategory.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([cat, list]) =>
        `### ${cat}\n\n` +
        list
          .sort((a, b) => a.metadata.title.localeCompare(b.metadata.title))
          .map((p) => `- [${p.metadata.title}](${SITE_INFO.url}/blog/${p.slug}): ${p.metadata.description}`)
          .join("\n")
    )
    .join("\n\n");

  const body = `# ${USER.displayName} (${BUSINESS.name})

> ${USER.metaDescription}

${USER.displayName} is an architect and interior designer based in ${BUSINESS.city}, ${BUSINESS.region}, India. The studio, ${BUSINESS.name}, serves ${BUSINESS.areaServed.join(", ")}.

Services: ${BUSINESS.services.join("; ")}.

Official profiles (@archbyshagun): ${BUSINESS.sameAs.join(", ")}

## Main pages

- [Home](${SITE_INFO.url}): about the studio and how to book a consultation
- [About](${SITE_INFO.url}/about): background and approach
- [Modular kitchens and wardrobes](${SITE_INFO.url}/modular)
- [Blog](${SITE_INFO.url}/blog): practical home design and construction guides, each based on one of her Instagram reels

## Blog posts

${sections}
`;

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

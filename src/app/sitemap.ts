import dayjs from "dayjs";
import { MetadataRoute } from "next";

import { SITE_INFO } from "@/config/site";
import { getAllPosts } from "@/data/blog";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = dayjs().toISOString();
  const posts = getAllPosts();

  const pages: MetadataRoute.Sitemap = [
    { url: SITE_INFO.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_INFO.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_INFO.url}/modular`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_INFO.url}/refund-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  // The blog is only listed once it has real posts.
  if (posts.length > 0) {
    const newest = posts
      .map((p) => dayjs(p.metadata.updatedAt))
      .reduce((a, b) => (b.isAfter(a) ? b : a));
    pages.push({ url: `${SITE_INFO.url}/blog`, lastModified: newest.toISOString(), changeFrequency: "weekly", priority: 0.6 });
    for (const post of posts) {
      pages.push({
        url: `${SITE_INFO.url}/blog/${post.slug}`,
        lastModified: dayjs(post.metadata.updatedAt).toISOString(),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return pages;
}

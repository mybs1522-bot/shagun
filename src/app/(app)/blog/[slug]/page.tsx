import dayjs from "dayjs";
import { ChevronLeftIcon } from "lucide-react";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MDX } from "@/components/mdx";
import { PostItem } from "@/components/post-item";
import { Button } from "@/components/ui/button";
import { Prose } from "@/components/ui/typography";
import { SITE_INFO } from "@/config/site";
import { getAllPosts } from "@/data/blog";
import { QuickActions } from "@/features/profile/components/quick-actions";
import { JsonLd } from "@/lib/json-ld";
import { Post } from "@/types/blog";

import { ConsultationCta } from "./consultation-cta";

export async function generateStaticParams() {
  const posts = getAllPosts();

  return posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const slug = (await params).slug;
  const post = getAllPosts().find((post) => post.slug === slug);

  if (!post) {
    return {};
  }

  const { title, description, image, createdAt, updatedAt } = post.metadata;

  const ogImage = image || `/og/simple?title=${encodeURIComponent(title)}`;

  return {
    title: { absolute: title },
    description,
    keywords: post.metadata.keywords,
    authors: [{ name: SITE_INFO.name, url: SITE_INFO.url }],
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      url: `/blog/${post.slug}`,
      type: "article",
      publishedTime: dayjs(createdAt).toISOString(),
      modifiedTime: dayjs(updatedAt).toISOString(),
      images: {
        url: ogImage,
        width: 1280,
        height: 720,
        alt: title,
      },
    },
    twitter: {
      card: "summary_large_image",
      images: [ogImage],
    },
  };
}

function getPageJsonLd(post: Post) {
  const { title, description, image, createdAt, updatedAt, video, keywords } = post.metadata;
  const url = `${SITE_INFO.url}/blog/${post.slug}`;
  const abs = (p: string) => (p.startsWith("http") ? p : `${SITE_INFO.url}${p}`);
  const imageUrl = abs(image || `/og/simple?title=${encodeURIComponent(title)}`);
  const person = { "@id": `${SITE_INFO.url}/#person` };

  const article: Record<string, unknown> = {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: url,
    headline: title,
    description,
    image: imageUrl,
    url,
    inLanguage: "en-IN",
    keywords: keywords?.join(", "),
    datePublished: dayjs(createdAt).toISOString(),
    dateModified: dayjs(updatedAt).toISOString(),
    author: person,
    publisher: person,
  };

  const graph: Record<string, unknown>[] = [article];

  if (video) {
    const videoNode = {
      "@type": "VideoObject",
      "@id": `${url}#video`,
      name: title,
      description,
      thumbnailUrl: abs(video.poster),
      embedUrl: igEmbed(video.instagram),
      uploadDate: dayjs(createdAt).toISOString(),
      duration: video.durationSeconds ? `PT${Math.round(video.durationSeconds)}S` : undefined,
      transcript: video.transcript,
      author: person,
      sameAs: video.instagram,
      inLanguage: "hi-IN",
    };
    article.video = { "@id": videoNode["@id"] };
    graph.push(videoNode);
  }

  graph.push({
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_INFO.url },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_INFO.url}/blog` },
      { "@type": "ListItem", position: 3, name: title, item: url },
    ],
  });

  return { "@context": "https://schema.org", "@graph": graph };
}

/** Same category first, then shared keywords, then the newest posts. Internal links help SEO too. */
function getRelatedPosts(post: Post, count = 4) {
  const words = new Set((post.metadata.keywords ?? []).flatMap((k) => k.toLowerCase().split(/\s+/)));
  return getAllPosts()
    .filter((p) => p.slug !== post.slug)
    .map((p) => {
      let score = 0;
      if (post.metadata.category && p.metadata.category === post.metadata.category) score += 10;
      for (const k of p.metadata.keywords ?? [])
        for (const w of k.toLowerCase().split(/\s+/)) if (w.length > 3 && words.has(w)) score += 1;
      return { p, score, t: dayjs(p.metadata.createdAt).valueOf() };
    })
    .sort((a, b) => b.score - a.score || b.t - a.t)
    .slice(0, count)
    .map((x) => x.p);
}

export default async function Page({
  params,
}: {
  params: Promise<{
    slug: string;
  }>;
}) {
  const slug = (await params).slug;
  const post = getAllPosts().find((post) => post.slug === slug);

  if (!post) {
    notFound();
  }

  const websiteJsonLd = getPageJsonLd(post);
  const related = getRelatedPosts(post);

  return (
    <>
      <JsonLd data={websiteJsonLd} />

      <div className="screen-line-after flex pb-4">
        <Button variant="link" className="px-2 text-base" asChild>
          <Link href="/blog">
            <ChevronLeftIcon className="size-5" />
            Blog
          </Link>
        </Button>
      </div>

      <div className="screen-line-after px-4 py-1">
        <time
          className="font-mono text-sm text-muted-foreground"
          dateTime={dayjs(post.metadata.createdAt).toISOString()}
        >
          {dayjs(post.metadata.createdAt).format("YYYY.MM.DD")}
        </time>
      </div>

      <Prose className="px-4">
        <div className="screen-line-after">
          <h1 className="mb-6 font-heading font-medium">
            {post.metadata.title}
          </h1>
        </div>

        <div className="screen-line-before">
          <p className="lead mt-0 pt-1">{post.metadata.description}</p>
        </div>

        <div>
          <MDX code={post.content} />
        </div>

        <ConsultationCta topic={post.metadata.ctaTopic} />
      </Prose>

      {related.length > 0 && (
        <section className="screen-line-before pt-4" aria-label="Related posts">
          <h2 className="px-4 pb-2 font-heading text-xl font-medium">Keep reading</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {related.map((p) => (
              <PostItem key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}

      <div className="screen-line-before h-4 w-full" />

      {/* Same sticky "Book Consultation / Send Email" bar as the homepage */}
      <QuickActions />
    </>
  );
}

/** https://www.instagram.com/p/CODE/ -> https://www.instagram.com/p/CODE/embed/ */
function igEmbed(instagram?: string) {
  const m = instagram?.match(/instagram\.com\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
  return m ? `https://www.instagram.com/p/${m[1]}/embed/` : undefined;
}

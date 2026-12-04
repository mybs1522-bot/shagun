"use client";

import { useState } from "react";

/** https://www.instagram.com/p/CODE/ (or /reel/CODE/) -> its embed page */
export function instagramEmbedUrl(instagram: string) {
  const m = instagram.match(/instagram\.com\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
  return m ? `https://www.instagram.com/p/${m[1]}/embed/` : undefined;
}

/**
 * A vertical reel inside a blog post. Shows the poster with a play button and
 * only loads the Instagram embed when clicked, so the page stays light.
 * Used in MDX as <Reel poster instagram caption />.
 */
export function Reel({
  poster,
  instagram,
  caption,
}: {
  /** Legacy: self-hosted mp4 path, no longer used. */
  src?: string;
  poster: string;
  instagram?: string;
  caption?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const embed = instagram ? instagramEmbedUrl(instagram) : undefined;

  return (
    <figure className="not-prose mx-auto my-8 w-full max-w-[340px]">
      {playing && embed ? (
        <iframe
          src={embed}
          title={caption ? `Reel: ${caption}` : "Instagram reel by @archbyshagun"}
          className="h-[640px] w-full rounded-xl border border-border bg-white"
          allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
          allowFullScreen
          loading="lazy"
        />
      ) : (
        <button
          type="button"
          onClick={() => (embed ? setPlaying(true) : instagram && window.open(instagram, "_blank"))}
          aria-label={caption ? `Play reel: ${caption}` : "Play reel"}
          className="group relative block aspect-[9/16] w-full overflow-hidden rounded-xl border border-border bg-black"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster}
            alt={caption ? `Reel cover: ${caption}` : "Reel cover"}
            loading="lazy"
            width={600}
            height={1067}
            className="h-full w-full object-cover transition-opacity group-hover:opacity-90"
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/60 ring-2 ring-white/80 transition-transform group-hover:scale-110">
              <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 fill-white" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </span>
        </button>
      )}
      {(caption || instagram) && (
        <figcaption className="mt-3 flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
          {caption && <span>{caption}</span>}
          {instagram && (
            <a
              href={instagram}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center rounded-full border border-border px-4 py-1.5 font-medium text-foreground hover:bg-muted"
            >
              Watch on Instagram @archbyshagun
            </a>
          )}
        </figcaption>
      )}
    </figure>
  );
}

/** A photo with a caption, used in MDX as <Photo src alt caption />. */
export function Photo({
  src,
  alt,
  caption,
  wide,
}: {
  src: string;
  alt: string;
  caption?: string;
  /** 16:9 image (e.g. an illustration) instead of a 9:16 reel frame */
  wide?: boolean;
}) {
  return (
    <figure className={`not-prose mx-auto my-8 w-full ${wide ? "max-w-[720px]" : "max-w-[300px]"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        width={wide ? 1280 : 600}
        height={wide ? 720 : 1067}
        className="h-auto w-full rounded-xl border border-border"
      />
      {caption && (
        <figcaption className="mt-2 text-center text-sm text-muted-foreground">{caption}</figcaption>
      )}
    </figure>
  );
}

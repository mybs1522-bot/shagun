/**
 * A vertical reel inside a blog post: plays the self-hosted copy, with a link
 * to the original on Instagram. Used in MDX as <Reel src poster instagram />.
 */
export function Reel({
  src,
  poster,
  instagram,
  caption,
}: {
  src: string;
  poster: string;
  instagram?: string;
  caption?: string;
}) {
  return (
    <figure className="not-prose mx-auto my-8 w-full max-w-[340px]">
      <video
        className="aspect-[9/16] w-full rounded-xl border border-border bg-black object-cover"
        src={src}
        poster={poster}
        controls
        playsInline
        preload="none"
      />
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

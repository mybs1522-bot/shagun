export type PostMetadata = {
  title: string;
  description: string;
  image?: string; // the 16:9 thumbnail (1280x720), also used as the share image
  /** The creative headline drawn on the thumbnail; *stars* mark the accent words. */
  thumbTitle?: string;
  /** Optional: the reel this post is based on. */
  video?: {
    src?: string; // legacy self-hosted mp4, no longer used (reels load from Instagram)
    poster: string;
    instagram?: string; // link to the original reel
    durationSeconds?: number;
    transcript?: string;
  };
  keywords?: string[];
  /** Topic group, e.g. Kitchen, Bathroom, Materials. Used for related posts. */
  category?: string;
  /** Fills the consultation box: "Planning your <topic>?" e.g. "kitchen". */
  ctaTopic?: string;
  createdAt: string;
  updatedAt: string;
};

export type Post = {
  metadata: PostMetadata;
  slug: string;
  content: string;
};

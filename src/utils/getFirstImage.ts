import path from "node:path";
import type { ImageMetadata } from "astro";
import type { CollectionEntry } from "astro:content";

// Every image in the vault, so a relative link in a note can be resolved to an optimisable import.
const images = import.meta.glob<{ default: ImageMetadata }>(
  "/src/content/**/*.{png,jpg,jpeg,webp,gif,avif}",
  { eager: true }
);

const CODE_FENCE = /^(```|~~~)[\s\S]*?^\1/gm;
const INLINE_CODE = /`[^`\n]*`/g;
const MD_IMAGE = /!\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/;

/**
 * The first local image in a post's body, used as its thumbnail. Same rule as the Obsidian
 * Bases card cover, so the site and the vault show the same picture.
 */
export function getFirstImage(
  post: CollectionEntry<"posts">
): { image: ImageMetadata; name: string } | undefined {
  if (!post.body || !post.filePath) return undefined;

  const match = post.body
    .replace(CODE_FENCE, "")
    .replace(INLINE_CODE, "")
    .match(MD_IMAGE);
  const src = match?.[1];
  if (!src || /^[a-z]+:/i.test(src)) return undefined; // remote images: skip

  const resolved = path.posix.join(
    "/",
    path.posix.dirname(post.filePath),
    decodeURI(src)
  );
  const image = images[resolved]?.default;
  return image && { image, name: path.posix.basename(resolved) };
}

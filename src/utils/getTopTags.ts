import type { CollectionEntry } from "astro:content";
import { slugifyStr } from "./slugify";

export type TopTag = {
  tag: string;
  tagName: string;
  count: number;
};

/**
 * Most-used tags across already-filtered posts (e.g. from `getSortedPosts`),
 * most posts first, then alphabetical. Tags are grouped by slug.
 */
export function getTopTags(
  posts: CollectionEntry<"posts">[],
  limit: number
): TopTag[] {
  const counts = new Map<string, TopTag>();
  for (const tagName of posts.flatMap(post => post.data.tags)) {
    const tag = slugifyStr(tagName);
    const entry = counts.get(tag) ?? { tag, tagName, count: 0 };
    entry.count += 1;
    counts.set(tag, entry);
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, limit);
}

import type { CollectionEntry } from "astro:content";

/** Non-draft projects, sorted by `order` (unset last), then title. */
export function getSortedProjects(projects: CollectionEntry<"projects">[]) {
  return projects
    .filter(({ data }) => !data.draft)
    .sort(
      (a, b) =>
        (a.data.order ?? Infinity) - (b.data.order ?? Infinity) ||
        a.data.title.localeCompare(b.data.title)
    );
}

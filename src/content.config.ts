import { defineCollection, reference } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import config from "@/config";

export const BLOG_PATH = "src/content/posts";

/** Obsidian writes `""` for unset fields and authors may use `"[[slug]]"` wikilinks. */
function normaliseObsidianRef(value: unknown): unknown {
  if (typeof value !== "string") return value;
  const slug = value
    .trim()
    .replace(/^\[\[(.*?)(\|.*)?\]\]$/, "$1")
    .trim();
  return slug === "" ? undefined : slug;
}

const posts = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: `./${BLOG_PATH}` }),
  schema: ({ image }) =>
    z.object({
      author: z.string().default(config.site.author),
      pubDatetime: z.date(),
      modDatetime: z.date().optional().nullable(),
      title: z.string(),
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      tags: z.array(z.string()).default(["others"]),
      project: z
        .preprocess(normaliseObsidianRef, reference("projects").optional())
        .optional(),
      ogImage: image().or(z.string()).optional(),
      description: z.string(),
      canonicalURL: z.string().optional(),
      hideEditPost: z.boolean().optional(),
      hideToc: z.boolean().optional(),
      // An empty value means "not set", so the site timezone applies.
      timezone: z
        .string()
        .optional()
        .transform(tz => tz || undefined),
    }),
});

const pages = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/pages" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    ogImage: z.string().optional(),
    canonicalURL: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({
    pattern: "**/[^_]*.{md,mdx}",
    base: "./src/content/projects",
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    status: z.enum(["active", "paused", "done"]).default("active"),
    repoUrl: z
      .url()
      .optional()
      .or(z.literal("").transform(() => undefined)),
    url: z
      .url()
      .optional()
      .or(z.literal("").transform(() => undefined)),
    order: z.number().optional().nullable(),
    draft: z.boolean().optional(),
    ogImage: z.string().optional(),
  }),
});

export const collections = { posts, pages, projects };

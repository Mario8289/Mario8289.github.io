---
title: "Turning Obsidian notes into a portfolio site"
author: "Anthony Marriott"
pubDatetime: 2026-12-07T14:00:00Z
featured: true
draft: false
tags:
  - astro
  - obsidian
  - claude-code
  - github-pages
project: astro-ant
description: "A lightweight, easily maintainable portfolio site built from Obsidian notes in a two-hour timebox: the stack, the how-to and the gotchas."
---

## TL;DR

|                      |                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------- |
| **Goal**             | A portfolio and blog I can update straight from Obsidian                                      |
| **Timebox**          | 2 hours, from clone to live                                                                   |
| **Framework**        | [Astro](https://astro.build/) 7 + [AstroPaper](https://github.com/satnaing/astro-paper) theme |
| **Content**          | Markdown in an Obsidian vault, managed by [Vault CMS](https://vaultcms.org) (open source)     |
| **Styling / search** | Tailwind 4, Pagefind (static search)                                                          |
| **Hosting**          | GitHub Pages, deployed by GitHub Actions on push to `main`                                    |
| **Toolchain**        | Node 26 + pnpm via mise, pairing with Claude Code                                             |
| **Result**           | [mario8289.github.io](https://mario8289.github.io/), the site you're on                       |

![Before: AstroPaper out of the box](../../assets/images/posts/obsidian-to-portfolio/before-astropaper.png)

![After: two hours later](../../assets/images/posts/obsidian-to-portfolio/after-home.png)

## Architecture

```mermaid
flowchart LR
  A["Obsidian vault<br/>src/content"] -->|git push| B["GitHub Actions"]
  B --> C["lint + format check"]
  C --> D["astro check + build"]
  D --> E["Pagefind index"]
  E --> F["GitHub Pages"]
  T["Vault CMS templates"] -.->|frontmatter| A
```

## How to

### 1. Clone the theme and install

```bash
git clone https://github.com/satnaing/astro-paper.git astro-ant
cd astro-ant
mise use -g pnpm   # corepack isn't bundled with Node 25+
pnpm install
pnpm dev           # http://localhost:4321
```

### 2. Turn `src/content` into an Obsidian vault

[Vault CMS](https://github.com/davidvkimball/vaultcms) is an open-source (MIT) project by David V.
Kimball that turns an Obsidian vault into a CMS for an Astro site. It does the heavy lifting here.
From the repo root, run the installer:

```bash
npx create-vaultcms
```

Then open `src/content` as a vault in Obsidian. The wizard detects the Astro theme and creates
content types for posts and pages.

![Vault CMS setup wizard](../../assets/images/posts/obsidian-to-portfolio/vault-cms-setup.png)

### 3. Personalise the config

AstroPaper ships a placeholder post, _How to configure AstroPaper theme_. Rather than reading it
cold, I pointed Claude at it and worked through it setting by setting. Nearly everything ends up in
one file:

```ts file="astro-paper.config.ts"
site: {
  url: "https://mario8289.github.io/",
  title: "Anthony Marriott",
  description: "Data, algos and agents: what I'm building and what I'm learning.",
  author: "Anthony Marriott",
  timezone: "Europe/London",
},
```

The home page hero (`src/pages/index.astro`) and the favicon are the only other places that need
touching.

### 4. Add a Projects collection

A new content collection, plus a `project` field on posts that references it:

```ts file="src/content.config.ts"
const projects = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    status: z.enum(["active", "paused", "done"]).default("active"),
    repoUrl: z.url().optional(),
    order: z.number().optional().nullable(),
  }),
});

// on the posts schema
project: z
  .preprocess(normaliseObsidianRef, reference("projects").optional())
  .optional(),
```

`normaliseObsidianRef` strips `[[wikilinks]]` and turns Obsidian's empty `""` into `undefined`, so
both `project: algo-ant` and `project: "[[algo-ant]]"` work. Then:

- `src/pages/projects/index.astro` renders a tile grid.
- `src/pages/projects/[slug].astro` renders the project and lists every post whose
  `data.project.id` matches. This post is the first update on [astro-ant](/projects/astro-ant/).
- In `Header.astro`, the Tags nav link becomes Projects.

![The Projects page](../../assets/images/posts/obsidian-to-portfolio/after-projects.png)

### 5. Write the About page from a CV

I gave Claude my CV as a PDF and asked it to pull the content into `src/content/pages/about.md`,
then loosen the tone: a first-person intro, a _Now_ section about what I'm up to, then skills,
experience and education.

> [!WARNING] Strip the personal details
> A CV has your phone number and email on it. I left them out: the repo and the site are public.

### 6. Build templates for every post type

I want every post to follow the same shape, so there are two layers:

- **Frontmatter:** Vault CMS content types (`posts`, `projects`, `pages`) fill in fields the schema
  accepts. Leave out anything the schema would reject, like an empty `modDatetime: ""`, or the build
  breaks.
- **Body:** Obsidian's core Templates plugin, pointed at `src/content/_templates/`, with three
  templates:

| Template      | For                  | Structure                                                   |
| ------------- | -------------------- | ----------------------------------------------------------- |
| **Build log** | things I built       | TL;DR table → Architecture → How to → Gotchas → What's next |
| **Opinion**   | takes on tech and AI | TL;DR callout → Context → The take → What I'd do            |
| **Project**   | a new project tile   | Intro → Stack → How it works → Status                       |

New post: create it with Vault CMS, then run _Templates: Insert template_. The same rules go in
`CLAUDE.md` (diagrams are always Mermaid, callouts for gotchas, relative image paths), so Claude
writes to the same structure.

### 7. Deploy to GitHub Pages

Rename the repo to `<user>.github.io` to serve from the root (no `base` path needed), set Pages to
build from Actions, and add a workflow:

```yaml file=".github/workflows/deploy.yml"
- run: pnpm install --frozen-lockfile
- run: pnpm run lint
- run: pnpm run format:check
- run: pnpm run build # astro check + build + pagefind
- uses: actions/upload-pages-artifact@v4
  with:
    path: dist
# deploy job
- uses: actions/deploy-pages@v4
```

A failing check means no deploy, so the live site never breaks.

## Gotchas

> [!WARNING] Live reload silently died
> A Vite watcher ignore pattern of `**/home/**` matched _every_ file, because the project lives under
> `/home/...`. Nothing errors; edits just never show up.

```ts file="astro.config.ts"
watch: {
  ignored: ["**/.obsidian/**", "**/_bases/**", "**/home/**"], // [!code --]
  ignored: ["**/.obsidian/**", "**/_bases/**"], // [!code ++]
},
```

> [!WARNING] Underscore folders still publish
> The glob `**/[^_]*.md` skips `_file.md`, not files inside `_folder/`. To park drafts or docs, move
> them outside the collection folder.

> [!NOTE] Smaller ones
>
> - `corepack enable` fails on Node 25+: it's no longer bundled. Use `mise use -g pnpm`.
> - Astro only logs a warning for a `reference()` to a missing entry. I throw in the page to fail
>   the build.
> - The first CI build failed fetching Google Fonts. A re-run fixed it.

## Working with Claude Code

I made the calls on content and design. Claude Code, running in a terminal next to VS Code and the
live preview, did the plumbing, checked each change with a build, and pushed back when I was about to
do something daft.

![VS Code, live preview and Claude Code side by side](../../assets/images/posts/obsidian-to-portfolio/workflow.png)

## What's next

- A design pass: fonts and colours.
- Updates on [algo-ant](/projects/algo-ant/), [agent-ant](/projects/agent-ant/) and
  [agent-ops](/projects/agent-ops/).
- More unsolicited opinions.

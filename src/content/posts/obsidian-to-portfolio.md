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

I wanted a portfolio and blog that takes zero upkeep. Here's where I landed: **I write a note in
Obsidian, push it to GitHub, and a couple of minutes later it's live.** No CMS login, no server, no
hosting bill.

Under the hood it's [Astro](https://astro.build/) with the
[AstroPaper](https://github.com/satnaing/astro-paper) theme, [Vault CMS](https://vaultcms.org)
turning my Obsidian vault into the editor, and GitHub Pages hosting it for free. I timeboxed it to two
hours and paired with Claude Code.

## TL;DR

|               |                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------- |
| **Goal**      | A portfolio and blog I update by writing notes in Obsidian and pushing to GitHub              |
| **Timebox**   | 2 hours, from clone to live                                                                   |
| **Framework** | [Astro](https://astro.build/) 7 + [AstroPaper](https://github.com/satnaing/astro-paper) theme |
| **Content**   | Markdown in an Obsidian vault, managed by [Vault CMS](https://vaultcms.org) (open source)     |
| **Hosting**   | GitHub Pages, deployed by GitHub Actions on push to `main`                                    |
| **Toolchain** | Node 26 + pnpm via mise, pairing with Claude Code                                             |
| **Result**    | [mario8289.github.io](https://mario8289.github.io/), the site you're on                       |

![A post in Obsidian, then the same post on the site](attachments/obsidian-to-site.png)

## Architecture

```mermaid
flowchart LR
  W["Write a note<br/>in Obsidian"] --> G["git push<br/>to GitHub"]
  G --> A["GitHub Actions<br/>checks + build"]
  A --> P["GitHub Pages<br/>live site"]
  T["Vault CMS templates"] -.->|frontmatter| W
```

## How to

### 1. Get your own copy on GitHub

You don't have to use AstroPaper. Pick any theme from [astro.build/themes](https://astro.build/themes/):
Vault CMS is built for Astro sites in general, not one theme. I went with AstroPaper because it's minimal, fast, and has search
and dark mode built in.

You need a GitHub account and an empty public repo called `<username>.github.io`. That name gets you
a site at `https://<username>.github.io/` with no extra config. Then clone AstroPaper, point it at
your repo, and keep the original as `upstream` for theme updates:

```bash
git clone https://github.com/satnaing/astro-paper.git astro-ant
cd astro-ant
git remote rename origin upstream
git remote add origin https://github.com/<username>/<username>.github.io.git
git push -u origin main

mise use -g pnpm   # corepack isn't bundled with Node 25+
pnpm install
pnpm dev           # http://localhost:4321
```

### 2. Deploy to GitHub Pages

Do this straight away. Once the site is live, every step after this goes out on its next push, so
you're always looking at the real thing. In the repo's **Settings → Pages**, set the source to
**GitHub Actions**, set `site.url` in `astro-paper.config.ts` to `https://<username>.github.io/`, and
add a workflow:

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

### 3. Turn `src/content` into an Obsidian vault

[Vault CMS](https://github.com/davidvkimball/vaultcms) is an open-source (MIT) project by David V.
Kimball that turns an Obsidian vault into a CMS for an Astro site. It does the heavy lifting here.
From the repo root, run the installer:

```bash
npx create-vaultcms
```

Then open `src/content` as a vault in Obsidian. The wizard detects the Astro theme and creates
content types for posts and pages.

![Vault CMS setup wizard](attachments/vault-cms-setup.png)

### 4. Personalise the config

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

Then clear out AstroPaper's demo posts, or they'll publish under your name. Delete them, or move
them out of `src/content/posts/` entirely (I parked mine in `src/content/_theme-docs/`). Moving them
into an `_` folder inside `posts/` doesn't hide them: see Gotchas.

### 5. (Optional) Swap Tags for Projects

I wanted tiles for what I'm working on, each with its own page collecting updates. Four parts:

- **The site:** I asked Claude to replace the Tags page with a Projects section. It added a
  `projects` collection, a tile grid at `/projects`, and a page per project that lists every post
  with `project: <name>` in its frontmatter. This post is the first update on
  [astro-ant](/projects/astro-ant/).
- **Tags move to the home page:** with Tags gone from the nav, Claude added a row of the 8
  most-used tags to the home page, above the posts, with post counts, plus a link to the full `/tags/` list. It's
  worked out at build time, so it costs visitors nothing.
- **Vault CMS:** in its settings I added a **Projects** content type, so a new project note comes
  with the right frontmatter (status, repo link, order).
- **Obsidian:** Vault CMS's Home view only had Pages and Posts. Add a view from the view dropdown,
  filter it to the `projects` folder, and switch its layout to **CMS** to get tiles. Or drop this
  into `_bases/Home.base`:

```yaml file="src/content/_bases/Home.base"
views:
  - type: cms # the tile layout
    name: Projects
    filters:
      and:
        - file.folder.startsWith("projects")
    sort:
      - property: order
        direction: ASC
    newNoteLocation: projects
```

![The Projects view in Obsidian](attachments/obsidian-projects-base.png)

### 6. (Optional) Add thumbnails

In Obsidian, the Posts tiles already use the first image in each note as a cover. The site
didn't, so I asked Claude to copy the rule: every post in a list now shows its first image as a
thumbnail. Posts without an image just don't get one.

- Nothing to set per post: no `cover` property, no extra step. Paste a screenshot near the top
  and that's your thumbnail, in Obsidian and on the site.
- Want a different one? Move that image up so it's first.
- Astro still optimises it, so a full-size screenshot turns into a small webp.

### 7. Write the About page from a CV

I gave Claude my CV as a PDF and asked it to pull the content into `src/content/pages/about.md`,
then loosen the tone: a first-person intro, a _Now_ section about what I'm up to, then skills,
experience and education. A CV is long, so Claude also gave the page the same contents sidebar
as posts on wide screens.

> [!WARNING] Strip the personal details
> A CV has your phone number and email on it. I left them out: the repo and the site are public.

### 8. Add templates for each kind of post

So every post has the same shape, there's an Obsidian template per type in
`src/content/_templates/` (turn on the core Templates plugin and point it there):

| Template      | For                  | Structure                                                   |
| ------------- | -------------------- | ----------------------------------------------------------- |
| **Build log** | things I built       | TL;DR table → Architecture → How to → Gotchas → What's next |
| **Opinion**   | takes on tech and AI | TL;DR callout → Context → The take → What I'd do            |
| **Project**   | a new project tile   | Intro → Stack → How it works → Status                       |

Vault CMS fills in the frontmatter; the template fills in the body. The same rules live in
`CLAUDE.md`, so Claude writes to the same structure.

### 9. Have some fun with the look

Now the fun part: make AstroPaper your own. I gave Claude a one-line brief, "make it look retro,
late 80s", and vibe coded the rest: typewriter fonts and cream paper by day, an amber CRT monitor by
night. Every image (like the one below) is framed in an old desktop window, with the alt text as the
title. That happens at build time, so the notes stay plain Markdown.

![Before and after: AstroPaper out of the box, then the retro restyle](attachments/before-after.png)

## Adding a post (day to day)

This is the whole point. Once it's set up, updating the site is:

1. **New note:** in Obsidian, click **New** in the Posts (or Projects) view. Vault CMS fills in the
   frontmatter.
2. **Template:** `Ctrl+P` → _Templates: Insert template_ → Build log or Opinion.
3. **Write it.** Paste screenshots straight into the note: Obsidian saves them to `attachments/`
   and links them for you. The first one becomes the thumbnail. When it's ready, untick `draft`.
4. **Push:**

   ```bash
   git add -A && git commit -m "content: new post" && git push
   ```

5. **Done.** GitHub Actions checks it, builds it and publishes it in a couple of minutes.

Where it shows up is all frontmatter, set from Obsidian's properties panel:

| Set this                    | And the post...                                                           |
| --------------------------- | ------------------------------------------------------------------------- |
| `featured: true`            | goes in **Featured** on the home page (every featured post, newest first) |
| `featured: false`           | goes in **Recent Posts**: the 4 newest (`posts.perIndex` in the config)   |
| `project: <name>`           | also appears as an update on that project's page                          |
| `draft: true`               | stays off the site                                                        |
| `pubDatetime` in the future | appears after the first build on or after that day                        |

Every published post is also listed at `/posts/` and under its tags.

> [!NOTE] Scheduled posts don't publish themselves
> The site only rebuilds on a push. For a post dated next week, push something on the day (or re-run
> the workflow in GitHub Actions) and it goes live.

## Gotchas

> [!WARNING] Underscore folders still publish
> The glob `**/[^_]*.md` skips `_file.md`, not files inside `_folder/`. To park drafts or docs, move
> them outside the collection folder.

> [!NOTE] Smaller ones
>
> - `corepack enable` fails on Node 25+: it's no longer bundled. Use `mise use -g pnpm`.
> - Live reload silently died: a watcher ignore pattern of `**/home/**` matched every file,
>   because the project lives under `/home/...`. Self-inflicted, but nothing errors.
> - Astro only logs a warning for a `reference()` to a missing entry. I throw in the page to fail
>   the build.
> - The first CI build failed fetching Google Fonts. A re-run fixed it.

## Working with Claude Code

I made the calls on content and design. Claude Code, running in a terminal next to VS Code and the
live preview, did the plumbing, checked each change with a build, and pushed back when I was about to
do something daft.

![VS Code, live preview and Claude Code side by side](attachments/workflow.png)

## What's next

- Updates on [algo-ant](/projects/algo-ant/), [agent-ant](/projects/agent-ant/) and
  [agent-ops](/projects/agent-ops/).
- More unsolicited opinions.

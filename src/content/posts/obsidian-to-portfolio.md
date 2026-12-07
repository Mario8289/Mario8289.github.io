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

Any theme from [astro.build/themes](https://astro.build/themes/) works: Vault CMS is built for Astro
sites in general. I picked AstroPaper because it's minimal, fast, and has search and dark mode built
in.

You need a GitHub account and an empty public repo called `<username>.github.io`, which gets you a
site at `https://<username>.github.io/` with no extra config. Clone the theme, point it at your
repo, and keep the original as `upstream`:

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

`pnpm dev` starts a local web server. Keep it running: every save, in your editor or in Obsidian,
reloads the page, so you see each change as you make it.

When AstroPaper ships an update, `git fetch upstream && git merge upstream/main` pulls it in. Or ask
Claude to do it on a branch, fix any conflicts, and check the build before you push.

### 2. Deploy to GitHub Pages

Do this straight away, so every step after it goes live on its next push. In the repo's
**Settings → Pages**, set the source to **GitHub Actions** and set `site.url` in
`astro-paper.config.ts`. Then add
[a workflow](https://github.com/Mario8289/Mario8289.github.io/blob/main/.github/workflows/deploy.yml)
that runs lint, format check and build, then deploys. A failing check means no deploy, so the live
site never breaks.

### 3. Turn `src/content` into an Obsidian vault

[Vault CMS](https://github.com/davidvkimball/vaultcms), an open-source (MIT) project by David V.
Kimball, turns an Obsidian vault into a CMS for an Astro site. From the repo root:

```bash
npx create-vaultcms
```

Then open `src/content` as a vault in Obsidian. The wizard detects the Astro theme and creates
content types for posts and pages.

![Vault CMS setup wizard](attachments/vault-cms-setup.png)

### 4. Personalise the config

From here on I was vibe coding: telling Claude what I wanted, watching the result on
`localhost:4321`, and pushing when it looked right.

Rather than read AstroPaper's _How to configure_ post cold, I pointed Claude at it and worked
through it setting by setting. Nearly everything is in one file:

```ts file="astro-paper.config.ts"
site: {
  url: "https://mario8289.github.io/",
  title: "Anthony Marriott",
  description: "Data, algos and agents: what I'm building and what I'm learning.",
  author: "Anthony Marriott",
  timezone: "Europe/London",
},
```

Beyond that, just the home page hero (`src/pages/index.astro`) and the favicon. Then clear out the
demo posts, or they'll publish under your name: delete them, or move them out of
`src/content/posts/` (an `_` folder inside it doesn't hide them, see Gotchas).

### 5. Swap the Tags page for a Projects page

I wanted tiles for what I'm working on, each with its own page collecting updates. Three parts:

- **The site:** Claude replaced the Tags page with a `projects` collection, a tile grid at
  `/projects`, and a page per project listing every post with `project: <name>` in its frontmatter.
  This post is the first update on [astro-ant](/projects/astro-ant/).
- **Vault CMS:** I added a **Projects** content type in its settings, so new project notes get the
  right frontmatter.
- **Obsidian:** add a view to the Home base from the view dropdown, filter it to the `projects`
  folder, and switch its layout to **CMS** for tiles.

![The Projects view in Obsidian](attachments/obsidian-projects-base.png)

> [!NOTE] Tags didn't disappear
> Claude added a row of the 8 most-used tags, with counts, above the posts on the home and Posts
> pages, plus a link to the full `/tags/` list.

### 6. Write the About page from a CV

I gave Claude my CV as a PDF and asked it to pull it into `src/content/pages/about.md` and loosen
the tone: a first-person intro, a _Now_ section, then skills, experience and education. It's long,
so the page got the same contents sidebar as posts.

> [!WARNING] Strip the personal details
> A CV has your phone number and email on it. I left them out: the repo and the site are public.

### 7. Add templates for each kind of post

One Obsidian template per type of post, in `src/content/_templates/` (turn on the core Templates
plugin and point it there):

| Template      | For                  | Structure                                                     |
| ------------- | -------------------- | ------------------------------------------------------------- |
| **Build log** | things I built       | Intro → TL;DR → Architecture → How to → Gotchas → What's next |
| **Opinion**   | takes on tech and AI | TL;DR callout → Context → The take → What I'd do              |
| **TIL**       | "today I learnt"     | Intro → Example → Why should you care → Watch out for → Links |
| **Project**   | a new project tile   | Intro → Stack → How it works → Status                         |

Vault CMS fills in the frontmatter, the template the body. The same rules, plus length limits, live
in `CLAUDE.md`, so Claude writes to the same structure.

### 8. Have some fun with the look

Now the fun part. I gave Claude a one-line brief, "make it look retro, late 80s", and let it run:
typewriter fonts and cream paper by day, an amber CRT monitor by night. Two extras, both automatic,
so the notes stay plain Markdown:

- **Thumbnails, like Obsidian:** Obsidian's Posts tiles use each note's first image as a cover, so
  the site does too: a small helper finds it, and the post list shows it through Astro's `<Image>`.
- **Images in retro windows:** every image sits in an old desktop window, titled with its alt text.
  Claude wrote a small rehype plugin (a step Astro runs while turning Markdown into HTML) that wraps
  each one. One import and one line in the config switch it on:

```ts file="astro.config.ts"
import { rehypeRetroWindow } from "./src/utils/rehypeRetroWindow"; // [!code ++]

// ...
      rehypePlugins: [
        rehypeHeadingIds,
        rehypeInlineToc,
        rehypeCallouts,
        rehypeTableWrapper,
        rehypeRetroWindow, // [!code ++]
      ],
```

> [!TIP]
> Obsidian pastes images with empty alt text: type a caption in the `![]` brackets for the title.

![Before and after: AstroPaper out of the box, then the retro restyle](attachments/before-after.png)

## Adding a post (day to day)

This is the whole point. Once it's set up, updating the site is:

1. **New note:** in Obsidian, click **New** in the Posts (or Projects) view. Vault CMS fills in the
   frontmatter.
2. **Template:** `Ctrl+P` → _Templates: Insert template_ → Build log, Opinion or TIL.
3. **Write it.** Paste screenshots straight into the note: Obsidian saves them to `attachments/`
   and links them for you. The first one becomes the thumbnail. When it's ready, untick `draft`.
4. **Push.** Optionally run `pnpm build` first: same checks as GitHub, caught before they block the
   deploy.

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

## Working with Claude Code

I made the calls on content and design. Claude Code, running in a terminal next to VS Code and the
live preview, did the plumbing, checked each change with a build, and pushed back when I was about to
do something daft.

I also had Claude write a `CLAUDE.md` in the repo root with the rules: post templates and length
limits, where images go, tag rules, no API keys in commits, check screenshots for personal data,
keep theme edits small, and commit only when I say so. Claude reads it every session, so later
changes stay in line without me repeating myself.

![VS Code, live preview and Claude Code side by side](attachments/workflow.png)

## What's next

- Updates on [algo-ant](/projects/algo-ant/), [agent-ant](/projects/agent-ant/) and
  [agent-ops](/projects/agent-ops/).
- More unsolicited opinions.

# CLAUDE.md

Personal portfolio and blog, forked from the [AstroPaper](https://github.com/satnaing/astro-paper)
Astro theme (v7.2.x). Theme updates are pulled from upstream, so keep our diffs to theme files small.

## Content authoring

- `src/content/` is an **Obsidian vault**, managed with **Vault CMS** ([vaultcms.org](https://vaultcms.org)).
- Vault CMS content types (folders + frontmatter templates) live in
  `src/content/.obsidian/plugins/astro-composer/data.json`. Keep them in sync with the schemas in
  `src/content.config.ts` — a template field the schema rejects breaks the build.
- Frontmatter must be plain YAML that Obsidian can edit. Templates write empty strings for unset
  fields, and authors may use wikilinks (`"[[slug]]"`); schemas must tolerate both where relevant.
- Loaders skip **files** starting with `_`, but not folders: a post in `posts/_foo/bar.md` is still
  published (the `_` segment is just dropped from the URL). To keep notes off the site, put them
  outside the collection folders, e.g. `src/content/_theme-docs/` (AstroPaper's demo posts).

## Collections

- `posts` — blog posts. Optional `project: <slug>` links a post to a project as an update.
- `pages` — standalone pages (e.g. `about`).
- `projects` — portfolio projects, shown as tiles at `/projects` with a page each at
  `/projects/<slug>` listing linked posts.

## Blog posts

Every post uses one of two structures; projects have a third. Templates live in `src/content/_templates/` (Obsidian core
Templates plugin: create the note with Vault CMS for the frontmatter, then "Templates: Insert template" for the body).
`src/content/posts/obsidian-to-portfolio.md` is the reference build log.

- **Build log** (things I built): intro (2–3 loose lines that make the whole point, key
  sentence in bold; most readers stop here) → `## TL;DR` (table: Goal, Timebox, then optional stack rows such as
  Framework, Content/Data, Hosting, Toolchain, then Result) → `## Architecture`
  → `## How to` (numbered `###` steps with code) → `## Gotchas` (callouts) → `## What's next`. Add a
  day-to-day usage section after How to when the thing has a routine workflow.
- **Opinion**: `## TL;DR` (one `[!TIP]` callout with the take) → `## Context` → `## The take` →
  `## What I'd do`.
- **Project** (`projects/` body, not a post): intro line → `## Stack` → `## How it works` (Mermaid)
  → `## Status`. Progress goes in posts linked with `project:`, not in the project page.

Conventions for both:

- **Diagrams: always Mermaid** (```` ```mermaid ````), never ASCII art or images of diagrams.
  Rendered client-side by `src/custom/BodyEnd.astro`; Obsidian renders them natively too.
- **Callouts:** Obsidian syntax, `> [!TIP]`, `> [!NOTE]`, `> [!WARNING] Title`.
- **Code:** fenced with a language; add `file="path"` for file excerpts; show fixes with
  `// [!code --]` / `// [!code ++]`.
- **Images:** inside the vault, in the `attachments/` folder next to the note
  (`src/content/posts/attachments/`), linked as `![alt](attachments/x.png)`. That's Obsidian's own
  paste behaviour (Vault CMS sets it in `.obsidian/app.json`), so it renders in Obsidian, shows as
  the tile cover, and Astro optimises it. Never link outside `src/content/` (Obsidian can't see it)
  and no `@/` alias. Give images descriptive names: `attachments/` is shared by all posts.
  Check every screenshot for personal data (phone, email, tokens, other sessions) before committing:
  the repo is public.
- **Voice:** first person, concise, bullets over paragraphs, light humour. British spelling.
- **Frontmatter:** set `project: <slug>` when the post is an update on a project. Add 3–5 lowercase,
  hyphenated `tags`, reusing existing ones where possible (check `/tags/`).

## Customisation rules

- Prefer new files, and the slots in `src/custom/`, over editing theme files.
- When a theme file must change, keep the edit minimal and say why in the commit message.
- Use the theme's Tailwind tokens (`text-accent`, `border-border`, `bg-muted`, ...) not new CSS.
- UI strings go in `src/i18n/types.ts` + `src/i18n/lang/en.ts`.

## Tooling

- Node is managed by **mise**. pnpm via `mise use -g pnpm` (corepack isn't bundled with Node 25+).
- `pnpm dev` — dev server at http://localhost:4321
- `pnpm build` — `astro check` + build + Pagefind index (search only works after a build)
- `pnpm lint`, `pnpm format`, `pnpm format:check`

## Git

- Don't commit Obsidian per-machine UI state (`.obsidian/workspace*.json`).
- Remotes: `origin` = `Mario8289/Mario8289.github.io` (my repo, public), `upstream` = `satnaing/astro-paper`.
  Pull theme updates with `git fetch upstream && git merge upstream/main`.
- Repo is **public**. Obsidian plugin `data.json` files (vault-cms, image-manager, obsidian42-brat,
  editing-toolbar) have API key / token fields, currently empty. Never commit them with a key in;
  check `git diff` on those files before committing.

## Deploy

- GitHub Pages at https://mario8289.github.io/ from repo `Mario8289/Mario8289.github.io`
  (renamed from `astro-ant`; the local folder is still `astro-ant`).
- `.github/workflows/deploy.yml` builds and deploys on every push to `main`. It runs lint,
  format check and the full build first, so a failing check blocks the deploy.
- Scheduled posts only appear after the next build on or after their date.

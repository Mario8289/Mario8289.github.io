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

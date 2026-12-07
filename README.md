# astro-ant

Personal portfolio and blog of Anthony Marriott: projects, plus unsolicited opinions on tech,
investing and AI.

Built with [Astro](https://astro.build/) on the [AstroPaper](https://github.com/satnaing/astro-paper)
theme. Content is written in [Obsidian](https://obsidian.md/) using [Vault CMS](https://vaultcms.org).

Live at **https://mario8289.github.io/**. Every push to `main` deploys via GitHub Actions.

## Running locally

Node is managed with [mise](https://mise.jdx.dev/).

```bash
mise use -g pnpm
pnpm install
pnpm dev        # http://localhost:4321
```

| Command        | What it does                                            |
| -------------- | ------------------------------------------------------- |
| `pnpm dev`     | Dev server with live reload                             |
| `pnpm build`   | Type check, build to `dist/`, build the Pagefind index  |
| `pnpm preview` | Serve the production build (search works here, not dev) |
| `pnpm lint`    | ESLint                                                  |
| `pnpm format`  | Prettier                                                |

## Writing content

Open `src/content/` as a vault in Obsidian. Vault CMS provides templates for each content type.

| Folder                     | Content                                                          |
| -------------------------- | ---------------------------------------------------------------- |
| `src/content/posts/`       | Blog posts. Add `project: <slug>` to list a post under a project |
| `src/content/projects/`    | One file per project, shown as a tile on `/projects`             |
| `src/content/pages/`       | Standalone pages (`about.md`)                                    |
| `src/content/_theme-docs/` | AstroPaper's original docs and demo posts, not published         |

Site settings (title, socials, share links) live in `astro-paper.config.ts`.

## Theme updates

```bash
git fetch upstream
git merge upstream/main
```

## License

MIT, as inherited from AstroPaper. See [LICENSE](LICENSE).

# ExtBeacon website

The company website for [ExtBeacon](https://extbeacon.com), a digital product studio. It's an interactive site with a real-time 3D hero, 3D device mockups, animated page transitions and light/dark themes.

## Stack

| Area                      | Choice                                                                         |
| ------------------------- | ------------------------------------------------------------------------------ |
| Framework                 | [Next.js 16](https://nextjs.org) App Router, every page statically prerendered |
| Language                  | TypeScript (strict)                                                            |
| Runtime / package manager | [Bun](https://bun.sh)                                                          |
| UI                        | React 19, CSS Modules (Lightning CSS) with PostCSS custom media                |
| 3D                        | [three.js](https://threejs.org), with Draco-compressed glTF models             |
| Motion                    | [Motion](https://motion.dev) and CSS animations                                |
| Content                   | MDX articles via `@next/mdx`                                                   |
| Validation                | [zod](https://zod.dev)                                                         |
| Lint / format             | [Biome](https://biomejs.dev)                                                   |
| Tests                     | `bun test`                                                                     |
| Hosting                   | [Vercel](https://vercel.com)                                                   |

## Getting started

You need Bun 1.3 or later.

```bash
bun install      # also copies the Draco decoder into public/draco
bun run dev      # http://localhost:3000
```

## Scripts

| Command             | What it does                         |
| ------------------- | ------------------------------------ |
| `bun run dev`       | Start the dev server                 |
| `bun run build`     | Production build                     |
| `bun run start`     | Serve the production build           |
| `bun run typecheck` | Generate route types, then run `tsc` |
| `bun run lint`      | Run Biome lint and format checks     |
| `bun run format`    | Apply Biome fixes and formatting     |
| `bun test`          | Run unit tests                       |

Run `typecheck`, `lint`, `test` and `build` before pushing.

## Project structure

```
src/
  app/            Routes, layouts, error pages, sitemap, robots, manifest, OG image
  features/       Page-level features (home, contact, articles)
  layouts/        Shared page shells (navbar, post, error, root styles)
  components/     Reusable UI building blocks (button, image, model, transition…)
  content/        MDX articles and their registry
  lib/            Framework-free logic (contact validation, posts, navigation state)
  hooks/          React hooks
  utils/          Small pure helpers (style, timecode, three.js cleanup…)
  styles/         Global CSS: layer order, reset, global rules, media queries
  assets/         Fonts and textures imported by code
  config.ts       Company details: name, tagline, email, social links
public/           Static files served as-is (3D models, Draco decoder, humans.txt)
scripts/          Install-time scripts
```

### Things to know

- **Company details and copy.** These live in `src/config.ts` and `src/features/home/content.ts`. Look for `COPY:` comments.
- **Themes.** The theme is stored in `localStorage` and applied by an inline script before first paint, so pages stay static with no theme flash.
- **CSS layers.** `src/styles/layers.css` must stay the first import in `app/layout.tsx`, because it sets the cascade layer order.
- **Shared keyframes.** Shared animations (`fade-in`, `reveal`) must be referenced from CSS modules as `var(--animFadeIn)` and `var(--animReveal)`. CSS modules scope bare animation names.
- **Articles.** Add an `.mdx` file and register it in `src/content/articles/index.ts`; see the README in that folder. The Articles nav link appears once one exists.
- **Contact form.** It validates on the server, but **email delivery isn't connected yet**: visitors are asked to email directly. To connect it, implement `sendContactMessage` in `src/lib/contact.ts`.
- **Security headers.** CSP, HSTS and the other security headers are set in `next.config.ts`.

## Deploying

The site deploys to Vercel with no extra configuration: import the repository, and Vercel detects Next.js and uses Bun from `bun.lock`. No environment variables are needed yet.

## Licensing notes

This project started from an open-source portfolio template (MIT, see `LICENSE`). The notice must stay while any of that code remains. Before launch, replace these items:

- `public/models/*.glb`: the device models come from the original template.
- `src/features/home/katakana.svg`: the decorative artwork comes from the original template.
- The textures in `src/assets/textures` are temporary placeholders.

Fonts: Montserrat is under the SIL Open Font License (`src/assets/fonts/Montserrat-OFL.txt`). IPA Gothic is under the IPA Font License; add its licence text to `src/assets/fonts` before launch.

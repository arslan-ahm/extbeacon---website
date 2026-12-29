# Sample content (remove before launch)

Placeholder content so the site is fully populated while real work is collected.

- Projects: `work/fieldnote`, `work/harbor`, `work/kiln`, `work/greenline`. Delete the folders and their lines in `work/index.ts`. Screens were rendered mock-ups, not client work. Each has `sample: true`, so the admin tags it "Sample" and counts it. `work/dropkiwi` is a real ExtBeacon product, not a sample.
- Articles: files marked `SAMPLE` in `articles/` and their lines in `articles/index.ts`.
- Database: `supabase/seed-sample.sql` (rows with `sample-` slugs) removes with the delete statements at its top.

With zero projects or articles, the Work and Articles pages and their nav links hide themselves.

## Showing your own products

Add a product like any project (in `src/content/work/` or in the admin at /supervise/projects) and set its **Client** to `ExtBeacon`. It then reads as "ExtBeacon, 2026" on the home page, the Work page and its own page, next to the client projects.

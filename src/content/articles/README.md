# Articles

1. Add one `<slug>.mdx` file per article. The slug must be lowercase and hyphenated, for example `shipping-faster.mdx`.
2. Register it in `index.ts`:

   ```ts
   export const articles = {
     'shipping-faster': () => import('./shipping-faster.mdx'),
   };
   ```

   `bun test` fails if the registry and the files on disk don't match.

Each article needs frontmatter:

```mdx
---
title: 'Article title'
abstract: One or two sentences shown on the articles page.
date: '2026-12-31'
banner: /static/<slug>-banner.jpg   # optional
featured: false                      # optional
---

Article body in Markdown / MDX.
```

The "Articles" link appears in the navigation once the first article is registered.

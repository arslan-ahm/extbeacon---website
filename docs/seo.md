# ExtBeacon SEO

This document tracks how the ExtBeacon site is made discoverable and how it shares on social platforms. It follows the same practices as the Big Eye SEO plan, adapted to what ExtBeacon actually is: a software company that builds software for clients and builds, publishes and sells products of its own.

**Rule:** only state facts the site can back up. No ratings, review counts, client names, prices, founder details or traffic promises unless they are real and the owner has added them.

## Site address

Every canonical link, the sitemap, robots, structured data and `llms.txt` use one address, resolved in `src/lib/site-url.ts`:

1. `NEXT_PUBLIC_SITE_URL`, set by the owner (use the custom domain once it is connected).
2. `VERCEL_PROJECT_PRODUCTION_URL`, which Vercel sets on every build (the `.vercel.app` address), so the site is correct before a domain exists.
3. `https://extbeacon.com`, with a build warning, when neither is set.

A wrong address hurts search: the sitemap and canonicals would point at a domain that does not serve the site.

## AI discovery

- `/llms.txt` (short index) and `/llms-full.txt` (services and process) are generated from the same content as the pages.
- `robots.txt`: AI search and answer bots are allowed (OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User). Model-training crawlers are blocked (GPTBot, ClaudeBot, Google-Extended, CCBot, Applebot-Extended, Bytespider). The lists live in `src/lib/ai-bots.ts`.

## Where things live

| Concern                                                     | File                                                     |
| ----------------------------------------------------------- | -------------------------------------------------------- |
| Per-page title, description, canonical, Open Graph, Twitter | `src/utils/meta.ts` (`pageMetadata`), used by every page |
| Site-wide defaults, verification                            | `src/app/layout.tsx`                                     |
| Structured data (JSON-LD) builders                          | `src/lib/schema.ts` (tested in `src/lib/schema.test.ts`) |
| Structured data script component                            | `src/components/json-ld/json-ld.tsx`                     |
| Sitemap                                                     | `src/app/sitemap.ts` (static pages, work, articles)      |
| Robots                                                      | `src/app/robots.ts`                                      |
| Social preview image (1200x630)                             | `src/app/opengraph-image.tsx`                            |
| Square logo and touch icon (512x512 PNG)                    | `src/app/apple-icon.tsx`                                 |
| Web app manifest                                            | `src/app/manifest.ts`                                    |
| Copy for the home page and its meta                         | `src/features/home/content.ts`                           |

## What is in place

### Meta tags

- Unique `<title>` per page, in the form `ExtBeacon | Page`. The home page reads `ExtBeacon | Software development and our own products`. Titles are kept under 60 characters.
- Unique meta description per page. The home description is 140 to 160 characters.
- Canonical URL on every indexable page (`alternates.canonical`).
- `og:locale` (`en_US`) on every page. Articles use `og:type` `article` with `article:published_time`.
- Twitter `summary_large_image` cards.
- `lang="en"` on the document. Author and creator set in the root metadata.
- Pages that should not be indexed (404) use `noindex`.
- Google Search Console verification is optional: set `GOOGLE_SITE_VERIFICATION` to the token from Search Console and it is emitted automatically. Nothing is set until the owner adds the token.

### Structured data (JSON-LD)

- **Organization** (sitewide): name, URL, logo (512x512 PNG at `/apple-icon`), description, email, and `sameAs` for the LinkedIn and GitHub profiles in `src/config.ts`.
- **WebSite** (sitewide): name, URL, language, publisher link to the Organization.
- **BlogPosting** (each article): headline, description, URL, publish date, banner image, author and publisher.
- **CreativeWork** (each project page): name, summary, year, creator.

Deliberately not added:

- `SoftwareApplication` and `aggregateRating`: ExtBeacon is not a downloadable app, and there are no real ratings. Adding them would be a false claim.
- `SearchAction`: the site has no search.
- `BreadcrumbList`: the owner chose not to add visible breadcrumbs yet. Markup should match what visitors see, so it waits until they exist.

### Technical SEO

- `robots.txt` allows all crawlers and points to the sitemap. No private routes exist yet, so nothing is disallowed.
- `sitemap.xml` lists the home page, Services, Research, About, Contact, and Work and Blog (articles) with their entries when they exist. Priorities run from 1.0 (home) down to 0.5 (articles).
- Each page has exactly one `<h1>`. Headings nest in order below it.
- Every image that carries information has descriptive alt text. Decorative images use empty alt.
- Pages are statically prerendered, so the text and structured data are in the first HTML response, not only after JavaScript runs.
- HSTS, `X-Content-Type-Options`, `Referrer-Policy` and a Content Security Policy are set in `next.config.ts`.
- The footer links to Work, Services, Research, About, Blog and Contact, but only when those sections have content (the same rule as the nav). This gives every inner page an internal link.

### Accessibility as an SEO signal

- Skip link to the main content.
- Visible focus states on links.
- Reduced-motion support for the 3D scenes and page transitions.

## Target keywords

These are the search phrases each page should naturally support in its headings and copy. They do not go into `<meta keywords>` (Google ignores it).

**Primary**

- software development company
- custom software development
- web and mobile app development
- software products

**Secondary**

- website development for businesses
- iOS and Android app development
- custom software platforms
- internal tools and dashboards
- real-time 3D web experiences

**Page to keyword map**

| Page     | Primary focus                                       |
| -------- | --------------------------------------------------- |
| Home     | software development company, our own products      |
| Services | web, mobile and software development                |
| About    | software company, who builds and sells our products |
| Research | how we research users, performance and the market   |
| Work     | client projects and our own software products       |
| Articles | articles on product design and development          |
| Contact  | hire a software company, ask about our products     |

## Checklist for a new page or article

- [ ] Unique title under 60 characters, using `pageMetadata`
- [ ] Unique description, 120 to 160 characters, with a clear next step
- [ ] Exactly one `<h1>` that names the topic
- [ ] Heading order: h1, then h2, then h3, with no skipped levels
- [ ] Descriptive alt text on every informative image
- [ ] Listed in `src/app/sitemap.ts` if it is a public page
- [ ] Internal links from a related page (nav, footer, or body copy)
- [ ] Structured data only for facts the page really states
- [ ] Run `bun run test` and `bun run build`

## Owner actions after launch (cannot be done from the code)

1. **Google Search Console:** verify the `extbeacon.com` property. Copy the verification token into `GOOGLE_SITE_VERIFICATION` in the hosting project (Vercel), then redeploy.
2. **Submit the sitemap:** `https://extbeacon.com/sitemap.xml` in Search Console, and in Bing Webmaster Tools.
3. **Canonical host:** in Vercel, make sure `extbeacon.com` and `www.extbeacon.com` redirect to one host, matching the canonical URLs.
4. **Check the social previews:** Facebook Sharing Debugger, X Card Validator, and LinkedIn Post Inspector, using the home URL and one article URL.
5. **Validate the structured data:** Google Rich Results Test and validator.schema.org, on the home page and one article.
6. **Measure:** in Search Console, watch impressions, clicks, average position, and Core Web Vitals. Changes take weeks to months to show. No ranking can be promised.

## Tools to check the build

- Google Search Console
- Google Rich Results Test
- PageSpeed Insights (Core Web Vitals: LCP under 2.5 s, INP under 200 ms, CLS under 0.1)
- Screaming Frog SEO Spider (crawl for broken links, missing titles, duplicates)
- Facebook Sharing Debugger, X Card Validator, LinkedIn Post Inspector

## Future opportunities

- [ ] Case studies in Work, once the owner has real, approved projects. Each one gives search engines a page with unique, specific text.
- [ ] Articles on services and process, targeting the secondary keywords.
- [ ] A visible breadcrumb trail on inner pages, then matching `BreadcrumbList` markup.
- [ ] Image sitemap entries for project screenshots.
- [ ] A FAQ section on Services, written from real client questions.
- [ ] Alternate-language tags, only if a second language is published.

---

Last updated: 2026-12-16
Maintained by: ExtBeacon team

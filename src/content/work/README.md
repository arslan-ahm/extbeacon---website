# Work (projects shown on the 3D devices)

Each project is a folder: `src/content/work/<slug>/`.

```
src/content/work/shopfront/
  project.ts
  screens/
    laptop.png    2560 × 1600
    tablet.png    2360 × 1640 (landscape) or 1640 × 2360 (portrait)
    phone.png     1290 × 2796
```

- Screens are full-screen captures with **no device frame**. Phone captures include the real iOS or Android status bar.
- Each device is optional, but a project needs at least one.
- An optional muted loop of the screen (MP4, under 6 seconds) goes in `public/work/<slug>/<device>.mp4`.
- The aspect ratio must match within 1%, or the build fails.

`project.ts`:

```ts
import type { ProjectInput } from '~/lib/work';
import laptop from './screens/laptop.png';
import phone from './screens/phone.png';

export default {
  slug: 'shopfront',
  title: 'Shopfront',
  client: 'Client name',
  year: 2026,
  summary: 'One or two sentences, 25 words at most.',
  services: ['Product design', 'Web app'],
  platforms: ['Web', 'iOS'],
  url: 'https://example.com',
  featured: true,
  order: 1,
  devices: {
    laptop: { image: laptop, alt: 'The Shopfront dashboard showing weekly orders' },
    phone: {
      image: phone,
      video: '/work/shopfront/phone.mp4',
      alt: 'The Shopfront app checkout',
    },
  },
} satisfies ProjectInput;
```

Then add it to `index.ts`. The "Work" navigation link and the home page work story appear once the first project is registered.

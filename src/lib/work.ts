import { z } from 'zod';
import { isValidSlug } from './posts';

/**
 * Screen sizes the devices are built for (pixels, no device frame). A capture must
 * match the aspect ratio within 1% so it fills the 3D screen without stretching.
 */
export const SCREEN_SPECS = {
  laptop: { width: 2560, height: 1600 },
  tabletLandscape: { width: 2360, height: 1640 },
  tabletPortrait: { width: 1640, height: 2360 },
  phone: { width: 1290, height: 2796 },
} as const;

export type DeviceKind = 'laptop' | 'tablet' | 'phone';

const ASPECT_TOLERANCE = 0.01;

/** True when `width / height` is within 1% of the spec's aspect ratio. */
export function matchesAspect(
  size: { width: number; height: number },
  spec: { width: number; height: number }
): boolean {
  if (size.width <= 0 || size.height <= 0) return false;
  const actual = size.width / size.height;
  const expected = spec.width / spec.height;
  return Math.abs(actual - expected) / expected <= ASPECT_TOLERANCE;
}

/** Which spec a device capture must match. Tablets may be landscape or portrait. */
export function screenFits(kind: DeviceKind, size: { width: number; height: number }) {
  if (kind === 'laptop') return matchesAspect(size, SCREEN_SPECS.laptop);
  if (kind === 'phone') return matchesAspect(size, SCREEN_SPECS.phone);
  return (
    matchesAspect(size, SCREEN_SPECS.tabletLandscape) ||
    matchesAspect(size, SCREEN_SPECS.tabletPortrait)
  );
}

/** A statically imported image: Next.js gives us its real pixel size at build time. */
const staticImage = z.object({
  src: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

const screen = (kind: DeviceKind) =>
  z
    .object({
      image: staticImage,
      /** Optional muted loop under /public, for example /work/<slug>/laptop.mp4 */
      video: z
        .string()
        .regex(/^\/work\/[a-z0-9-]+\/[a-z0-9-]+\.(mp4|webm)$/)
        .optional(),
      alt: z.string().trim().min(8, 'Describe what the screen shows'),
    })
    .refine(value => screenFits(kind, value.image), {
      message: `Screen image has the wrong aspect ratio for a ${kind}`,
      path: ['image'],
    });

/** A link that opens a web page: http or https only, never javascript: or data: */
const webUrl = z
  .url()
  .refine(value => /^https?:\/\//i.test(value), 'Use an http or https address');

/**
 * The small interactive simulator shown on the project's devices: a list of items the
 * visitor can open and complete. It is sample behaviour, not the real tool.
 */
export const demoSchema = z
  .object({
    app: z.string().trim().min(1),
    /** Accent colour of the simulated app, #RRGGBB */
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    dark: z.boolean().default(false),
    /** Plural noun for what the list holds, e.g. "jobs" */
    unit: z.string().trim().min(1),
    headline: z.string().trim().min(1),
    items: z
      .array(
        z.object({
          title: z.string().trim().min(1),
          subtitle: z.string().trim().min(1),
          time: z.string().trim().min(1),
          status: z.string().trim().min(1),
        })
      )
      .min(3)
      .max(6),
    action: z.string().trim().min(1),
    doneLabel: z.string().trim().min(1),
    tabs: z.array(z.string().trim().min(1)).min(3).max(4),
    /** Copy for the two "inside the tool" chapters */
    story: z.object({
      desktop: z.object({ title: z.string().min(1), text: z.string().min(1) }),
      mobile: z.object({ title: z.string().min(1), text: z.string().min(1) }),
    }),
  })
  .strict();

export type Demo = z.output<typeof demoSchema>;

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export const projectSchema = z
  .object({
    slug: z.string().refine(isValidSlug, 'Slug must be lowercase kebab-case'),
    title: z.string().trim().min(1),
    client: z.string().trim().min(1),
    year: z.number().int().min(2000).max(2100),
    summary: z
      .string()
      .trim()
      .min(1)
      .refine(text => wordCount(text) <= 25, 'Keep the summary to 25 words or fewer'),
    services: z.array(z.string().trim().min(1)).min(1),
    platforms: z.array(z.enum(['Web', 'iOS', 'Android', 'Desktop', 'Cloud'])).min(1),
    url: z.url().optional(),
    /** Where to get the tool; any subset */
    links: z
      .object({
        web: webUrl.optional(),
        ios: webUrl.optional(),
        android: webUrl.optional(),
      })
      .strict()
      .optional(),
    demo: demoSchema.optional(),
    featured: z.boolean().default(false),
    /** Placeholder content to replace before launch; shown as "Sample" in the admin */
    sample: z.boolean().default(false),
    order: z.number().int(),
    devices: z
      .object({
        laptop: screen('laptop').optional(),
        tablet: screen('tablet').optional(),
        phone: screen('phone').optional(),
      })
      .refine(d => d.laptop || d.tablet || d.phone, 'Add at least one device screen'),
  })
  .strict();

export type ProjectInput = z.input<typeof projectSchema>;
export type Project = z.output<typeof projectSchema>;

/**
 * Validate every project and return them in display order. Throws with every
 * problem listed, so a bad entry fails the build instead of shipping.
 */
export function parseProjects(inputs: readonly unknown[]): Project[] {
  const problems: string[] = [];
  const projects: Project[] = [];

  inputs.forEach((input, index) => {
    const result = projectSchema.safeParse(input);
    if (result.success) {
      projects.push(result.data);
      return;
    }
    const name =
      typeof input === 'object' && input && 'slug' in input
        ? String((input as { slug: unknown }).slug)
        : `#${index}`;
    for (const issue of result.error.issues) {
      problems.push(`${name}: ${issue.path.join('.') || '(root)'}: ${issue.message}`);
    }
  });

  const seen = new Set<string>();
  for (const project of projects) {
    if (seen.has(project.slug)) problems.push(`${project.slug}: duplicate slug`);
    seen.add(project.slug);
  }

  if (problems.length) {
    throw new Error(`Invalid work entries:\n${problems.join('\n')}`);
  }

  return projects.sort((a, b) => a.order - b.order);
}

/** The order a project's devices are shown in. */
export const DEVICE_ORDER: readonly DeviceKind[] = ['laptop', 'tablet', 'phone'];

export type ProjectScreen = NonNullable<Project['devices'][DeviceKind]>;

/** Every device a project has a screen for, in display order. */
export function projectScreens(
  project: Project
): { device: DeviceKind; screen: ProjectScreen }[] {
  return DEVICE_ORDER.flatMap(device => {
    const screen = project.devices[device];
    return screen ? [{ device, screen }] : [];
  });
}

/** The project after `slug` in display order, wrapping round; none when it is the only one. */
export function nextProject(list: readonly Project[], slug: string): Project | undefined {
  const index = list.findIndex(project => project.slug === slug);
  if (index === -1 || list.length < 2) return undefined;
  return list[(index + 1) % list.length];
}

import { describe, expect, test } from 'bun:test';
import {
  matchesAspect,
  nextProject,
  parseProjects,
  projectScreens,
  SCREEN_SPECS,
  screenFits,
} from './work';

const img = (width: number, height: number) => ({
  src: '/_next/static/x.png',
  width,
  height,
});

const valid = (overrides: Record<string, unknown> = {}) => ({
  slug: 'shopfront',
  title: 'Shopfront',
  client: 'Northwind Grocers',
  year: 2026,
  summary: 'A faster way for local grocers to take orders online.',
  services: ['Product design', 'Web app'],
  platforms: ['Web'],
  order: 1,
  devices: {
    laptop: {
      image: img(2560, 1600),
      alt: 'The order dashboard with this week’s orders',
    },
  },
  ...overrides,
});

describe('matchesAspect', () => {
  test('accepts the exact spec and scaled copies', () => {
    expect(matchesAspect({ width: 2560, height: 1600 }, SCREEN_SPECS.laptop)).toBe(true);
    expect(matchesAspect({ width: 1280, height: 800 }, SCREEN_SPECS.laptop)).toBe(true);
  });

  test('accepts within 1% and rejects beyond it', () => {
    // 1.6 * 1.009 = 1.6144 -> inside; 1.6 * 1.02 -> outside
    expect(matchesAspect({ width: 16144, height: 10000 }, SCREEN_SPECS.laptop)).toBe(
      true
    );
    expect(matchesAspect({ width: 16320, height: 10000 }, SCREEN_SPECS.laptop)).toBe(
      false
    );
  });

  test('rejects zero and negative sizes', () => {
    expect(matchesAspect({ width: 0, height: 1600 }, SCREEN_SPECS.laptop)).toBe(false);
    expect(matchesAspect({ width: 2560, height: 0 }, SCREEN_SPECS.laptop)).toBe(false);
    expect(matchesAspect({ width: -2560, height: 1600 }, SCREEN_SPECS.laptop)).toBe(
      false
    );
  });
});

describe('screenFits', () => {
  test('tablets fit landscape or portrait', () => {
    expect(screenFits('tablet', { width: 2360, height: 1640 })).toBe(true);
    expect(screenFits('tablet', { width: 1640, height: 2360 })).toBe(true);
    expect(screenFits('tablet', { width: 2560, height: 1600 })).toBe(false);
  });

  test('a phone capture does not fit a laptop and the reverse', () => {
    expect(screenFits('phone', { width: 1290, height: 2796 })).toBe(true);
    expect(screenFits('laptop', { width: 1290, height: 2796 })).toBe(false);
    expect(screenFits('phone', { width: 2560, height: 1600 })).toBe(false);
    // A landscape phone capture is rejected rather than squashed
    expect(screenFits('phone', { width: 2796, height: 1290 })).toBe(false);
  });
});

describe('parseProjects', () => {
  test('accepts a valid project and defaults featured to false', () => {
    const [project] = parseProjects([valid()]);
    expect(project?.slug).toBe('shopfront');
    expect(project?.featured).toBe(false);
  });

  test('sorts by order', () => {
    const result = parseProjects([
      valid({ slug: 'b', order: 2 }),
      valid({ slug: 'a', order: 1 }),
      valid({ slug: 'c', order: 3 }),
    ]);
    expect(result.map(p => p.slug)).toEqual(['a', 'b', 'c']);
  });

  test('an empty list is valid', () => {
    expect(parseProjects([])).toEqual([]);
  });

  test('rejects a screen with the wrong aspect ratio, naming the project and path', () => {
    expect(() =>
      parseProjects([
        valid({
          devices: { laptop: { image: img(1920, 1080), alt: 'A wide dashboard' } },
        }),
      ])
    ).toThrow('shopfront: devices.laptop.image: Screen image has the wrong aspect ratio');
  });

  test('rejects a missing or too-short alt text', () => {
    expect(() =>
      parseProjects([valid({ devices: { phone: { image: img(1290, 2796), alt: '' } } })])
    ).toThrow('devices.phone.alt');
    expect(() =>
      parseProjects([valid({ devices: { phone: { image: img(1290, 2796) } } })])
    ).toThrow('devices.phone.alt');
  });

  test('rejects a project with no device screens', () => {
    expect(() => parseProjects([valid({ devices: {} })])).toThrow(
      'Add at least one device'
    );
  });

  test('rejects unsafe slugs, long summaries, unknown keys and duplicates', () => {
    expect(() => parseProjects([valid({ slug: '../etc' })])).toThrow('kebab-case');
    expect(() =>
      parseProjects([
        valid({ summary: Array.from({ length: 26 }, () => 'word').join(' ') }),
      ])
    ).toThrow('25 words');
    expect(() => parseProjects([valid({ tagline: 'extra' })])).toThrow();
    expect(() => parseProjects([valid(), valid({ order: 2 })])).toThrow('duplicate slug');
  });

  test('rejects video paths outside /work and non-video files', () => {
    const phone = (video: string) => ({
      devices: { phone: { image: img(1290, 2796), video, alt: 'The checkout screen' } },
    });
    expect(() =>
      parseProjects([valid(phone('/work/shopfront/phone.mp4'))])
    ).not.toThrow();
    expect(() => parseProjects([valid(phone('https://evil.example/x.mp4'))])).toThrow();
    expect(() => parseProjects([valid(phone('/work/shopfront/phone.gif'))])).toThrow();
    expect(() => parseProjects([valid(phone('/work/../secret.mp4'))])).toThrow();
  });

  test('lists every problem across entries, not just the first', () => {
    try {
      parseProjects([
        valid({ slug: 'one', year: 1990 }),
        valid({ slug: 'two', title: '' }),
      ]);
      throw new Error('expected a throw');
    } catch (error) {
      const message = (error as Error).message;
      expect(message).toContain('one: year');
      expect(message).toContain('two: title');
    }
  });
});

describe('projectScreens', () => {
  test('lists the captured devices in laptop, tablet, phone order', () => {
    const [project] = parseProjects([
      valid({
        devices: {
          phone: { image: img(1290, 2796), alt: 'The checkout on a phone' },
          laptop: { image: img(2560, 1600), alt: 'The order dashboard view' },
        },
      }),
    ]);
    if (!project) throw new Error('fixture did not parse');
    expect(projectScreens(project).map(s => s.device)).toEqual(['laptop', 'phone']);
    expect(projectScreens(project)[1]?.screen.alt).toBe('The checkout on a phone');
  });
});

describe('nextProject', () => {
  const list = parseProjects([
    valid({ slug: 'a', order: 1 }),
    valid({ slug: 'b', order: 2 }),
    valid({ slug: 'c', order: 3 }),
  ]);

  test('returns the following project and wraps from the last to the first', () => {
    expect(nextProject(list, 'a')?.slug).toBe('b');
    expect(nextProject(list, 'c')?.slug).toBe('a');
  });

  test('returns nothing for a single project or an unknown slug', () => {
    expect(nextProject(list.slice(0, 1), 'a')).toBeUndefined();
    expect(nextProject(list, 'missing')).toBeUndefined();
    expect(nextProject([], 'a')).toBeUndefined();
  });
});

describe('tool links', () => {
  test('accepts web addresses and refuses other schemes', () => {
    expect(() =>
      parseProjects([valid({ links: { web: 'https://tool.example.com/app' } })])
    ).not.toThrow();
    expect(() =>
      parseProjects([valid({ links: { web: 'javascript:alert(1)' } })])
    ).toThrow();
    expect(() =>
      parseProjects([valid({ links: { ios: 'data:text/html,hi' } })])
    ).toThrow();
  });
});

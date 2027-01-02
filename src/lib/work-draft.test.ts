import { describe, expect, test } from 'bun:test';
import type { Project } from './work';
import {
  applyDraft,
  draftFragment,
  draftOf,
  draftProblems,
  draftSchema,
  quote,
  safeUrl,
  splitList,
} from './work-draft';

// A hand-written project: the tests do not read the site's real content
const screen = {
  image: { src: '/x.webp', width: 2560, height: 1600 },
  alt: 'A screen',
};
const kiwi = {
  slug: 'dropkiwi',
  title: 'DropKiwi',
  client: 'ExtBeacon',
  year: 2026,
  summary: 'Send files between devices.',
  services: ['Product design', 'Web app'],
  platforms: ['Web'],
  url: 'https://dropkiwi.vercel.app',
  links: { web: 'https://dropkiwi.vercel.app' },
  featured: true,
  sample: false,
  order: 0,
  devices: { laptop: screen },
  demo: {
    app: 'DropKiwi',
    accent: '#6B4DF2',
    dark: false,
    unit: 'transfers',
    headline: 'Send',
    items: [],
    action: 'Send',
    doneLabel: 'Sent',
    tabs: ['Send', 'Nearby', 'Receive'],
    story: {
      desktop: { title: 'On a computer', text: 'Drag a file in.' },
      mobile: { title: 'On a phone', text: 'Pick a photo.' },
    },
  },
} as unknown as Project;
const base = draftOf(kiwi);

describe('draftOf', () => {
  test('mirrors the project, with empty strings for missing links', () => {
    expect(base.title).toBe('DropKiwi');
    expect(base.links).toEqual({
      web: 'https://dropkiwi.vercel.app',
      ios: '',
      android: '',
    });
    expect(base.story?.desktop.title).toBe(kiwi.demo?.story.desktop.title ?? '');
  });

  test('is valid for the preview message schema', () => {
    expect(draftSchema.safeParse(base).success).toBe(true);
  });

  test('copies lists so editing the draft cannot change the project', () => {
    base.services.push('x');
    expect(kiwi.services).not.toContain('x');
    base.services.pop();
  });
});

describe('draftSchema', () => {
  test('rejects unknown fields, bad platforms and oversize text', () => {
    expect(draftSchema.safeParse({ ...base, extra: 1 }).success).toBe(false);
    expect(draftSchema.safeParse({ ...base, platforms: ['Fridge'] }).success).toBe(false);
    expect(draftSchema.safeParse({ ...base, title: 'x'.repeat(121) }).success).toBe(
      false
    );
    expect(draftSchema.safeParse({ ...base, year: 'now' }).success).toBe(false);
    expect(draftSchema.safeParse(null).success).toBe(false);
  });
});

describe('applyDraft', () => {
  test('an unchanged draft gives the same text content', () => {
    const merged = applyDraft(kiwi, base);
    expect(merged.title).toBe(kiwi.title);
    expect(merged.summary).toBe(kiwi.summary);
    expect(merged.links).toEqual(kiwi.links);
    expect(merged.demo?.story).toEqual(kiwi.demo?.story);
  });

  test('lays edited text over the project and keeps the screens', () => {
    const merged = applyDraft(kiwi, {
      ...base,
      title: 'DropKiwi 2',
      year: 2027,
      services: ['A', 'B'],
      platforms: ['Web', 'Android'],
    });
    expect(merged.title).toBe('DropKiwi 2');
    expect(merged.year).toBe(2027);
    expect(merged.services).toEqual(['A', 'B']);
    expect(merged.platforms).toEqual(['Web', 'Android']);
    expect(merged.devices).toBe(kiwi.devices);
  });

  test('falls back to the saved text while a required field is empty', () => {
    const merged = applyDraft(kiwi, { ...base, title: '   ', summary: '', client: '' });
    expect(merged.title).toBe(kiwi.title);
    expect(merged.summary).toBe(kiwi.summary);
    expect(merged.client).toBe(kiwi.client);
  });

  test('removes the url and links when they are cleared', () => {
    const merged = applyDraft(kiwi, {
      ...base,
      url: '',
      links: { web: '', ios: '', android: '' },
    });
    expect(merged.url).toBeUndefined();
    expect(merged.links).toBeUndefined();
  });

  test('drops addresses that are not http or https', () => {
    const merged = applyDraft(kiwi, {
      ...base,
      url: 'javascript:alert(1)',
      links: {
        web: 'data:text/html,x',
        ios: 'ftp://x.com',
        android: 'https://play.google.com/x',
      },
    });
    expect(merged.url).toBeUndefined();
    expect(merged.links).toEqual({ android: 'https://play.google.com/x' });
  });

  test('uses edited story text, and the saved text when a field is blank', () => {
    const story = base.story;
    if (!story) throw new Error('fixture has no story');
    const merged = applyDraft(kiwi, {
      ...base,
      story: {
        desktop: { title: 'New title', text: '' },
        mobile: story.mobile,
      },
    });
    expect(merged.demo?.story.desktop.title).toBe('New title');
    expect(merged.demo?.story.desktop.text).toBe(kiwi.demo?.story.desktop.text ?? '');
  });

  test('keeps the same demo object unless the story text changed', () => {
    expect(applyDraft(kiwi, base).demo).toBe(kiwi.demo);
    expect(applyDraft(kiwi, { ...base, title: 'Other', year: 2030 }).demo).toBe(
      kiwi.demo
    );
    const story = base.story;
    if (!story) throw new Error('fixture has no story');
    const edited = applyDraft(kiwi, {
      ...base,
      story: { ...story, mobile: { ...story.mobile, title: 'Changed' } },
    });
    expect(edited.demo).not.toBe(kiwi.demo);
    expect(edited.demo?.story.mobile.title).toBe('Changed');
  });

  test('does not modify the project it was given', () => {
    const before = JSON.stringify({ ...kiwi, devices: undefined });
    applyDraft(kiwi, {
      ...base,
      title: 'Changed',
      links: { web: '', ios: '', android: '' },
    });
    expect(JSON.stringify({ ...kiwi, devices: undefined })).toBe(before);
  });
});

describe('helpers', () => {
  test('safeUrl accepts only http(s) without spaces', () => {
    expect(safeUrl(' https://a.com/x ')).toBe('https://a.com/x');
    expect(safeUrl('http://a.com')).toBe('http://a.com');
    for (const bad of ['', 'a.com', 'javascript:1', 'https://a b.com', 'mailto:a@b.c'])
      expect(safeUrl(bad)).toBeUndefined();
  });

  test('splitList trims and drops empty items', () => {
    expect(splitList(' a ,, b , ')).toEqual(['a', 'b']);
    expect(splitList('')).toEqual([]);
  });

  test('quote escapes quotes, backslashes and new lines', () => {
    expect(quote("it's")).toBe("'it\\'s'");
    expect(quote('a\\b')).toBe("'a\\\\b'");
    expect(quote('a\nb')).toBe("'a\\nb'");
  });
});

describe('draftFragment', () => {
  test('is empty when nothing changed', () => {
    expect(draftFragment(base, structuredClone(base))).toBe('');
  });

  test('lists only the fields that changed, as TypeScript lines', () => {
    const fragment = draftFragment(base, {
      ...base,
      title: "Drop's Kiwi",
      year: 2027,
      platforms: ['Web', 'Android'],
    });
    expect(fragment).toBe(
      ["title: 'Drop\\'s Kiwi',", 'year: 2027,', "platforms: ['Web', 'Android'],"].join(
        '\n'
      )
    );
  });

  test('writes the summary on its own line so long text stays readable', () => {
    expect(draftFragment(base, { ...base, summary: 'Short.' })).toBe(
      "summary:\n  'Short.',"
    );
  });

  test('writes added links, and says what to remove when they are cleared', () => {
    const added = draftFragment(base, {
      ...base,
      links: { ...base.links, android: 'https://play.google.com/x' },
    });
    expect(added).toContain('links: {');
    expect(added).toContain("  web: 'https://dropkiwi.vercel.app',");
    expect(added).toContain("  android: 'https://play.google.com/x',");

    const cleared = draftFragment(base, {
      ...base,
      links: { web: '', ios: '', android: '' },
    });
    expect(cleared).toBe('// remove the links block');
    expect(draftFragment(base, { ...base, url: '' })).toBe('// remove the url line');
  });

  test('writes the story block when its text changed', () => {
    const story = base.story;
    if (!story) throw new Error('fixture has no story');
    const fragment = draftFragment(base, {
      ...base,
      story: { ...story, mobile: { title: 'On the go', text: 'Quick.' } },
    });
    expect(fragment).toContain('// inside demo:');
    expect(fragment).toContain("mobile: { title: 'On the go', text: 'Quick.' },");
  });
});

describe('draftFragment with unusable addresses', () => {
  test('leaves a malformed address out instead of writing it into the file', () => {
    const fragment = draftFragment(base, {
      ...base,
      url: 'not a link',
      links: { ...base.links, android: 'javascript:alert(1)' },
    });
    expect(fragment).toBe('// remove the url line');
    expect(fragment).not.toContain('javascript');
  });
});

describe('draftProblems', () => {
  test('is empty for the saved project', () => {
    expect(draftProblems(base)).toEqual([]);
  });

  test('names each thing that would be rejected', () => {
    const problems = draftProblems({
      ...base,
      summary: Array(26).fill('word').join(' '),
      services: [],
      platforms: [],
      url: 'nope',
    });
    expect(problems).toHaveLength(4);
    expect(problems[0]).toContain('26 words');
  });

  test('allows exactly 25 words', () => {
    expect(draftProblems({ ...base, summary: Array(25).fill('w').join(' ') })).toEqual(
      []
    );
  });
});

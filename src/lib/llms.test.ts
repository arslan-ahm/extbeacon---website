import { describe, expect, test } from 'bun:test';
import { buildLlmsFullTxt, buildLlmsTxt, type LlmsInput } from './llms';

const input: LlmsInput = {
  summary: 'A software company.',
  projects: [
    {
      title: 'DropKiwi',
      path: '/work/dropkiwi',
      summary: 'Send files between devices.',
      platforms: ['Web'],
      liveUrl: 'https://dropkiwi.vercel.app',
    },
  ],
  pages: [{ title: 'Home', path: '/', description: 'Start here.' }],
  articles: [],
};

describe('buildLlmsTxt', () => {
  test('starts with the name and summary, in llms.txt form', () => {
    const txt = buildLlmsTxt(input);
    expect(txt.startsWith('# ExtBeacon\n\n> A software company.')).toBe(true);
  });

  test('describes a company that publishes its own products and offers no project work', () => {
    const txt = buildLlmsTxt(input).toLowerCase();
    expect(txt).toContain('its own software products');
    for (const word of ['hire', 'for clients', 'start a project', 'services'])
      expect(txt).not.toContain(word);
  });

  test('links each project to its page on the site', () => {
    expect(buildLlmsTxt(input)).toContain(
      '- [DropKiwi](https://extbeacon.com/work/dropkiwi): Send files between devices.'
    );
  });

  test('leaves out the Projects section when there are none', () => {
    expect(buildLlmsTxt({ ...input, projects: [] })).not.toContain('## Projects');
  });

  test('omits the Blog section when there are no articles', () => {
    expect(buildLlmsTxt(input)).not.toContain('## Blog');
  });

  test('lists articles under Blog when they exist', () => {
    const txt = buildLlmsTxt({
      ...input,
      articles: [
        {
          title: 'Shipping',
          path: '/articles/shipping',
          abstract: 'Small steps.',
          date: '2026-12-31',
        },
      ],
    });
    expect(txt).toContain('## Blog');
    expect(txt).toContain(
      '- [Shipping](https://extbeacon.com/articles/shipping): Small steps.'
    );
  });
});

describe('buildLlmsFullTxt', () => {
  test('includes each project with its platforms, page and live address', () => {
    const txt = buildLlmsFullTxt(input);
    expect(txt).toContain('### DropKiwi');
    expect(txt).toContain('- Platforms: Web');
    expect(txt).toContain('- Page: https://extbeacon.com/work/dropkiwi');
    expect(txt).toContain('- Live: https://dropkiwi.vercel.app');
  });

  test('omits the live line when a project has no public address', () => {
    const txt = buildLlmsFullTxt({
      ...input,
      projects: [
        { ...(input.projects[0] as LlmsInput['projects'][number]), liveUrl: undefined },
      ],
    });
    expect(txt).not.toContain('- Live:');
  });

  test('states no ratings, reviews or prices', () => {
    const txt = buildLlmsFullTxt(input).toLowerCase();
    for (const word of ['rating', 'review', 'price', 'founded'])
      expect(txt).not.toContain(word);
  });
});

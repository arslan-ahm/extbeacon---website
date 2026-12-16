import { describe, expect, test } from 'bun:test';
import { buildLlmsFullTxt, buildLlmsTxt, type LlmsInput } from './llms';

const input: LlmsInput = {
  summary: 'A digital product studio.',
  services: [
    { id: 'web', title: 'Websites', description: 'Sites.', points: ['Marketing sites'] },
  ],
  process: [{ title: 'Discover', description: 'We learn the business.' }],
  pages: [{ title: 'Home', path: '/', description: 'Start here.' }],
  articles: [],
};

describe('buildLlmsTxt', () => {
  test('starts with the name and summary, in llms.txt form', () => {
    const txt = buildLlmsTxt(input);
    expect(txt.startsWith('# ExtBeacon\n\n> A digital product studio.')).toBe(true);
  });

  test('links each service to its real section id on the Services page', () => {
    expect(buildLlmsTxt(input)).toContain(
      '- [Websites](https://extbeacon.com/services#web): Sites.'
    );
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
  test('includes service points and process steps', () => {
    const txt = buildLlmsFullTxt(input);
    expect(txt).toContain('### Websites');
    expect(txt).toContain('- Marketing sites');
    expect(txt).toContain('- Discover: We learn the business.');
  });

  test('states no ratings, reviews or prices', () => {
    const txt = buildLlmsFullTxt(input).toLowerCase();
    for (const word of ['rating', 'review', 'price', 'founded'])
      expect(txt).not.toContain(word);
  });
});

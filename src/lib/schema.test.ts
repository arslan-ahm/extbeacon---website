import { describe, expect, test } from 'bun:test';
import { config } from '~/config';
import {
  blogPostingJsonLd,
  LOGO_URL,
  organizationJsonLd,
  serializeJsonLd,
  servicesItemListJsonLd,
  websiteJsonLd,
} from './schema';

describe('serializeJsonLd', () => {
  test('escapes < so no string can close the script tag', () => {
    const out = serializeJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(out).not.toContain('<');
    expect(out).toContain('\\u003c/script>');
  });

  test('round-trips to the same data', () => {
    const data = { '@type': 'Thing', name: 'A & B <C>', n: 3 };
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });
});

describe('organizationJsonLd', () => {
  test('describes the company with only facts the site already states', () => {
    const org = organizationJsonLd();
    expect(org).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${config.url}/#organization`,
      name: 'ExtBeacon',
      url: 'https://extbeacon.com',
      logo: { '@type': 'ImageObject', url: 'https://extbeacon.com/apple-icon' },
      description: expect.any(String),
      email: 'hello@extbeacon.com',
      sameAs: [config.social.linkedin, config.social.github],
    });
  });

  test('never emits invented ratings, reviews, founders or prices', () => {
    const json = JSON.stringify(organizationJsonLd());
    for (const banned of ['aggregateRating', 'review', 'founder', 'offers', 'price']) {
      expect(json).not.toContain(banned);
    }
  });

  test('logo is an absolute https URL on the site', () => {
    expect(LOGO_URL.startsWith('https://extbeacon.com/')).toBe(true);
  });
});

describe('websiteJsonLd', () => {
  test('has no search action, since the site has no search', () => {
    const site = websiteJsonLd();
    expect(site['@type']).toBe('WebSite');
    expect(site.publisher).toEqual({ '@id': 'https://extbeacon.com/#organization' });
    expect(JSON.stringify(site)).not.toContain('SearchAction');
    expect(JSON.stringify(site)).not.toContain('potentialAction');
  });
});

describe('blogPostingJsonLd', () => {
  const base = {
    slug: 'shipping-faster',
    title: 'Shipping faster',
    abstract: 'How we ship in small steps.',
    date: '2026-12-31',
  };

  test('builds a BlogPosting with the article URL and dates', () => {
    const post = blogPostingJsonLd(base);
    expect(post).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Shipping faster',
      description: 'How we ship in small steps.',
      url: 'https://extbeacon.com/articles/shipping-faster',
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': 'https://extbeacon.com/articles/shipping-faster',
      },
      datePublished: '2026-12-31',
      dateModified: '2026-12-31',
      author: {
        '@type': 'Organization',
        name: 'ExtBeacon',
        url: 'https://extbeacon.com',
      },
      publisher: { '@id': 'https://extbeacon.com/#organization' },
      inLanguage: 'en-US',
    });
  });

  test('omits image when there is no banner', () => {
    expect(blogPostingJsonLd(base)).not.toHaveProperty('image');
  });

  test('resolves a site-relative banner to an absolute URL', () => {
    const post = blogPostingJsonLd({ ...base, banner: '/static/shipping-banner.jpg' });
    expect(post.image).toBe('https://extbeacon.com/static/shipping-banner.jpg');
  });

  test('keeps an absolute banner URL unchanged', () => {
    const url = 'https://cdn.example.com/banner.png';
    expect(blogPostingJsonLd({ ...base, banner: url }).image).toBe(url);
  });
});

describe('servicesItemListJsonLd', () => {
  test('lists each service in order, linked to its section', () => {
    const list = servicesItemListJsonLd([
      { id: 'web', title: 'Websites', description: 'Sites.' },
      { id: 'mobile', title: 'Mobile apps', description: 'Apps.' },
    ]);
    expect(list['@type']).toBe('ItemList');
    expect(list.itemListElement).toEqual([
      {
        '@type': 'ListItem',
        position: 1,
        item: {
          '@type': 'Service',
          name: 'Websites',
          description: 'Sites.',
          url: 'https://extbeacon.com/services#web',
          provider: { '@id': 'https://extbeacon.com/#organization' },
        },
      },
      {
        '@type': 'ListItem',
        position: 2,
        item: {
          '@type': 'Service',
          name: 'Mobile apps',
          description: 'Apps.',
          url: 'https://extbeacon.com/services#mobile',
          provider: { '@id': 'https://extbeacon.com/#organization' },
        },
      },
    ]);
  });
});

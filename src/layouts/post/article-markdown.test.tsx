import { describe, expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArticleMarkdown } from './article-markdown';

const html = (body: string) => renderToStaticMarkup(<ArticleMarkdown body={body} />);

describe('ArticleMarkdown', () => {
  test('renders what the editor writes: headings, bold, lists and links', () => {
    const out = html(
      '## A heading\n\nSome **bold** text with a [link](https://example.com).\n\n- one\n- two\n'
    );
    expect(out).toContain('<h2');
    expect(out).toContain('A heading');
    expect(out).toContain('<strong>bold</strong>');
    expect(out).toContain('href="https://example.com"');
    expect(out).toContain('<li');
    expect(out).toContain('two');
  });

  test('renders to-do lists and strikethrough (GitHub-style Markdown)', () => {
    const out = html('- [x] done\n- [ ] open\n\n~~gone~~');
    expect(out).toContain('type="checkbox"');
    expect(out).toContain('<del>gone</del>');
  });

  test('keeps old plain-text articles readable: blank line starts a paragraph', () => {
    const out = html('First paragraph.\n\nSecond paragraph.');
    expect(out.match(/<p/g)?.length).toBe(2);
  });

  test('does not render raw HTML or script links written into the text', () => {
    const out = html(
      '<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[click](javascript:alert(1))'
    );
    // Raw HTML is shown as plain text (escaped), never as real elements
    expect(out).not.toContain('<script');
    expect(out).not.toContain('<img');
    expect(out).toContain('&lt;script&gt;');
    // The script address is removed from the link
    expect(out).not.toContain('javascript:');
    expect(out).toContain('href=""');
  });

  test('does not put the syntax tree node on the page elements', () => {
    expect(html('Hello')).not.toContain('node=');
  });
});

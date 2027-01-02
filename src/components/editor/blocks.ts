/**
 * The blocks the "/" menu offers, and the small pure helpers the editor uses.
 * Kept free of React so they can be unit tested.
 */

export type BlockKey =
  | 'text'
  | 'heading'
  | 'subheading'
  | 'bullets'
  | 'numbers'
  | 'todo'
  | 'quote'
  | 'code'
  | 'divider';

export interface BlockDef {
  key: BlockKey;
  group: 'Basic blocks' | 'Insert';
  title: string;
  hint: string;
  /** Extra words that also find this block, space separated */
  keywords: string;
}

// The page already has its own title (an h1), so the editor offers two heading sizes below it
export const BLOCKS: BlockDef[] = [
  {
    key: 'text',
    group: 'Basic blocks',
    title: 'Text',
    hint: 'Plain writing',
    keywords: 'paragraph plain body normal',
  },
  {
    key: 'heading',
    group: 'Basic blocks',
    title: 'Heading',
    hint: 'A section heading',
    keywords: 'title h2 big section',
  },
  {
    key: 'subheading',
    group: 'Basic blocks',
    title: 'Subheading',
    hint: 'A smaller heading',
    keywords: 'heading h3 small',
  },
  {
    key: 'bullets',
    group: 'Basic blocks',
    title: 'Bulleted list',
    hint: 'A simple list',
    keywords: 'bullet unordered points ul',
  },
  {
    key: 'numbers',
    group: 'Basic blocks',
    title: 'Numbered list',
    hint: 'Steps in order',
    keywords: 'ordered steps ol',
  },
  {
    key: 'todo',
    group: 'Basic blocks',
    title: 'To-do list',
    hint: 'Things to tick off',
    keywords: 'task checkbox check',
  },
  {
    key: 'quote',
    group: 'Basic blocks',
    title: 'Quote',
    hint: 'Quoted or highlighted text',
    keywords: 'blockquote citation callout',
  },
  {
    key: 'code',
    group: 'Insert',
    title: 'Code',
    hint: 'Code or exact text',
    keywords: 'snippet pre monospace',
  },
  {
    key: 'divider',
    group: 'Insert',
    title: 'Divider',
    hint: 'A line between parts',
    keywords: 'line separator rule hr',
  },
];

/** The blocks that match what was typed after "/": by title, or by the start of a keyword. */
export function filterBlocks(list: BlockDef[], query: string): BlockDef[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    block =>
      block.title.toLowerCase().includes(q) ||
      block.keywords.split(' ').some(word => word.startsWith(q))
  );
}

/** A web address as people type it: "example.com" becomes "https://example.com". */
export function normalizeUrl(raw: string): string {
  const value = raw.trim();
  if (!value) return '';
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(value)) return value;
  return `https://${value}`;
}

/** Words in a Markdown text, for the "n words" counter under the editor. */
export function countWords(markdown: string): number {
  const text = markdown.replace(/[#>*_`~[\]()!-]+/g, ' ');
  return text.split(/\s+/).filter(Boolean).length;
}

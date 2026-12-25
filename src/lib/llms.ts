import { config } from '~/config';

/**
 * Plain-text summaries for AI assistants (llms.txt convention). Built from the same
 * content as the pages, so they cannot drift. Only facts the site already states.
 */

export interface LlmsService {
  /** The section id on the Services page, e.g. 'web' */
  id: string;
  title: string;
  description: string;
  points: string[];
}

export interface LlmsPage {
  title: string;
  path: string;
  description: string;
}

export interface LlmsArticle {
  title: string;
  path: string;
  abstract: string;
  date: string;
}

export interface LlmsInput {
  summary: string;
  services: LlmsService[];
  process: { title: string; description: string }[];
  pages: LlmsPage[];
  articles: LlmsArticle[];
}

const url = (path: string) => `${config.url}${path}`;

/** Short index: what the company is, and the links an assistant should cite. */
export function buildLlmsTxt(input: LlmsInput): string {
  const lines = [
    `# ${config.name}`,
    '',
    `> ${input.summary}`,
    '',
    `ExtBeacon is a software company. It builds software for clients, and builds, publishes and sells products of its own. Contact: ${config.email}.`,
    '',
    '## Services',
    ...input.services.map(
      s => `- [${s.title}](${url(`/services#${s.id}`)}): ${s.description}`
    ),
    '',
    '## Pages',
    ...input.pages.map(p => `- [${p.title}](${url(p.path)}): ${p.description}`),
  ];
  if (input.articles.length) {
    lines.push(
      '',
      '## Blog',
      ...input.articles.map(a => `- [${a.title}](${url(a.path)}): ${a.abstract}`)
    );
  }
  lines.push('', '## Optional', `- [Full summary](${url('/llms-full.txt')})`, '');
  return lines.join('\n');
}

/** Long form: everything the site says about the services and the process. */
export function buildLlmsFullTxt(input: LlmsInput): string {
  const lines = [
    `# ${config.name}: full summary`,
    '',
    input.summary,
    '',
    `Website: ${config.url}`,
    `Email: ${config.email}`,
    '',
    '## Services',
    '',
  ];
  for (const s of input.services) {
    lines.push(`### ${s.title}`, s.description, '', ...s.points.map(p => `- ${p}`), '');
  }
  lines.push('## How we work', '');
  for (const step of input.process) lines.push(`- ${step.title}: ${step.description}`);
  lines.push('', '## Pages', '');
  for (const p of input.pages)
    lines.push(`- ${p.title} (${url(p.path)}): ${p.description}`);
  return `${lines.join('\n')}\n`;
}

import { config } from '~/config';

/**
 * Plain-text summaries for AI assistants (llms.txt convention). Built from the same
 * content as the pages, so they cannot drift. Only facts the site already states.
 */

export interface LlmsProject {
  title: string;
  /** The project's page on this site, e.g. /work/dropkiwi */
  path: string;
  summary: string;
  platforms: string[];
  /** Where the project runs, when it has a public address */
  liveUrl?: string;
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
  projects: LlmsProject[];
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
    `ExtBeacon is a software company. It builds, publishes and sells its own software products. Contact: ${config.email}.`,
  ];
  if (input.projects.length) {
    lines.push(
      '',
      '## Projects',
      ...input.projects.map(p => `- [${p.title}](${url(p.path)}): ${p.summary}`)
    );
  }
  lines.push(
    '',
    '## Pages',
    ...input.pages.map(p => `- [${p.title}](${url(p.path)}): ${p.description}`)
  );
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

/** Long form: everything the site says about its projects. */
export function buildLlmsFullTxt(input: LlmsInput): string {
  const lines = [
    `# ${config.name}: full summary`,
    '',
    input.summary,
    '',
    `Website: ${config.url}`,
    `Email: ${config.email}`,
  ];
  if (input.projects.length) {
    lines.push('', '## Projects', '');
    for (const p of input.projects) {
      lines.push(
        `### ${p.title}`,
        p.summary,
        '',
        `- Platforms: ${p.platforms.join(', ')}`,
        `- Page: ${url(p.path)}`,
        ...(p.liveUrl ? [`- Live: ${p.liveUrl}`] : []),
        ''
      );
    }
  }
  lines.push('## Pages', '');
  for (const p of input.pages)
    lines.push(`- ${p.title} (${url(p.path)}): ${p.description}`);
  return `${lines.join('\n')}\n`;
}

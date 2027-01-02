import { z } from 'zod';
import type { Project } from './work';

/**
 * A project as it is being edited in the admin: plain strings and lists, before anything
 * is saved. The live preview merges a draft over the real project, and the editor turns
 * the changes into lines for the project's file.
 *
 * Pure on purpose (no React, no server code): the admin and the preview page both use it,
 * and the tests exercise it directly.
 */

/** The messages the admin editor and the preview page send each other. */
export const PREVIEW_DRAFT = 'extbeacon-draft';
export const PREVIEW_READY = 'extbeacon-preview-ready';

export const PLATFORM_OPTIONS = ['Web', 'iOS', 'Android', 'Desktop', 'Cloud'] as const;
export type PlatformOption = (typeof PLATFORM_OPTIONS)[number];

export interface ProjectDraft {
  title: string;
  client: string;
  year: number;
  summary: string;
  services: string[];
  platforms: PlatformOption[];
  /** Empty means none */
  url: string;
  links: { web: string; ios: string; android: string };
  /** Only for projects that have the interactive demo */
  story?: {
    desktop: { title: string; text: string };
    mobile: { title: string; text: string };
  };
}

const text = (max: number) => z.string().max(max);

/** What the preview accepts from the admin window. Anything else is ignored. */
export const draftSchema = z
  .object({
    title: text(120),
    client: text(120),
    year: z.number().int().min(1900).max(2200),
    summary: text(400),
    services: z.array(text(60)).max(12),
    platforms: z.array(z.enum(PLATFORM_OPTIONS)).max(PLATFORM_OPTIONS.length),
    url: text(300),
    links: z.object({ web: text(300), ios: text(300), android: text(300) }).strict(),
    story: z
      .object({
        desktop: z.object({ title: text(120), text: text(600) }).strict(),
        mobile: z.object({ title: text(120), text: text(600) }).strict(),
      })
      .strict()
      .optional(),
  })
  .strict();

/** The draft that equals the project as it is now. */
export function draftOf(project: Project): ProjectDraft {
  return {
    title: project.title,
    client: project.client,
    year: project.year,
    summary: project.summary,
    services: [...project.services],
    platforms: [...project.platforms],
    url: project.url ?? '',
    links: {
      web: project.links?.web ?? '',
      ios: project.links?.ios ?? '',
      android: project.links?.android ?? '',
    },
    ...(project.demo ? { story: structuredClone(project.demo.story) } : {}),
  };
}

/** Only http and https addresses are used as links; anything else is dropped. */
export function safeUrl(value: string): string | undefined {
  const trimmed = value.trim();
  return /^https?:\/\/[^\s]+$/i.test(trimmed) ? trimmed : undefined;
}

/** "Product design, Web app" into ["Product design", "Web app"]. */
export function splitList(value: string): string[] {
  return value
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * The demo with the draft's story text. When the text is the same as the saved one the
 * very same object is returned: the 3D world keys on the demo object, and a new one on
 * every keystroke would restart it (and reset the device chosen in "Try it yourself").
 */
function withStory(demo: NonNullable<Project['demo']>, story: ProjectDraft['story']) {
  if (!story) return demo;
  const merged = {
    desktop: {
      title: story.desktop.title || demo.story.desktop.title,
      text: story.desktop.text || demo.story.desktop.text,
    },
    mobile: {
      title: story.mobile.title || demo.story.mobile.title,
      text: story.mobile.text || demo.story.mobile.text,
    },
  };
  return same(merged, demo.story) ? demo : { ...demo, story: merged };
}

/**
 * The project with the draft laid over it, for the preview. Screens and the demo's look
 * stay as they are; required text that is empty falls back to the saved value so the
 * page never shows a blank title while someone is mid-edit.
 */
export function applyDraft(project: Project, draft: ProjectDraft): Project {
  const web = safeUrl(draft.links.web);
  const ios = safeUrl(draft.links.ios);
  const android = safeUrl(draft.links.android);
  const links = {
    ...(web ? { web } : {}),
    ...(ios ? { ios } : {}),
    ...(android ? { android } : {}),
  };
  const url = safeUrl(draft.url);

  const { url: _url, links: _links, ...rest } = project;
  return {
    ...rest,
    title: draft.title.trim() || project.title,
    client: draft.client.trim() || project.client,
    year: draft.year,
    summary: draft.summary.trim() || project.summary,
    services: draft.services.filter(Boolean),
    platforms: draft.platforms,
    ...(url ? { url } : {}),
    ...(Object.keys(links).length ? { links } : {}),
    ...(project.demo ? { demo: withStory(project.demo, draft.story) } : {}),
  };
}

/** A string as a TypeScript single-quoted literal. */
export function quote(value: string): string {
  return `'${value
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r?\n/g, '\\n')}'`;
}

const list = (items: string[]) => `[${items.map(quote).join(', ')}]`;

/** What stops a draft from being valid in the project's file, in plain words. */
export function draftProblems(draft: ProjectDraft, summaryLimit = 25): string[] {
  const problems: string[] = [];
  const words = draft.summary.split(/\s+/).filter(Boolean).length;
  if (words > summaryLimit)
    problems.push(
      `The summary has ${words} words. The site accepts ${summaryLimit} or fewer.`
    );
  if (draft.services.length === 0)
    problems.push('Add at least one item under "What it is".');
  if (draft.platforms.length === 0) problems.push('Pick at least one platform.');
  const addresses = [draft.url, draft.links.web, draft.links.ios, draft.links.android];
  if (addresses.some(value => value.trim() && !safeUrl(value)))
    problems.push(
      'An address is not a full https:// link. It is left out of the page and of the lines.'
    );
  return problems;
}

/**
 * The lines to put into the project's `project.ts` for what changed, or '' when nothing
 * did. Projects built into the site are code, so this is how an edit is saved.
 */
export function draftFragment(base: ProjectDraft, rawDraft: ProjectDraft): string {
  // An address that is not a full http(s) link would fail the site's own checks, so it is left out
  const draft: ProjectDraft = {
    ...rawDraft,
    url: safeUrl(rawDraft.url) ?? '',
    links: {
      web: safeUrl(rawDraft.links.web) ?? '',
      ios: safeUrl(rawDraft.links.ios) ?? '',
      android: safeUrl(rawDraft.links.android) ?? '',
    },
  };
  const lines: string[] = [];
  if (draft.title !== base.title) lines.push(`title: ${quote(draft.title)},`);
  if (draft.client !== base.client) lines.push(`client: ${quote(draft.client)},`);
  if (draft.year !== base.year) lines.push(`year: ${draft.year},`);
  if (draft.summary !== base.summary)
    lines.push('summary:', `  ${quote(draft.summary)},`);
  if (!same(draft.services, base.services))
    lines.push(`services: ${list(draft.services)},`);
  if (!same(draft.platforms, base.platforms))
    lines.push(`platforms: ${list(draft.platforms)},`);
  if (draft.url !== base.url)
    lines.push(draft.url ? `url: ${quote(draft.url)},` : '// remove the url line');
  if (!same(draft.links, base.links)) {
    const entries = (['web', 'ios', 'android'] as const)
      .filter(key => draft.links[key])
      .map(key => `  ${key}: ${quote(draft.links[key])},`);
    lines.push(
      entries.length ? 'links: {' : '// remove the links block',
      ...(entries.length ? [...entries, '},'] : [])
    );
  }
  if (draft.story && !same(draft.story, base.story)) {
    lines.push(
      '// inside demo:',
      'story: {',
      `  desktop: { title: ${quote(draft.story.desktop.title)}, text: ${quote(draft.story.desktop.text)} },`,
      `  mobile: { title: ${quote(draft.story.mobile.title)}, text: ${quote(draft.story.mobile.text)} },`,
      '},'
    );
  }
  return lines.join('\n');
}

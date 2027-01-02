import { z } from 'zod';
import { isValidSlug } from '~/lib/posts';

/**
 * Validation shared by the admin forms and the server. Client-safe: no secrets or
 * database code here.
 */

const slug = z
  .string()
  .trim()
  .refine(
    isValidSlug,
    'Use lowercase letters, numbers and single dashes (e.g. my-article)'
  );

const text = (max: number, label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date like 2026-12-16');

/** A banner is a full URL or a path on this site, such as /work/shopfront/cover.png */
const bannerUrl = z
  .string()
  .trim()
  .refine(
    value => value === '' || /^https:\/\//.test(value) || /^\/[^/\\]/.test(value),
    'Use a https:// address or a path starting with /'
  );

export const articleSchema = z.object({
  slug,
  title: text(140, 'Title'),
  abstract: text(300, 'Summary'),
  body: z
    .string()
    .trim()
    .min(1, 'Write the article body')
    .max(100_000, 'The article is too long (limit 100,000 characters)'),
  publishedOn: isoDate,
  banner: bannerUrl,
  featured: z.boolean(),
  published: z.boolean(),
});
export type ArticleInput = z.infer<typeof articleSchema>;

export const PLATFORMS = ['Web', 'iOS', 'Android', 'Desktop', 'Cloud'] as const;

export const projectSchema = z.object({
  slug,
  title: text(120, 'Title'),
  client: text(120, 'Client'),
  year: z.number().int().min(2000, 'Year looks wrong').max(2100, 'Year looks wrong'),
  summary: text(300, 'Summary').refine(
    value => value.split(/\s+/).filter(Boolean).length <= 25,
    'Keep the summary to 25 words or fewer'
  ),
  services: z.array(z.string().trim().min(1)).min(1, 'Add at least one service'),
  platforms: z.array(z.enum(PLATFORMS)).min(1, 'Pick at least one platform'),
  url: z
    .string()
    .trim()
    .refine(value => value === '' || /^https:\/\//.test(value), 'Use a https:// address'),
  featured: z.boolean(),
  published: z.boolean(),
  position: z.number().int().min(0).max(9999),
});
export type ProjectInput = z.infer<typeof projectSchema>;

export const researchSchema = z.object({
  slug,
  title: text(120, 'Title'),
  meta: text(40, 'Label'),
  body: text(600, 'Body'),
  position: z.number().int().min(0).max(9999),
  published: z.boolean(),
});
export type ResearchInput = z.infer<typeof researchSchema>;

/** Read one text field from submitted form data ("" when absent). */
export function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
}

/** Checkboxes are present when ticked, absent when not. */
export function checked(form: FormData, name: string): boolean {
  return form.get(name) === 'on';
}

/** Comma- or newline-separated list, trimmed, empties dropped. */
export function list(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map(item => item.trim())
    .filter(Boolean);
}

/** Turn a zod error into a short message for the first failing field. */
export function firstIssue(error: z.ZodError): string {
  const issue = error.issues[0];
  return issue ? issue.message : 'Check the form and try again';
}

import 'server-only';
import { z } from 'zod';
import { database } from './database.server';
import {
  type ArticleInput,
  PLATFORMS,
  type ProjectInput,
  type ResearchInput,
} from './schemas';

/** A saved record: the database id, when it last changed, and the editable fields. */
export interface Stored<T> {
  id: string;
  updatedAt: string;
  data: T;
}

export type ArticleRecord = Stored<ArticleInput>;
export type ProjectRecord = Stored<ProjectInput>;
export type ResearchRecord = Stored<ResearchInput>;

// Row shapes exactly as Postgres returns them (snake_case, dates as YYYY-MM-DD).
// Parsing each row means a schema change fails loudly, not as silent wrong data.
const articleRow = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  abstract: z.string(),
  body: z.string(),
  published_on: z.string(),
  banner: z.string(),
  featured: z.boolean(),
  published: z.boolean(),
  updated_at: z.string(),
});

const projectRow = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  client: z.string(),
  year: z.number(),
  summary: z.string(),
  services: z.array(z.string()),
  platforms: z.array(z.enum(PLATFORMS)),
  url: z.string(),
  featured: z.boolean(),
  published: z.boolean(),
  position: z.number(),
  updated_at: z.string(),
});

const researchRow = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  meta: z.string(),
  body: z.string(),
  position: z.number(),
  published: z.boolean(),
  updated_at: z.string(),
});

const ARTICLE_COLUMNS =
  'id, slug, title, abstract, body, published_on, banner, featured, published, updated_at';
const PROJECT_COLUMNS =
  'id, slug, title, client, year, summary, services, platforms, url, featured, published, position, updated_at';
const RESEARCH_COLUMNS = 'id, slug, title, meta, body, position, published, updated_at';

type QueryResult = { data: unknown; error: { message: string } | null };

/** Throws the database's own message when a query fails, otherwise returns its rows. */
function unwrap(result: QueryResult): unknown {
  if (result.error) throw new Error(`Database error: ${result.error.message}`);
  return result.data;
}

function toArticle(row: z.infer<typeof articleRow>): ArticleRecord {
  return {
    id: row.id,
    updatedAt: row.updated_at,
    data: {
      slug: row.slug,
      title: row.title,
      abstract: row.abstract,
      body: row.body,
      publishedOn: row.published_on,
      banner: row.banner,
      featured: row.featured,
      published: row.published,
    },
  };
}

function toProject(row: z.infer<typeof projectRow>): ProjectRecord {
  return {
    id: row.id,
    updatedAt: row.updated_at,
    data: {
      slug: row.slug,
      title: row.title,
      client: row.client,
      year: row.year,
      summary: row.summary,
      services: row.services,
      platforms: row.platforms,
      url: row.url,
      featured: row.featured,
      published: row.published,
      position: row.position,
    },
  };
}

function toResearch(row: z.infer<typeof researchRow>): ResearchRecord {
  return {
    id: row.id,
    updatedAt: row.updated_at,
    data: {
      slug: row.slug,
      title: row.title,
      meta: row.meta,
      body: row.body,
      position: row.position,
      published: row.published,
    },
  };
}

// ---------- Articles ----------

export async function listArticles(options: { publishedOnly?: boolean } = {}) {
  let query = database().from('articles').select(ARTICLE_COLUMNS);
  if (options.publishedOnly) query = query.eq('published', true);
  const rows = z
    .array(articleRow)
    .parse(unwrap(await query.order('published_on', { ascending: false })));
  return rows.map(toArticle);
}

export async function getArticle(id: string): Promise<ArticleRecord | null> {
  const rows = z
    .array(articleRow)
    .parse(
      unwrap(await database().from('articles').select(ARTICLE_COLUMNS).eq('id', id))
    );
  return rows[0] ? toArticle(rows[0]) : null;
}

/** A published article by its slug, for the public site. */
export async function getPublishedArticleBySlug(
  slug: string
): Promise<ArticleRecord | null> {
  const rows = z
    .array(articleRow)
    .parse(
      unwrap(
        await database()
          .from('articles')
          .select(ARTICLE_COLUMNS)
          .eq('slug', slug)
          .eq('published', true)
      )
    );
  return rows[0] ? toArticle(rows[0]) : null;
}

function articleValues(input: ArticleInput) {
  return {
    slug: input.slug,
    title: input.title,
    abstract: input.abstract,
    body: input.body,
    published_on: input.publishedOn,
    banner: input.banner,
    featured: input.featured,
    published: input.published,
    updated_at: new Date().toISOString(),
  };
}

/** Insert (id = null) or update one article. Returns the saved row's id. */
export async function saveArticle(
  id: string | null,
  input: ArticleInput
): Promise<string> {
  const values = articleValues(input);
  const table = database().from('articles');
  const result = id
    ? await table.update(values).eq('id', id).select('id').single()
    : await table.insert(values).select('id').single();
  return z.object({ id: z.string() }).parse(unwrap(result)).id;
}

export async function deleteArticle(id: string): Promise<void> {
  unwrap(await database().from('articles').delete().eq('id', id));
}

// ---------- Projects ----------

export async function listProjects(options: { publishedOnly?: boolean } = {}) {
  let query = database().from('projects').select(PROJECT_COLUMNS);
  if (options.publishedOnly) query = query.eq('published', true);
  const rows = z
    .array(projectRow)
    .parse(unwrap(await query.order('position', { ascending: true })));
  return rows.map(toProject);
}

export async function getProject(id: string): Promise<ProjectRecord | null> {
  const rows = z
    .array(projectRow)
    .parse(
      unwrap(await database().from('projects').select(PROJECT_COLUMNS).eq('id', id))
    );
  return rows[0] ? toProject(rows[0]) : null;
}

function projectValues(input: ProjectInput) {
  return {
    slug: input.slug,
    title: input.title,
    client: input.client,
    year: input.year,
    summary: input.summary,
    services: input.services,
    platforms: input.platforms,
    url: input.url,
    featured: input.featured,
    published: input.published,
    position: input.position,
    updated_at: new Date().toISOString(),
  };
}

export async function saveProject(
  id: string | null,
  input: ProjectInput
): Promise<string> {
  const values = projectValues(input);
  const table = database().from('projects');
  const result = id
    ? await table.update(values).eq('id', id).select('id').single()
    : await table.insert(values).select('id').single();
  return z.object({ id: z.string() }).parse(unwrap(result)).id;
}

export async function deleteProject(id: string): Promise<void> {
  unwrap(await database().from('projects').delete().eq('id', id));
}

// ---------- Research topics ----------

export async function listResearch(options: { publishedOnly?: boolean } = {}) {
  let query = database().from('research_topics').select(RESEARCH_COLUMNS);
  if (options.publishedOnly) query = query.eq('published', true);
  const rows = z
    .array(researchRow)
    .parse(unwrap(await query.order('position', { ascending: true })));
  return rows.map(toResearch);
}

export async function getResearch(id: string): Promise<ResearchRecord | null> {
  const rows = z
    .array(researchRow)
    .parse(
      unwrap(
        await database().from('research_topics').select(RESEARCH_COLUMNS).eq('id', id)
      )
    );
  return rows[0] ? toResearch(rows[0]) : null;
}

function researchValues(input: ResearchInput) {
  return {
    slug: input.slug,
    title: input.title,
    meta: input.meta,
    body: input.body,
    position: input.position,
    published: input.published,
    updated_at: new Date().toISOString(),
  };
}

export async function saveResearch(
  id: string | null,
  input: ResearchInput
): Promise<string> {
  const values = researchValues(input);
  const table = database().from('research_topics');
  const result = id
    ? await table.update(values).eq('id', id).select('id').single()
    : await table.insert(values).select('id').single();
  return z.object({ id: z.string() }).parse(unwrap(result)).id;
}

export async function deleteResearch(id: string): Promise<void> {
  unwrap(await database().from('research_topics').delete().eq('id', id));
}

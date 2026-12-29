import 'server-only';
import { config } from '~/config';
import { researchPage } from '~/content/research';
import { projects as codeProjects } from '~/content/work';
import { isDatabaseConfigured } from '~/lib/content/database.server';
import { listArticles, listProjects, listResearch } from '~/lib/content/store.server';
import { getPosts } from '~/lib/posts.server';
import { adminConfig } from './config';

/** Rows whose slug starts with this are demo content, to be deleted before launch. */
export const SAMPLE_PREFIX = 'sample-';

export interface Counts {
  total: number;
  published: number;
}

/** One content item, normalised across articles, projects and research topics. */
interface Item {
  kind: 'Article' | 'Project' | 'Research';
  /** Database id; null for content built into the site (read-only) */
  id: string | null;
  title: string;
  slug: string;
  published: boolean;
  /** YYYY-MM-DD or ISO time; empty when unknown */
  updatedAt: string;
  /** Placeholder content to replace before launch */
  sample?: boolean;
}

export interface RecentChange extends Item {
  editHref: string | null;
}

export interface PageStatus {
  label: string;
  path: string;
  live: boolean;
  note: string;
}

export interface Overview {
  database: { connected: boolean };
  login: { configured: boolean; source: string };
  siteUrl: string;
  searchConsole: boolean;
  analytics: { connected: boolean };
  articles: Counts;
  projects: Counts;
  research: Counts;
  /** Items whose slug starts with SAMPLE_PREFIX */
  sampleRows: number;
  recent: RecentChange[];
  /** Every item, for the top-bar search */
  items: RecentChange[];
  pages: PageStatus[];
  source: 'database' | 'built-in';
}

const counts = (items: Item[]): Counts => ({
  total: items.length,
  published: items.filter(item => item.published).length,
});

/** The projects written in the site's code, which the public Work page shows. */
function builtInProjectItems(): Item[] {
  return codeProjects.map(project => ({
    kind: 'Project',
    id: null,
    title: project.title,
    slug: project.slug,
    published: true,
    updatedAt: '',
    sample: project.sample,
  }));
}

/** Content built into the site, shown until the database is connected. */
async function builtIn() {
  const { posts, featured } = await getPosts();
  const articles: Item[] = (featured ? [featured, ...posts] : posts).map(post => ({
    kind: 'Article',
    id: null,
    title: post.frontmatter.title,
    slug: post.slug,
    published: true,
    updatedAt: post.frontmatter.date,
  }));
  const projects = builtInProjectItems();
  const research: Item[] = researchPage.chapters.map(chapter => ({
    kind: 'Research',
    id: null,
    title: chapter.title,
    slug: chapter.id,
    published: true,
    updatedAt: '',
  }));
  return { articles, projects, research };
}

/** Content from the database, with the id each admin edit page needs. */
async function fromDatabase() {
  const [articles, projects, research] = await Promise.all([
    listArticles(),
    listProjects(),
    listResearch(),
  ]);
  return {
    articles: articles.map<Item>(record => ({
      kind: 'Article',
      id: record.id,
      title: record.data.title,
      slug: record.data.slug,
      published: record.data.published,
      updatedAt: record.updatedAt,
    })),
    projects: projects.map<Item>(record => ({
      kind: 'Project',
      id: record.id,
      title: record.data.title,
      slug: record.data.slug,
      published: record.data.published,
      updatedAt: record.updatedAt,
    })),
    research: research.map<Item>(record => ({
      kind: 'Research',
      id: record.id,
      title: record.data.title,
      slug: record.data.slug,
      published: record.data.published,
      updatedAt: record.updatedAt,
    })),
  };
}

const EDIT_PATH: Record<Item['kind'], string> = {
  Article: 'articles',
  Project: 'projects',
  Research: 'research',
};

/**
 * Everything the dashboard shows. Reads the database when it is connected; until then,
 * the content built into the site, so the panel is useful from day one.
 */
export async function getOverview(): Promise<Overview> {
  const connected = isDatabaseConfigured();
  const login = adminConfig();
  const loaded = connected ? await fromDatabase() : await builtIn();
  // The public Work page shows the built-in projects, so the admin lists them as well,
  // next to any saved in the database (a database project with the same slug wins).
  const savedSlugs = new Set(loaded.projects.map(project => project.slug));
  const content = {
    ...loaded,
    projects: connected
      ? [
          ...loaded.projects,
          ...builtInProjectItems().filter(project => !savedSlugs.has(project.slug)),
        ]
      : loaded.projects,
  };

  const all = [...content.articles, ...content.projects, ...content.research];
  const sampleRows = all.filter(
    item => item.sample || item.slug.startsWith(SAMPLE_PREFIX)
  ).length;

  const items: RecentChange[] = all.map(item => ({
    ...item,
    editHref: item.id
      ? `/supervise/${EDIT_PATH[item.kind]}/${item.id}`
      : item.kind === 'Project'
        ? `/supervise/projects/${item.slug}`
        : null,
  }));
  const recent = items
    .filter(item => item.updatedAt !== '')
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 10);

  const articleCounts = counts(content.articles);
  const researchCounts = counts(content.research);
  const projectCounts = counts(content.projects);

  return {
    database: { connected },
    login: { configured: login.configured, source: login.source },
    siteUrl: config.url,
    searchConsole: Boolean(process.env.GOOGLE_SITE_VERIFICATION),
    analytics: { connected: false },
    articles: articleCounts,
    projects: projectCounts,
    research: researchCounts,
    sampleRows,
    recent,
    items,
    pages: [
      { label: 'Home', path: '/', live: true, note: 'Always live' },
      { label: 'Services', path: '/services', live: true, note: 'Always live' },
      { label: 'About', path: '/about', live: true, note: 'Always live' },
      { label: 'Contact', path: '/contact', live: true, note: 'Always live' },
      {
        label: 'Research',
        path: '/research',
        live: connected ? researchCounts.published > 0 : true,
        note: connected
          ? `${researchCounts.published} published topic${researchCounts.published === 1 ? '' : 's'}`
          : 'Built-in copy',
      },
      {
        label: 'Blog',
        path: '/articles',
        live: articleCounts.published > 0,
        note: `${articleCounts.published} published article${articleCounts.published === 1 ? '' : 's'}`,
      },
      {
        label: 'Work',
        path: '/work',
        live: codeProjects.length > 0,
        note: connected
          ? `${loaded.projects.length} saved in the admin, ${codeProjects.length} built into the site (the Work page shows the built-in ones)`
          : `${codeProjects.length} built into the site`,
      },
    ],
    source: connected ? 'database' : 'built-in',
  };
}

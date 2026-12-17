import 'server-only';
import { type ResearchChapter, researchPage } from '~/content/research';
import { isDatabaseConfigured } from './database.server';
import { listResearch } from './store.server';

const STAGES: ResearchChapter['stage'][] = ['laptop', 'phone', 'tablet'];

/**
 * The research page: the admin's published topics once the database is connected,
 * otherwise the copy built into the site. Stages cycle through the 3D devices in order.
 */
export async function getResearchChapters() {
  if (!isDatabaseConfigured()) return researchPage;

  const topics = await listResearch({ publishedOnly: true });
  return {
    title: researchPage.title,
    subtitle: researchPage.subtitle,
    chapters: topics.map(
      (topic, index): ResearchChapter => ({
        id: `research-${topic.data.slug}`,
        meta: topic.data.meta,
        title: topic.data.title,
        body: topic.data.body,
        stage: STAGES[index % STAGES.length] ?? 'laptop',
      })
    ),
  };
}

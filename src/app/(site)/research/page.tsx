import { Footer } from '~/components/footer';
import { Chapter, ClosingChapter } from '~/features/sections/chapters';
import styles from '~/features/sections/chapters.module.css';
import { PageHero } from '~/features/sections/page-hero';
import { getResearchChapters } from '~/lib/content/public.server';
import { WorldDriver } from '~/three/world/world-driver';
import { pageMetadata } from '~/utils/meta';

export const metadata = pageMetadata({
  title: 'Research',
  description:
    'How ExtBeacon researches users, performance and the market before designing and building websites, apps and software.',
  path: '/research',
});

export default async function ResearchPage() {
  const { title, subtitle, chapters } = await getResearchChapters();

  return (
    <div id="research-page" className={styles.page}>
      <WorldDriver rootId="research-page" />
      <PageHero title={title} subtitle={subtitle} />
      {chapters.map((chapter, i) => (
        <Chapter
          key={chapter.id}
          id={chapter.id}
          stage={chapter.stage}
          side={i % 2 === 0 ? 1 : -1}
          labelledBy={`${chapter.id}-title`}
        >
          <p className={styles.meta}>{chapter.meta}</p>
          <h2 id={`${chapter.id}-title`} className={styles.chapterTitle}>
            {chapter.title}
          </h2>
          <p className={styles.body}>{chapter.body}</p>
        </Chapter>
      ))}
      <ClosingChapter />
      <Footer />
    </div>
  );
}

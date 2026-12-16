import { Footer } from '~/components/footer';
import { Chapter, ClosingChapter } from '~/features/sections/chapters';
import styles from '~/features/sections/chapters.module.css';
import { PageHero } from '~/features/sections/page-hero';
import { WorldDriver } from '~/three/world/world-driver';
import { pageMetadata } from '~/utils/meta';

// COPY: owner to review. Describes how we work, not results we have not measured.
const copy = {
  title: 'How we research before we build.',
  subtitle:
    'Every project starts with three questions: who will use it, what the business needs, and how success will be measured. These are the methods we use to answer them.',
  chapters: [
    {
      id: 'research-users',
      meta: 'Users',
      title: 'Who will use it',
      body: 'We talk to the people who will use the product, watch how they work today, and turn what we learn into clear user journeys before any screen is designed.',
      stage: 'laptop' as const,
    },
    {
      id: 'research-performance',
      meta: 'Performance',
      title: 'How it performs',
      body: 'We measure page speed, accessibility and search visibility on every build, so decisions rest on numbers as well as opinions.',
      stage: 'phone' as const,
    },
    {
      id: 'research-market',
      meta: 'Market',
      title: 'What already exists',
      body: 'We study comparable products to see what people already expect, what works, and where a new approach can stand out.',
      stage: 'tablet' as const,
    },
  ],
};

export const metadata = pageMetadata({
  title: 'Research',
  description:
    'How ExtBeacon researches users, performance and the market before designing and building websites, apps and software.',
  path: '/research',
});

export default function ResearchPage() {
  return (
    <div id="research-page" className={styles.page}>
      <WorldDriver rootId="research-page" />
      <PageHero title={copy.title} subtitle={copy.subtitle} />
      {copy.chapters.map((chapter, i) => (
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

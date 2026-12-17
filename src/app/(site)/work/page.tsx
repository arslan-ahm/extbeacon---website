import { notFound } from 'next/navigation';
import { Footer } from '~/components/footer';
import { projects } from '~/content/work';
import { ClosingChapter } from '~/features/sections/chapters';
import styles from '~/features/sections/chapters.module.css';
import { PageHero } from '~/features/sections/page-hero';
import { WorkChapters } from '~/features/work/work-chapters';
import { WorldDriver } from '~/three/world/world-driver';
import { pageMetadata } from '~/utils/meta';

// COPY: owner to review
const copy = {
  title: 'Selected work.',
  subtitle:
    'Websites, apps and software we designed and built, shown on the screens they run on.',
};

export const metadata = pageMetadata({
  title: 'Work',
  description: 'Projects ExtBeacon has designed and built: websites, apps and software.',
  path: '/work',
});

export default function WorkPage() {
  // The page only exists once there is real work to show
  if (projects.length === 0) notFound();

  return (
    <div id="work-page" className={styles.page}>
      <WorldDriver rootId="work-page" />
      <PageHero title={copy.title} subtitle={copy.subtitle} />
      <WorkChapters projects={projects} />
      <ClosingChapter />
      <Footer />
    </div>
  );
}

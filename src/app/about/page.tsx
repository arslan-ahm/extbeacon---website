import { Footer } from '~/components/footer';
import { Chapter, ClosingChapter, ProcessChapter } from '~/features/sections/chapters';
import styles from '~/features/sections/chapters.module.css';
import { KineticLine } from '~/features/sections/kinetic-line';
import { PageHero } from '~/features/sections/page-hero';
import { WorldDriver } from '~/three/world/world-driver';
import { pageMetadata } from '~/utils/meta';

// COPY: owner to review. No team names, numbers or clients until they are real.
const copy = {
  title: 'One studio, from idea to launch.',
  subtitle:
    'ExtBeacon is a digital product studio. We design and build websites, apps and software for teams who want to stand out.',
  manifesto:
    'Good products are made, not assembled. Design and code belong in the same room.',
  manifestoBody:
    'The people who shape your product are the people who build it, so ideas survive all the way to the screen.',
  principlesTitle: 'What we hold to',
  principles: [
    {
      title: 'Design and code together',
      description:
        'One team from first sketch to release, so nothing is lost in a handover.',
    },
    {
      title: 'Show the work early',
      description:
        'Real, clickable progress you can try along the way, not one big reveal.',
    },
    {
      title: 'Fast and accessible',
      description:
        'Performance and accessibility are built in from the start, not checked at the end.',
    },
    {
      title: 'Stay after launch',
      description:
        'We measure what matters once it is live and keep improving it with you.',
    },
  ],
};

export const metadata = pageMetadata({
  title: 'Design and development team',
  description:
    'Meet the ExtBeacon studio: one team that designs and builds websites, apps and software together, from the first idea to a live launch.',
  path: '/about',
});

export default function AboutPage() {
  return (
    <div id="about-page" className={styles.page}>
      <WorldDriver rootId="about-page" />
      <PageHero title={copy.title} subtitle={copy.subtitle} />
      <Chapter id="manifesto" stage="tablet" side={-1} tall label={copy.manifesto}>
        <KineticLine
          text={copy.manifesto}
          trigger="#manifesto"
          className={styles.kinetic}
        />
        <p className={styles.body}>{copy.manifestoBody}</p>
      </Chapter>
      <ProcessChapter
        id="principles"
        title={copy.principlesTitle}
        steps={copy.principles}
      />
      <ClosingChapter />
      <Footer />
    </div>
  );
}

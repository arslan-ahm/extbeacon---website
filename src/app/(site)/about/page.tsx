import { Footer } from '~/components/footer';
import { Chapter, ClosingChapter, ProcessChapter } from '~/features/sections/chapters';
import styles from '~/features/sections/chapters.module.css';
import { KineticLine } from '~/features/sections/kinetic-line';
import { PageHero } from '~/features/sections/page-hero';
import { WorldDriver } from '~/three/world/world-driver';
import { pageMetadata } from '~/utils/meta';

// COPY: owner to review. No team names, numbers or clients until they are real.
const copy = {
  title: 'We build software for you, and for us.',
  subtitle:
    'ExtBeacon is a software company. Teams hire us to design and build their products, and we build, publish and sell products of our own.',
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
      title: 'Our own products, same standards',
      description:
        'The products we publish come from the same team, held to the same standards, as the work we do for clients.',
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
  title: 'About our software company',
  description:
    'ExtBeacon is a software company: teams hire us to design and build their products, and we build, publish and sell software of our own.',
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

import { Footer } from '~/components/footer';
import { servicesSection } from '~/features/home/content';
import {
  ClosingChapter,
  ProcessChapter,
  ServiceChapters,
} from '~/features/sections/chapters';
import styles from '~/features/sections/chapters.module.css';
import { PageHero } from '~/features/sections/page-hero';
import { WorldDriver } from '~/three/world/world-driver';
import { pageMetadata } from '~/utils/meta';

// COPY: owner to review
const copy = {
  title: 'Websites, apps and software.',
  subtitle:
    'Four things we design and build end to end, each made to be fast, clear and yours.',
};

export const metadata = pageMetadata({
  title: 'Services',
  description:
    'ExtBeacon designs and builds websites and web apps, mobile apps, software platforms and real-time 3D.',
  path: '/services',
});

export default function ServicesPage() {
  return (
    <div id="services-page" className={styles.page}>
      <WorldDriver rootId="services-page" />
      <PageHero title={copy.title} subtitle={copy.subtitle} />
      <ServiceChapters items={servicesSection.items} headingLevel={2} />
      <ProcessChapter />
      <ClosingChapter />
      <Footer />
    </div>
  );
}

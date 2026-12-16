import { Footer } from '~/components/footer';
import { JsonLd } from '~/components/json-ld';
import { servicesSection } from '~/features/home/content';
import {
  ClosingChapter,
  ProcessChapter,
  ServiceChapters,
} from '~/features/sections/chapters';
import styles from '~/features/sections/chapters.module.css';
import { PageHero } from '~/features/sections/page-hero';
import { SectionIndex } from '~/features/sections/section-index';
import { servicesItemListJsonLd } from '~/lib/schema';
import { WorldDriver } from '~/three/world/world-driver';
import { pageMetadata } from '~/utils/meta';

// COPY: owner to review
const copy = {
  title: 'Websites, apps and software.',
  subtitle:
    'Four things we design and build end to end, each made to be fast, clear and yours.',
  index: 'On this page',
  processLabel: 'How we work',
};

export const metadata = pageMetadata({
  title: 'Web, mobile and software development',
  description:
    'ExtBeacon designs and builds websites, web apps, iOS and Android apps, software platforms and real-time 3D experiences, from first sketch to launch.',
  path: '/services',
});

export default function ServicesPage() {
  const index = [
    ...servicesSection.items.map(item => ({ id: item.id, label: item.title })),
    { id: 'process', label: copy.processLabel },
  ];

  return (
    <div id="services-page" className={styles.page}>
      <JsonLd data={servicesItemListJsonLd(servicesSection.items)} />
      <WorldDriver rootId="services-page" />
      <PageHero title={copy.title} subtitle={copy.subtitle} />
      <SectionIndex label={copy.index} items={index} />
      <ServiceChapters items={servicesSection.items} headingLevel={2} />
      <ProcessChapter />
      <ClosingChapter />
      <Footer />
    </div>
  );
}

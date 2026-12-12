'use client';

import { createRef, useEffect, useMemo, useRef, useState } from 'react';
import { Footer } from '~/components/footer';
import { About } from './about';
import { services } from './content';
import styles from './home.module.css';
import { Intro } from './intro';
import { ServiceSummary } from './service-summary';

export function Home() {
  const [visibleSections, setVisibleSections] = useState<Element[]>([]);
  const [scrollIndicatorHidden, setScrollIndicatorHidden] = useState(false);
  const intro = useRef<HTMLElement>(null);
  const about = useRef<HTMLElement>(null);
  const serviceRefs = useMemo(() => services.map(() => createRef<HTMLElement>()), []);

  useEffect(() => {
    const sections = [intro, ...serviceRefs, about]
      .map(ref => ref.current)
      .filter((section): section is HTMLElement => !!section);

    const sectionObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const section = entry.target;
            observer.unobserve(section);
            setVisibleSections(prev =>
              prev.includes(section) ? prev : [...prev, section]
            );
          }
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
    );

    const indicatorObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry) setScrollIndicatorHidden(!entry.isIntersecting);
      },
      { rootMargin: '-100% 0px 0px 0px' }
    );

    for (const section of sections) sectionObserver.observe(section);
    if (intro.current) indicatorObserver.observe(intro.current);

    return () => {
      sectionObserver.disconnect();
      indicatorObserver.disconnect();
    };
  }, [serviceRefs]);

  const isVisible = (element: Element | null) =>
    !!element && visibleSections.includes(element);

  return (
    <div className={styles.home}>
      <Intro
        id="intro"
        sectionRef={intro}
        scrollIndicatorHidden={scrollIndicatorHidden}
        firstSectionId={services[0]?.id ?? 'about'}
      />
      {services.map((service, index) => {
        const sectionRef = serviceRefs[index];
        if (!sectionRef) return null;
        return (
          <ServiceSummary
            key={service.id}
            {...service}
            sectionRef={sectionRef}
            visible={isVisible(sectionRef.current)}
            index={index + 1}
          />
        );
      })}
      <About sectionRef={about} visible={isVisible(about.current)} id="about" />
      <Footer />
    </div>
  );
}

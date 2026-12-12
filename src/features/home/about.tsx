'use client';

import { type RefObject, useState } from 'react';
import aboutImage from '~/assets/textures/about.jpg';
import aboutImageLarge from '~/assets/textures/about-large.jpg';
import aboutImagePlaceholder from '~/assets/textures/about-placeholder.jpg';
import { Button } from '~/components/button';
import { DecoderText } from '~/components/decoder-text';
import { Divider } from '~/components/divider';
import { Heading } from '~/components/heading';
import { Image } from '~/components/image';
import { Section } from '~/components/section';
import { Text } from '~/components/text';
import { Transition } from '~/components/transition';
import { media } from '~/utils/style';
import { about } from './content';
import katakana from './katakana.svg';
import styles from './profile.module.css';

interface AboutProps {
  id: string;
  visible: boolean;
  sectionRef: RefObject<HTMLElement | null>;
}

export function About({ id, visible, sectionRef }: AboutProps) {
  const [focused, setFocused] = useState(false);
  const titleId = `${id}-title`;

  return (
    <Section
      className={styles.profile}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      as="section"
      id={id}
      ref={sectionRef}
      aria-labelledby={titleId}
      tabIndex={-1}
    >
      <Transition in={visible || focused} timeout={0}>
        {({ visible: isVisible, nodeRef }) => (
          <div className={styles.content} ref={nodeRef}>
            <div className={styles.column}>
              <Heading
                className={styles.title}
                data-visible={isVisible}
                level={3}
                id={titleId}
              >
                <DecoderText text={about.heading} start={isVisible} delay={500} />
              </Heading>
              {about.paragraphs.map(paragraph => (
                <Text
                  key={paragraph}
                  className={styles.description}
                  data-visible={isVisible}
                  size="l"
                  as="p"
                >
                  {paragraph}
                </Text>
              ))}
              <Button
                secondary
                className={styles.button}
                data-visible={isVisible}
                href="/contact"
                icon="send"
              >
                {about.cta}
              </Button>
            </div>
            <div className={styles.column}>
              <div className={styles.tag} aria-hidden>
                <Divider
                  notchWidth="64px"
                  notchHeight="8px"
                  collapsed={!isVisible}
                  collapseDelay={1000}
                />
                <div className={styles.tagText} data-visible={isVisible}>
                  {about.tag}
                </div>
              </div>
              <div className={styles.image}>
                <Image
                  reveal
                  delay={100}
                  placeholder={aboutImagePlaceholder.src}
                  srcSet={`${aboutImage.src} 480w, ${aboutImageLarge.src} 960w`}
                  width={960}
                  height={1280}
                  sizes={`(max-width: ${media.mobile}px) 100vw, 480px`}
                  alt={about.imageAlt}
                />
                <svg
                  aria-hidden
                  className={styles.svg}
                  data-visible={isVisible}
                  viewBox="0 0 136 766"
                >
                  <use href={`${katakana.src}#katakana-profile`} />
                </svg>
              </div>
            </div>
          </div>
        )}
      </Transition>
    </Section>
  );
}

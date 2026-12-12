'use client';

import { type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { Divider } from '~/components/divider';
import { Footer } from '~/components/footer';
import { Heading } from '~/components/heading';
import { Image } from '~/components/image';
import { Section } from '~/components/section';
import { Text } from '~/components/text';
import { tokens } from '~/components/theme-provider/theme';
import { Transition } from '~/components/transition';
import { useParallax, useScrollToHash } from '~/hooks';
import { clamp } from '~/utils/clamp';
import { formatDate } from '~/utils/date';
import { cssProps, msToNum, numToMs } from '~/utils/style';
import styles from './post.module.css';

export interface PostProps {
  children?: ReactNode;
  title: string;
  date: string;
  banner?: string;
  timecode: string;
}

export function Post({ children, title, date, banner, timecode }: PostProps) {
  const scrollToHash = useScrollToHash();
  const imageRef = useRef<HTMLDivElement>(null);
  const [dateTime, setDateTime] = useState<string | null>(null);

  useEffect(() => {
    setDateTime(formatDate(date));
  }, [date]);

  useParallax(0.004, value => {
    imageRef.current?.style.setProperty('--blurOpacity', String(clamp(value, 0, 1)));
  });

  const handleScrollIndicatorClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToHash(event.currentTarget.href);
  };

  const placeholder = banner ? `${banner.split('.')[0]}-placeholder.jpg` : undefined;
  const words = title.split(' ');

  return (
    <article className={styles.post}>
      <Section>
        {banner && (
          <div className={styles.banner} ref={imageRef}>
            <div className={styles.bannerImage}>
              <Image role="presentation" src={banner} placeholder={placeholder} alt="" />
            </div>
            <div className={styles.bannerImageBlur}>
              <Image
                role="presentation"
                src={placeholder}
                placeholder={placeholder}
                alt=""
              />
            </div>
          </div>
        )}
        <header className={styles.header}>
          <div className={styles.headerText}>
            <Transition in timeout={msToNum(tokens.base.durationM)}>
              {({ visible, nodeRef }) => (
                <div className={styles.date} ref={nodeRef}>
                  <Divider notchWidth="64px" notchHeight="8px" collapsed={!visible} />
                  <Text className={styles.dateText} data-visible={visible}>
                    {dateTime}
                  </Text>
                </div>
              )}
            </Transition>
            <Heading level={2} as="h1" className={styles.title} aria-label={title}>
              {words.map((word, index) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: words can repeat; the title is static so index keys are stable
                <span className={styles.titleWordWrapper} key={`${word}-${index}`}>
                  <span
                    className={styles.titleWord}
                    style={cssProps({ delay: numToMs(index * 100 + 100) })}
                  >
                    {word}
                    {index !== words.length - 1 ? ' ' : ''}
                  </span>
                </span>
              ))}
            </Heading>
            <div className={styles.details}>
              {/* biome-ignore lint/a11y/useValidAnchor: real in-page link; onClick only adds smooth scrolling */}
              {/* biome-ignore lint/a11y/useAnchorContent: labelled via aria-label */}
              <a
                href="#postContent"
                className={styles.arrow}
                aria-label="Scroll to post content"
                onClick={handleScrollIndicatorClick}
              >
                <svg
                  aria-hidden
                  stroke="currentColor"
                  width="43"
                  height="15"
                  viewBox="0 0 43 15"
                >
                  <path d="M1 1l20.5 12L42 1" strokeWidth="2" fill="none" />
                </svg>
              </a>
              <div className={styles.timecode}>{timecode}</div>
            </div>
          </div>
        </header>
      </Section>
      <Section className={styles.wrapper} id="postContent" tabIndex={-1}>
        <Text as="div" size="l" className={styles.content}>
          {children}
        </Text>
      </Section>
      <Footer />
    </article>
  );
}

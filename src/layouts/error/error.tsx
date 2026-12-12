'use client';

import { Button } from '~/components/button';
import { DecoderText } from '~/components/decoder-text';
import { Heading } from '~/components/heading';
import { Text } from '~/components/text';
import { Transition } from '~/components/transition';
import styles from './error.module.css';
import flatlineSkull from './error-flatline.svg';
import { getErrorMessage } from './error-message';

export function ErrorPage({ error }: { error: unknown }) {
  const { status, summary, message } = getErrorMessage(error);
  const flatlined = !status;

  return (
    <section className={styles.page}>
      {flatlined && (
        <style>{`
          [data-theme='dark'] {
            --primary: oklch(69.27% 0.242 25.41);
            --accent: oklch(69.27% 0.242 25.41);
          }
          [data-theme='light'] {
            --primary: oklch(56.29% 0.182 26.5);
            --accent: oklch(56.29% 0.182 26.5);
          }
        `}</style>
      )}
      <Transition in>
        {({ visible }) => (
          <>
            <div className={styles.details}>
              <div className={styles.text}>
                {!flatlined && (
                  <Heading
                    className={styles.title}
                    data-visible={visible}
                    level={0}
                    weight="bold"
                  >
                    {status}
                  </Heading>
                )}
                {flatlined && (
                  <Heading
                    className={styles.titleFlatline}
                    data-visible={visible}
                    level={2}
                    as="h1"
                  >
                    <svg aria-hidden width="60" height="80" viewBox="0 0 60 80">
                      <use href={`${flatlineSkull.src}#skull`} />
                    </svg>
                    <DecoderText text="Flatlined" start={visible} delay={300} />
                  </Heading>
                )}
                {!flatlined && (
                  <Heading
                    aria-hidden
                    className={styles.subheading}
                    data-visible={visible}
                    as="h2"
                    level={4}
                  >
                    <DecoderText text={summary} start={visible} delay={300} />
                  </Heading>
                )}
                <Text className={styles.description} data-visible={visible} as="p">
                  {message}
                </Text>
                <Button
                  secondary
                  iconHoverShift
                  className={styles.button}
                  data-visible={visible}
                  href="/"
                  icon="chevron-right"
                >
                  Back to homepage
                </Button>
              </div>
            </div>

            <div className={styles.videoContainer} data-visible={visible}>
              <div aria-hidden className={styles.visual} data-visible={visible} />
            </div>
          </>
        )}
      </Transition>
    </section>
  );
}

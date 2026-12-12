'use client';

import { type ComponentPropsWithRef, useEffect, useRef, useState } from 'react';
import { Button } from '~/components/button';
import { Icon } from '~/components/icon';
import { Text } from '~/components/text';
import { useTheme } from '~/components/theme-provider';
import { Transition } from '~/components/transition';
import styles from './code.module.css';

export function Code(props: ComponentPropsWithRef<'pre'>) {
  const [copied, setCopied] = useState(false);
  const { theme } = useTheme();
  const elementRef = useRef<HTMLPreElement>(null);
  const copyTimeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lang = props.className?.split('-')[1];

  useEffect(() => () => clearTimeout(copyTimeout.current), []);

  const handleCopy = () => {
    clearTimeout(copyTimeout.current);
    navigator.clipboard.writeText(elementRef.current?.textContent ?? '').catch(() => {});

    setCopied(true);

    copyTimeout.current = setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <div className={styles.code} data-theme={theme}>
      {!!lang && (
        <Text secondary size="s" className={styles.lang}>
          {lang}
        </Text>
      )}
      <pre ref={elementRef} {...props} />
      <div className={styles.actions}>
        <Button iconOnly onClick={handleCopy} aria-label="Copy">
          <span className={styles.copyIcon}>
            <Transition in={!copied}>
              {({ visible, nodeRef }) => (
                <Icon ref={nodeRef} icon="copy" data-visible={visible} />
              )}
            </Transition>
            <Transition in={copied}>
              {({ visible, nodeRef }) => (
                <Icon ref={nodeRef} icon="check" data-visible={visible} />
              )}
            </Transition>
          </span>
        </Button>
      </div>
    </div>
  );
}

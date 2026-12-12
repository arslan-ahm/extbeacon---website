'use client';

import { useReducedMotion, useSpring } from 'motion/react';
import { type ComponentPropsWithRef, memo, useEffect, useRef } from 'react';
import { VisuallyHidden } from '~/components/visually-hidden';
import { delay } from '~/utils/delay';
import { classes } from '~/utils/style';
import styles from './decoder-text.module.css';
import { type Char, shuffle } from './shuffle';

export interface DecoderTextProps extends ComponentPropsWithRef<'span'> {
  text: string;
  start?: boolean;
  delay?: number;
}

export const DecoderText = memo(function DecoderText({
  text,
  start = true,
  delay: startDelay = 0,
  className,
  ...rest
}: DecoderTextProps) {
  const output = useRef<Char[]>([{ type: 'glyph', value: '' }]);
  const container = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const decoderSpring = useSpring(0, { stiffness: 8, damping: 5 });

  useEffect(() => {
    const containerInstance = container.current;
    if (!containerInstance) return;
    const content = text.split('');
    let cancelled = false;

    // Build the characters as DOM nodes (no innerHTML) so text is never parsed as markup.
    const renderOutput = () => {
      const fragment = document.createDocumentFragment();
      for (const item of output.current) {
        const span = document.createElement('span');
        span.className = styles[item.type] ?? '';
        span.textContent = item.value;
        fragment.appendChild(span);
      }
      containerInstance.replaceChildren(fragment);
    };

    const unsubscribeSpring = decoderSpring.on('change', value => {
      output.current = shuffle(content, output.current, value);
      renderOutput();
    });

    const startSpring = async () => {
      await delay(startDelay);
      if (!cancelled) decoderSpring.set(content.length);
    };

    if (start && !reduceMotion) {
      startSpring();
    }

    if (reduceMotion) {
      output.current = content.map(value => ({ type: 'value', value }));
      renderOutput();
    }

    return () => {
      cancelled = true;
      unsubscribeSpring();
    };
  }, [decoderSpring, reduceMotion, start, startDelay, text]);

  return (
    <span className={classes(styles.text, className)} {...rest}>
      <VisuallyHidden className={styles.label}>{text}</VisuallyHidden>
      <span aria-hidden className={styles.content} ref={container} />
    </span>
  );
});

'use client';

import { useReducedMotion } from 'motion/react';
import type { ComponentPropsWithRef } from 'react';
import { Text } from '~/components/text';
import { classes, cssProps } from '~/utils/style';
import styles from './loader.module.css';

export interface LoaderProps extends ComponentPropsWithRef<'div'> {
  width?: number;
  height?: number;
  text?: string;
  center?: boolean;
}

export function Loader({
  className,
  style,
  width = 32,
  height = 4,
  text = 'Loading...',
  center,
  ref,
  ...rest
}: LoaderProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <Text className={classes(styles.text, className)} weight="medium" {...rest}>
        {text}
      </Text>
    );
  }

  return (
    <div
      ref={ref}
      className={classes(styles.loader, className)}
      data-center={center}
      style={cssProps({ width, height }, style)}
      {...rest}
    >
      <div className={styles.span} />
    </div>
  );
}

'use client';

import { type ComponentPropsWithRef, useId } from 'react';
import { classes } from '~/utils/style';
import styles from './monogram.module.css';

export interface MonogramProps extends ComponentPropsWithRef<'svg'> {
  highlight?: boolean;
}

/**
 * ExtBeacon mark: a beacon (dot) emitting two signal arcs.
 * Temporary mark until the Phase 2 brand identity lands.
 */
export function Monogram({ highlight, className, ...props }: MonogramProps) {
  const id = useId();
  const clipId = `${id}monogram-clip`;

  return (
    <svg
      aria-hidden
      className={classes(styles.monogram, className)}
      width="48"
      height="29"
      viewBox="0 0 48 29"
      {...props}
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M18 14.5a6 6 0 1 1 12 0 6 6 0 0 1-12 0ZM9.2 4.6l3.2 2.3a12.4 12.4 0 0 0 0 15.2l-3.2 2.3a16.4 16.4 0 0 1 0-19.8Zm29.6 0a16.4 16.4 0 0 1 0 19.8l-3.2-2.3a12.4 12.4 0 0 0 0-15.2l3.2-2.3ZM3.2.4 6.4 2.7a20.5 20.5 0 0 0 0 23.6l-3.2 2.3a24.5 24.5 0 0 1 0-28.2Zm41.6 0a24.5 24.5 0 0 1 0 28.2l-3.2-2.3a20.5 20.5 0 0 0 0-23.6L44.8.4Z" />
        </clipPath>
      </defs>
      <rect clipPath={`url(#${clipId})`} width="100%" height="100%" />
      {highlight && (
        <g clipPath={`url(#${clipId})`}>
          <rect className={styles.highlight} width="100%" height="100%" />
        </g>
      )}
    </svg>
  );
}

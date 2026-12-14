import type { ComponentPropsWithRef } from 'react';
import { classes } from '~/utils/style';
import styles from './logo.module.css';
import { ORB_CELL, ORB_RADIUS, orbCells } from './orb-cells';

export interface LogoMarkProps extends ComponentPropsWithRef<'svg'> {
  size?: number;
}

/** The N15 Pixel Orb. Cells use currentColor; the one accent cell is always Ember. */
export function LogoMark({ size = 32, className, ...rest }: LogoMarkProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={classes(styles.mark, className)}
      {...rest}
    >
      {orbCells.map(cell => (
        <rect
          key={`${cell.row}-${cell.col}`}
          x={cell.x}
          y={cell.y}
          width={ORB_CELL}
          height={ORB_CELL}
          rx={ORB_RADIUS}
          className={cell.accent ? styles.accent : undefined}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

/** Mark plus Urbanist wordmark. Decorative; the parent link carries the accessible name. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={classes(styles.logo, className)}>
      <LogoMark size={28} />
      <span className={styles.wordmark} aria-hidden>
        ExtBeacon
      </span>
    </span>
  );
}

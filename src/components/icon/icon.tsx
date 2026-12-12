import type { ComponentPropsWithRef } from 'react';
import { classes } from '~/utils/style';
import styles from './icon.module.css';
import sprites from './icons.svg';

export type IconName =
  | 'send'
  | 'arrow-right'
  | 'arrow-left'
  | 'chevron-right'
  | 'github'
  | 'linkedin'
  | 'menu'
  | 'figma'
  | 'copy'
  | 'error'
  | 'check'
  | 'link'
  | 'close'
  | 'pause'
  | 'play'
  | 'bluesky';

export interface IconProps extends ComponentPropsWithRef<'svg'> {
  icon: IconName;
  size?: number;
}

export function Icon({ icon, className, size, ...rest }: IconProps) {
  return (
    <svg
      aria-hidden
      className={classes(styles.icon, className)}
      width={size ?? 24}
      height={size ?? 24}
      {...rest}
    >
      <use href={`${sprites.src}#${icon}`} />
    </svg>
  );
}

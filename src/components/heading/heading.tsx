import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';
import { classes } from '~/utils/style';
import styles from './heading.module.css';

export type HeadingLevel = 0 | 1 | 2 | 3 | 4 | 5;

type HeadingProps<T extends ElementType = 'h1'> = {
  as?: T;
  level?: HeadingLevel;
  align?: 'auto' | 'start' | 'center';
  weight?: 'regular' | 'medium' | 'bold';
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithRef<T>, 'as'>;

export function Heading<T extends ElementType = 'h1'>({
  children,
  level = 1,
  as,
  align = 'auto',
  weight = 'medium',
  className,
  ...rest
}: HeadingProps<T>) {
  const clampedLevel = Math.min(Math.max(level, 0), 5);
  const Component: ElementType =
    as ?? (`h${Math.max(clampedLevel, 1)}` as `h${1 | 2 | 3 | 4 | 5}`);

  return (
    <Component
      className={classes(styles.heading, className)}
      data-align={align}
      data-weight={weight}
      data-level={clampedLevel}
      {...rest}
    >
      {children}
    </Component>
  );
}

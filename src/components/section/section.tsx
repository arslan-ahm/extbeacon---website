import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';
import { classes } from '~/utils/style';
import styles from './section.module.css';

type SectionProps<T extends ElementType = 'div'> = {
  as?: T;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithRef<T>, 'as'>;

export function Section<T extends ElementType = 'div'>({
  as,
  children,
  className,
  ...rest
}: SectionProps<T>) {
  const Component: ElementType = as ?? 'div';

  return (
    <Component className={classes(styles.section, className)} {...rest}>
      {children}
    </Component>
  );
}

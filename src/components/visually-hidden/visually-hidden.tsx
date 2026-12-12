import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';
import { classes } from '~/utils/style';
import styles from './visually-hidden.module.css';

type VisuallyHiddenProps<T extends ElementType = 'span'> = {
  as?: T;
  className?: string;
  showOnFocus?: boolean;
  visible?: boolean;
  children?: ReactNode;
} & Omit<ComponentPropsWithRef<T>, 'as'>;

export function VisuallyHidden<T extends ElementType = 'span'>({
  className,
  showOnFocus,
  as,
  children,
  visible,
  ...rest
}: VisuallyHiddenProps<T>) {
  const Component: ElementType = as ?? 'span';

  return (
    <Component
      className={classes(styles.hidden, className)}
      data-hidden={!visible && !showOnFocus}
      data-show-on-focus={showOnFocus}
      {...rest}
    >
      {children}
    </Component>
  );
}

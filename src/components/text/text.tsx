import type { ComponentPropsWithRef, ElementType, ReactNode } from 'react';
import { classes } from '~/utils/style';
import styles from './text.module.css';

export type TextSize = 'xl' | 'l' | 'm' | 's' | 'xs';

type TextProps<T extends ElementType = 'span'> = {
  as?: T;
  size?: TextSize;
  align?: 'auto' | 'start' | 'center';
  weight?: 'auto' | 'regular' | 'medium' | 'bold';
  secondary?: boolean;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithRef<T>, 'as' | 'size'>;

export function Text<T extends ElementType = 'span'>({
  children,
  size = 'm',
  as,
  align = 'auto',
  weight = 'auto',
  secondary,
  className,
  ...rest
}: TextProps<T>) {
  const Component: ElementType = as ?? 'span';

  return (
    <Component
      className={classes(styles.text, className)}
      data-align={align}
      data-size={size}
      data-weight={weight}
      data-secondary={secondary}
      {...rest}
    >
      {children}
    </Component>
  );
}

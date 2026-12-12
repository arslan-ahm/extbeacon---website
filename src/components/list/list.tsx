import type { ComponentPropsWithoutRef, ComponentPropsWithRef, Ref } from 'react';
import { classes } from '~/utils/style';
import styles from './list.module.css';

export interface ListProps extends ComponentPropsWithoutRef<'ul'> {
  ordered?: boolean;
  ref?: Ref<HTMLUListElement | HTMLOListElement>;
}

export function List({ ordered, children, className, ref, ...rest }: ListProps) {
  const listClass = classes(styles.list, className);

  return ordered ? (
    <ol className={listClass} ref={ref as Ref<HTMLOListElement>} {...rest}>
      {children}
    </ol>
  ) : (
    <ul className={listClass} ref={ref as Ref<HTMLUListElement>} {...rest}>
      {children}
    </ul>
  );
}

export function ListItem({ children, ...rest }: ComponentPropsWithRef<'li'>) {
  return (
    <li className={styles.item} {...rest}>
      {children}
    </li>
  );
}

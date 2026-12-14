'use client';

import Link from 'next/link';
import type { ElementType, ReactNode, Ref } from 'react';
import { Icon, type IconName } from '~/components/icon';
import { Loader } from '~/components/loader';
import { Transition } from '~/components/transition';
import { classes } from '~/utils/style';
import styles from './button.module.css';

function isExternalLink(href?: string): boolean {
  return !!href?.includes('://');
}

export interface ButtonProps {
  href?: string;
  as?: ElementType;
  className?: string;
  secondary?: boolean;
  size?: 'm' | 's';
  loading?: boolean;
  loadingText?: string;
  icon?: IconName;
  iconEnd?: IconName;
  iconHoverShift?: boolean;
  iconOnly?: boolean;
  children?: ReactNode;
  rel?: string;
  target?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  style?: React.CSSProperties;
  ref?: Ref<HTMLElement>;
  // Pass-through for aria-*, data-* and other attributes
  [key: `aria-${string}` | `data-${string}`]: unknown;
}

export function Button({ href, ...rest }: ButtonProps) {
  if (isExternalLink(href) || !href) {
    return <ButtonContent href={href} {...rest} />;
  }

  return <ButtonContent as={Link} href={href} {...rest} />;
}

function ButtonContent({
  className,
  as,
  secondary,
  size = 'm',
  loading,
  loadingText = 'loading',
  icon,
  iconEnd,
  iconHoverShift,
  iconOnly,
  children,
  rel,
  target,
  href,
  disabled,
  ...rest
}: ButtonProps) {
  const isExternal = isExternalLink(href);
  const defaultComponent = href ? 'a' : 'button';
  const Component: ElementType = as ?? defaultComponent;

  return (
    <Component
      className={classes(styles.button, className)}
      data-loading={loading}
      data-icon-only={iconOnly}
      data-secondary={secondary}
      data-size={size}
      data-icon={icon}
      href={href}
      rel={rel || (isExternal ? 'noopener noreferrer' : undefined)}
      target={target || (isExternal ? '_blank' : undefined)}
      disabled={disabled}
      {...rest}
    >
      {!!icon && (
        <Icon
          className={styles.icon}
          size={20}
          data-start={!iconOnly}
          data-shift={iconHoverShift}
          icon={icon}
        />
      )}
      {!!children && <span className={styles.text}>{children}</span>}
      {!!iconEnd && (
        <Icon
          className={styles.icon}
          size={20}
          data-end={!iconOnly}
          data-shift={iconHoverShift}
          icon={iconEnd}
        />
      )}
      <Transition unmount in={loading}>
        {({ visible, nodeRef }) => (
          <Loader
            ref={nodeRef}
            className={styles.loader}
            width={32}
            text={loadingText}
            data-visible={visible}
          />
        )}
      </Transition>
    </Component>
  );
}

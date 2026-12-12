import NextLink from 'next/link';
import type { ComponentPropsWithRef } from 'react';
import { classes } from '~/utils/style';
import styles from './link.module.css';

// File extensions that can be linked to directly
const VALID_EXT = ['txt', 'png', 'jpg'];

function isAnchor(href?: string): boolean {
  const isValidExtension = VALID_EXT.includes(href?.split('.').pop() ?? '');
  return (
    !!href?.includes('://') ||
    href?.[0] === '#' ||
    !!href?.startsWith('mailto:') ||
    isValidExtension
  );
}

export interface LinkProps extends ComponentPropsWithRef<'a'> {
  secondary?: boolean;
}

export function Link({
  rel,
  target,
  children,
  secondary,
  className,
  href,
  ...rest
}: LinkProps) {
  const isExternal = !!href?.includes('://');
  const linkProps = {
    className: classes(styles.link, className),
    'data-secondary': secondary,
    rel: rel ?? (isExternal ? 'noreferrer noopener' : undefined),
    target: target ?? (isExternal ? '_blank' : undefined),
    ...rest,
  };

  if (!href || isAnchor(href)) {
    return (
      <a {...linkProps} href={href}>
        {children}
      </a>
    );
  }

  return (
    <NextLink {...linkProps} href={href}>
      {children}
    </NextLink>
  );
}

'use client';

import type { ReactNode } from 'react';
import { useNavigationStatus } from '~/lib/navigation-state';

/** The <main> landmark; dims while a page navigation is loading. */
export function MainContent({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const status = useNavigationStatus();

  return (
    <main
      id="main-content"
      className={className}
      tabIndex={-1}
      data-loading={status === 'loading'}
    >
      {children}
    </main>
  );
}

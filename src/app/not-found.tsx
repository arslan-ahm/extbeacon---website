import type { Metadata } from 'next';
import { ErrorPage } from '~/layouts/error';
import { SiteChrome } from '~/layouts/site-chrome';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

// Unmatched URLs sit outside the (site) group, so they get the same chrome here
export default function NotFound() {
  return (
    <SiteChrome>
      <ErrorPage error={{ status: 404 }} />
    </SiteChrome>
  );
}

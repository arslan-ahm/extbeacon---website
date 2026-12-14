import type { Metadata } from 'next';
import { ErrorPage } from '~/layouts/error';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

export default function NotFound() {
  return <ErrorPage error={{ status: 404 }} />;
}

import type { Metadata } from 'next';
import { ErrorPage } from '~/layouts/error';

export const metadata: Metadata = {
  title: { absolute: '404 | Redacted' },
  robots: { index: false },
};

export default function NotFound() {
  return <ErrorPage error={{ status: 404 }} />;
}

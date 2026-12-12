'use client';

import { useEffect } from 'react';
import { ErrorPage } from '~/layouts/error';

export default function RouteError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorPage error={error} />;
}

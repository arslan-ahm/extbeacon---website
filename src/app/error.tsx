'use client';

import { useEffect } from 'react';
import { ErrorPage } from '~/layouts/error';

export default function RouteError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ErrorPage error={error} retry={retry} />;
}

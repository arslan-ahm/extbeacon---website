'use client';

import { useEffect } from 'react';

// Last-resort boundary when the root layout itself fails. Kept dependency-free.
export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" data-theme="dark">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#111113',
          color: '#F4F4F1',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <main style={{ textAlign: 'center', padding: 24 }}>
          <h1>Something went wrong</h1>
          <p>Please refresh the page or try again in a moment.</p>
          <a href="/" style={{ color: '#FF5A1F' }}>
            Back to homepage
          </a>
        </main>
      </body>
    </html>
  );
}

'use client';

import { Button } from '~/components/button';
import sections from '~/features/sections/chapters.module.css';
import { PageHero } from '~/features/sections/page-hero';
import { WorldDriver } from '~/three/world/world-driver';
import { getErrorMessage } from './error-message';

/** How far the pixels gather on an error page: the orb stays broken, and the pointer still pushes it */
const BROKEN_ORB = 0.7;

/**
 * The 404 and error page: a broken Pixel Orb, one line of copy and a way home.
 * Without WebGL (or with reduced motion) the hero shows the static logo mark.
 * Pass `retry` from an error boundary to offer "Try again" as the main action.
 */
export function ErrorPage({ error, retry }: { error: unknown; retry?: () => void }) {
  const { summary, message } = getErrorMessage(error);

  return (
    <div id="error-page" className={sections.page}>
      <WorldDriver rootId="error-page" introCap={BROKEN_ORB} />
      <PageHero title={summary} subtitle={message}>
        {retry && (
          <Button onClick={retry} iconEnd="arrow-clockwise">
            Try again
          </Button>
        )}
        <Button href="/" secondary={!!retry} iconEnd="arrow-right">
          Back to home
        </Button>
      </PageHero>
    </div>
  );
}

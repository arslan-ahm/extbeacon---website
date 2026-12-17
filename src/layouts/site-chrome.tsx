import type { ReactNode } from 'react';
import { ViewTransition } from 'react';
import { Progress } from '~/components/progress';
import { SmoothScroll } from '~/components/smooth-scroll/smooth-scroll';
import { VisuallyHidden } from '~/components/visually-hidden';
import { projects } from '~/content/work';
import { getPostCount } from '~/lib/posts.server';
import { PageTransition } from '~/motion/page-transition';
import { QualityProvider } from '~/three/quality-context';
import { ThreeLayer } from '~/three/three-layer';
import { MainContent } from './main-content';
import { Navbar } from './navbar';
import styles from './root.module.css';

/**
 * The public site's chrome: skip link, navigation, the 3D scene and page transitions.
 * Used by the public layout and by the 404 page, so every public URL shares it.
 */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const hasArticles = (await getPostCount()) > 0;
  const hasWork = projects.length > 0;

  return (
    <>
      <Progress />
      <VisuallyHidden showOnFocus as="a" className={styles.skip} href="#main-content">
        Skip to main content
      </VisuallyHidden>
      <QualityProvider>
        <SmoothScroll />
        <Navbar hasArticles={hasArticles} hasWork={hasWork} />
        <ViewTransition>
          <MainContent className={styles.container}>{children}</MainContent>
        </ViewTransition>
        <ThreeLayer />
        <PageTransition />
      </QualityProvider>
    </>
  );
}

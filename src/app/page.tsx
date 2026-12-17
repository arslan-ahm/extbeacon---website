import { homeMeta } from '~/features/home/content';
import { Home } from '~/features/home/home';
import { Preloader } from '~/features/home/preloader';
import { pageMetadata } from '~/utils/meta';

export const metadata = pageMetadata({ ...homeMeta, path: '/' });

export default function HomePage() {
  return (
    <>
      {/* Outside the home stacking context, so it covers the navbar too */}
      <Preloader />
      <Home />
    </>
  );
}

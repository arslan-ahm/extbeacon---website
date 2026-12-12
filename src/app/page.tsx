import { homeMeta } from '~/features/home/content';
import { Home } from '~/features/home/home';
import { pageMetadata } from '~/utils/meta';

export const metadata = pageMetadata({ ...homeMeta, path: '/' });

// Prefetch the Draco decoder used by the 3D device models
export default function HomePage() {
  return (
    <>
      <link rel="prefetch" href="/draco/draco_wasm_wrapper.js" as="script" />
      <link
        rel="prefetch"
        href="/draco/draco_decoder.wasm"
        as="fetch"
        crossOrigin="anonymous"
      />
      <Home />
    </>
  );
}

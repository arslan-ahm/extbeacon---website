import { cp, mkdir } from 'node:fs/promises';

// Copy the Draco decoder shipped with three.js into /public so GLTFLoader can fetch it.
const src = 'node_modules/three/examples/jsm/libs/draco/gltf';
const out = 'public/draco';
const files = ['draco_decoder.wasm', 'draco_wasm_wrapper.js'];

try {
  await mkdir(out, { recursive: true });
  await Promise.all(files.map(file => cp(`${src}/${file}`, `${out}/${file}`)));
} catch (error) {
  // three may not be installed yet during a partial install; don't fail the install.
  console.warn(`[draco] skipped: ${(error as Error).message}`);
}

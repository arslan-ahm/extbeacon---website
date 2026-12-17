// Device collection gallery: five looks for the laptop, tablet and phone, to pick from.
// Built into one self-contained HTML file by build.ts (open docs/device-collection.html).
import {
  AmbientLight,
  Box3,
  BoxGeometry,
  Color,
  DirectionalLight,
  EdgesGeometry,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  type MeshStandardMaterial,
  type Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { roundedPlane, roundedSlab } from '../../src/three/geometry';

declare global {
  interface Window {
    __ASSETS: Record<string, string>;
  }
}

const EMBER = '#FF5A1F';
const INK = '#111113';

type DeviceKind = 'laptop' | 'tablet' | 'phone';

/* ------------------------------------------------------------------ assets */

const bytes = (b64: string) => Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;

function loadTexture(dataUri: string): Promise<Texture> {
  return new Promise(resolve => {
    const image = new Image();
    image.onload = () => {
      const t = new Texture(image);
      t.colorSpace = SRGBColorSpace;
      t.anisotropy = 8;
      t.needsUpdate = true;
      resolve(t);
    };
    image.src = dataUri;
  });
}

/* ------------------------------------------------------------------ styles */

interface Style {
  body: () => MeshStandardMaterial;
  bezel: () => MeshStandardMaterial;
  keys: () => MeshStandardMaterial;
  deck: () => MeshStandardMaterial;
  accent: string;
  /** Blueprint draws outlines over dark fills instead of lit metal */
  outline?: boolean;
}

const physical = (c: string, metalness: number, roughness: number, extra = {}) =>
  new MeshPhysicalMaterial({ color: c, metalness, roughness, ...extra });

const STYLES: Record<string, Style> = {
  studio: {
    body: () =>
      physical('#C9CBD0', 0.9, 0.3, { clearcoat: 0.35, clearcoatRoughness: 0.45 }),
    bezel: () => physical('#060607', 0, 0.12, { clearcoat: 1 }),
    keys: () => physical('#121214', 0.15, 0.62),
    deck: () => physical('#1B1B1E', 0.3, 0.7),
    accent: '#8E9096',
  },
  clay: {
    body: () => physical('#E9E6DF', 0, 0.85),
    bezel: () => physical('#2A2A2D', 0, 0.8),
    keys: () => physical('#D5D1C8', 0, 0.9),
    deck: () => physical('#DDD9D0', 0, 0.9),
    accent: '#C9C4B8',
  },
  obsidian: {
    body: () =>
      physical('#17171A', 0.95, 0.22, { clearcoat: 0.8, clearcoatRoughness: 0.2 }),
    bezel: () => physical('#000000', 0, 0.08, { clearcoat: 1 }),
    keys: () => physical('#0B0B0D', 0.3, 0.45),
    deck: () => physical('#0F0F11', 0.5, 0.4),
    accent: EMBER,
  },
  blueprint: {
    body: () => physical('#14171C', 0, 0.9),
    bezel: () => physical('#0B0C0F', 0, 0.9),
    keys: () => physical('#14171C', 0, 0.9),
    deck: () => physical('#14171C', 0, 0.9),
    accent: '#F4F4F1',
    outline: true,
  },
};

/** Blueprint look: draw each mesh's hard edges as lines in porcelain and ember. */
function outlineAll(root: Object3D, accent: string) {
  const meshes: Mesh[] = [];
  root.traverse(o => {
    if (
      (o as Mesh).isMesh &&
      !(o as Mesh).userData.screen &&
      !(o as InstancedMesh).isInstancedMesh
    ) {
      meshes.push(o as Mesh);
    }
  });
  for (const m of meshes) {
    const lines = new LineSegments(
      new EdgesGeometry(m.geometry, 25),
      new LineBasicMaterial({ color: m.userData.hot ? EMBER : accent })
    );
    m.add(lines);
  }
}

/* ----------------------------------------------------------------- devices */

const flat = (tex: Texture | null) =>
  new MeshBasicMaterial({
    map: tex ?? undefined,
    color: tex ? '#ffffff' : INK,
    toneMapped: false,
  });

/** Scale a texture to cover a screen of the given aspect, so nothing stretches. */
function cover(tex: Texture, aspect: number): Texture {
  const t = tex.clone();
  t.needsUpdate = true;
  const img = tex.image as HTMLImageElement;
  const ia = img.width / img.height;
  if (ia > aspect) {
    t.repeat.set(aspect / ia, 1);
    t.offset.set((1 - aspect / ia) / 2, 0);
  } else {
    t.repeat.set(1, ia / aspect);
    t.offset.set(0, (1 - ia / aspect) / 2);
  }
  return t;
}

function screenMesh(w: number, h: number, r: number, tex: Texture | null) {
  const m = new Mesh(roundedPlane(w, h, r), flat(tex ? cover(tex, w / h) : null));
  m.userData.screen = true;
  return m;
}

function keyboard(style: Style) {
  const rows: number[][] = [
    Array(14).fill(1),
    Array(14).fill(1),
    [1.5, ...Array(12).fill(1), 1.5],
    [1.75, ...Array(11).fill(1), 2.25],
    [2.25, ...Array(10).fill(1), 2.75],
    [1, 1, 1, 1.25, 5.5, 1.25, 1, 1, 1],
  ];
  const pitch = 0.188;
  const size = 0.158;
  const keys: { x: number; y: number; w: number; h: number }[] = [];
  rows.forEach((row, r) => {
    const total = row.reduce((a, b) => a + b, 0);
    let x = (-total * pitch) / 2;
    const h = r === 0 ? size * 0.55 : size;
    const y = 0.5 - r * pitch - (r === 0 ? 0.035 : 0);
    for (const w of row) {
      keys.push({ x: x + (w * pitch) / 2, y, w: w * pitch - (pitch - size), h });
      x += w * pitch;
    }
  });
  const mesh = new InstancedMesh(new BoxGeometry(1, 1, 0.018), style.keys(), keys.length);
  const m4 = new Matrix4();
  keys.forEach((k, i) => {
    m4.makeScale(k.w, k.h, 1).setPosition(k.x, k.y, 0.012);
    mesh.setMatrixAt(i, m4);
  });
  return mesh;
}

function makeLaptop(style: Style, tex: Texture | null): Group {
  const g = new Group();
  const W = 3.04;
  const D = 2.12;
  const BASE = 0.11;
  const LID = 2.0;

  const base = new Mesh(roundedSlab(W, D, BASE, 0.14, 0.025), style.body());
  base.rotation.x = -Math.PI / 2;
  g.add(base);

  const deckGroup = new Group();
  deckGroup.position.y = BASE + 0.001;
  deckGroup.rotation.x = -Math.PI / 2;
  const deck = new Mesh(roundedPlane(2.74, 1.2, 0.05), style.deck());
  deck.position.y = 0.31;
  deckGroup.add(deck);
  if (!style.outline) {
    const k = keyboard(style);
    k.position.y = 0.31;
    deckGroup.add(k);
  }
  const pad = new Mesh(roundedPlane(1.16, 0.64, 0.05), style.deck());
  pad.position.y = -0.66;
  pad.userData.hot = style.outline;
  deckGroup.add(pad);
  g.add(deckGroup);

  const lid = new Group();
  lid.position.set(0, BASE + 0.004, -D / 2 + 0.02);
  lid.rotation.x = -0.26;
  const lidInner = new Group();
  lidInner.position.y = LID / 2;
  const shell = new Mesh(roundedSlab(W, LID, 0.05, 0.14, 0.012), style.body());
  shell.position.z = -0.05;
  const bezel = new Mesh(roundedPlane(W - 0.03, LID - 0.03, 0.125), style.bezel());
  bezel.position.z = 0.0015;
  const screen = screenMesh(2.84, 1.775, 0.05, tex);
  screen.position.set(0, 0.045, 0.003);
  lidInner.add(shell, bezel, screen);
  lid.add(lidInner);
  g.add(lid);

  if (style.accent === EMBER) {
    const strip = new Mesh(
      new BoxGeometry(0.5, 0.012, 0.012),
      new MeshBasicMaterial({ color: EMBER })
    );
    strip.position.set(0, BASE - 0.02, D / 2 - 0.004);
    g.add(strip);
  }
  g.position.y = -0.8;
  return g;
}

function makeTablet(style: Style, tex: Texture | null): Group {
  const g = new Group();
  const body = new Mesh(roundedSlab(2.48, 1.79, 0.062, 0.17, 0.018), style.body());
  body.position.z = -0.062;
  const bezel = new Mesh(roundedPlane(2.46, 1.77, 0.16), style.bezel());
  bezel.position.z = 0.0015;
  const screen = screenMesh(2.32, 1.612, 0.09, tex);
  screen.position.z = 0.003;
  g.add(body, bezel, screen);
  const cam = new Mesh(
    roundedPlane(0.02, 0.02, 0.01),
    new MeshBasicMaterial({ color: '#141416' })
  );
  cam.position.set(0, 0.85, 0.004);
  g.add(cam);
  return g;
}

function makePhone(style: Style, tex: Texture | null): Group {
  const g = new Group();
  const body = new Mesh(roundedSlab(0.72, 1.5, 0.078, 0.115, 0.022), style.body());
  body.position.z = -0.078;
  const bezel = new Mesh(roundedPlane(0.708, 1.488, 0.109), style.bezel());
  bezel.position.z = 0.0015;
  const screen = screenMesh(0.68, 1.474, 0.095, tex);
  screen.position.z = 0.003;
  const island = new Mesh(
    roundedPlane(0.2, 0.052, 0.026),
    new MeshBasicMaterial({ color: '#030304' })
  );
  island.position.set(0, 0.7, 0.0055);
  island.userData.hot = true;
  g.add(body, bezel, screen, island);
  g.scale.setScalar(1.5);
  return g;
}

const BUILD: Record<DeviceKind, (s: Style, t: Texture | null) => Group> = {
  laptop: makeLaptop,
  tablet: makeTablet,
  phone: makePhone,
};

/* ----------------------------------------------------------- starter models */

/** Serves the Draco decoder from the page itself, so the file works with no server. */
class InlineDraco extends DRACOLoader {
  _loadLibrary(): Promise<string> {
    return Promise.resolve(window.__ASSETS.dracoJs as string);
  }
}

async function makeStarter(kind: 'laptop' | 'phone', tex: Texture): Promise<Group> {
  const draco = new InlineDraco();
  draco.setDecoderConfig({ type: 'js' });
  const loader = new GLTFLoader();
  loader.setDRACOLoader(draco);
  const data = bytes(
    kind === 'laptop' ? window.__ASSETS.macbook : window.__ASSETS.iphone
  );
  const gltf = await new Promise<{ scene: Group }>((res, rej) =>
    loader.parse(data, '', res as never, rej)
  );
  const root = gltf.scene;
  const toRemove: Object3D[] = [];
  root.traverse(o => {
    if (o.name === 'Logo') toRemove.push(o);
    const mesh = o as Mesh;
    if (mesh.isMesh && o.name === 'Screen') {
      const t = tex.clone();
      t.flipY = false;
      t.needsUpdate = true;
      mesh.material = new MeshBasicMaterial({ map: t, toneMapped: false });
    }
  });
  for (const o of toRemove) o.parent?.remove(o);

  const box = new Box3().setFromObject(root);
  const size = box.getSize(new Vector3());
  const target = kind === 'laptop' ? 3.1 : 2.3;
  const scale = target / (kind === 'laptop' ? Math.max(size.x, size.z) : size.y);
  root.scale.setScalar(scale);
  const g = new Group();
  const b2 = new Box3().setFromObject(root);
  const c = b2.getCenter(new Vector3());
  root.position.sub(c);
  g.add(root);
  return g;
}

/* ------------------------------------------------------------------- tiles */

interface Tile {
  el: HTMLElement;
  scene: Scene;
  camera: PerspectiveCamera;
  group: Group;
  dragging: boolean;
  rx: number;
  ry: number;
  phase: number;
}

const tiles: Tile[] = [];

function addTile(el: HTMLElement, model: Group, kind: DeviceKind, env: Texture) {
  const scene = new Scene();
  scene.environment = env;
  scene.add(new AmbientLight('#ffffff', 0.5));
  const key = new DirectionalLight('#ffffff', 1.4);
  key.position.set(3, 6, 5);
  scene.add(key);
  const group = new Group();
  group.add(model);
  scene.add(group);
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  const dist = kind === 'laptop' ? 7.2 : kind === 'tablet' ? 5.9 : 5.6;
  camera.position.set(0, 0.5, dist);
  camera.lookAt(0, kind === 'laptop' ? 0.1 : 0, 0);
  const tile: Tile = {
    el,
    scene,
    camera,
    group,
    dragging: false,
    rx: 0,
    ry: 0,
    phase: Math.random() * 6,
  };
  tiles.push(tile);

  el.addEventListener('pointerdown', e => {
    tile.dragging = true;
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (!tile.dragging) return;
    tile.ry += e.movementX * 0.01;
    tile.rx = Math.max(-0.6, Math.min(0.6, tile.rx + e.movementY * 0.006));
  });
  const end = () => {
    tile.dragging = false;
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

/* -------------------------------------------------------------------- page */

const COLLECTIONS = [
  {
    id: 'starter',
    name: 'A. Starter set',
    note: 'The original models from the first commit (MacBook and iPhone). No tablet existed, so none is shown. Carries an Apple look; the logo is removed here.',
  },
  {
    id: 'studio',
    name: 'B. Studio',
    note: 'Our own silver aluminium devices, the version you just saw.',
  },
  {
    id: 'clay',
    name: 'C. Clay',
    note: 'Matte off-white devices. Soft and calm; the screen is the only colour.',
  },
  {
    id: 'obsidian',
    name: 'D. Obsidian',
    note: 'Black metal with an Ember accent. Strongest brand fit on the dark theme.',
  },
  {
    id: 'blueprint',
    name: 'E. Blueprint',
    note: 'Dark fills with Porcelain and Ember outlines. Technical and distinctive.',
  },
] as const;

const LABEL: Record<DeviceKind, string> = {
  laptop: 'Laptop',
  tablet: 'Tablet',
  phone: 'Phone',
};

async function main() {
  const canvas = document.getElementById('gl') as HTMLCanvasElement;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
  renderer.setClearColor(new Color(INK));
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const [laptopTex, tabletTex, phoneTex] = await Promise.all([
    loadTexture(window.__ASSETS.screenLaptop),
    loadTexture(window.__ASSETS.screenTablet),
    loadTexture(window.__ASSETS.screenPhone),
  ]);
  const screens: Record<DeviceKind, Texture> = {
    laptop: laptopTex,
    tablet: tabletTex,
    phone: phoneTex,
  };

  const root = document.getElementById('collections') as HTMLElement;
  const saved = localStorage.getItem('device-collection-pick');
  const bar = document.getElementById('pick') as HTMLElement;
  const choose = (id: string) => {
    localStorage.setItem('device-collection-pick', id);
    const c = COLLECTIONS.find(x => x.id === id);
    bar.textContent = c
      ? `Your pick: ${c.name}. Tell Claude "${c.name}" to add it.`
      : 'Nothing picked yet';
    for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-choose]')) {
      const on = btn.dataset.choose === id;
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? 'Picked' : 'Pick this collection';
    }
  };

  for (const c of COLLECTIONS) {
    const section = document.createElement('section');
    section.innerHTML = `<header><div><h2>${c.name}</h2><p>${c.note}</p></div><button data-choose="${c.id}" aria-pressed="false">Pick this collection</button></header><div class="row"></div>`;
    root.append(section);
    const row = section.querySelector('.row') as HTMLElement;
    const kinds: DeviceKind[] =
      c.id === 'starter' ? ['laptop', 'phone'] : ['laptop', 'tablet', 'phone'];
    for (const kind of kinds) {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `<div class="view"></div><span>${LABEL[kind]}</span>`;
      row.append(card);
      const model =
        c.id === 'starter'
          ? await makeStarter(kind as 'laptop' | 'phone', screens[kind])
          : (() => {
              const style = STYLES[c.id] as Style;
              const m = BUILD[kind](style, screens[kind]);
              if (style.outline) outlineAll(m, style.accent);
              return m;
            })();
      addTile(card.querySelector('.view') as HTMLElement, model, kind, env);
    }
  }
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-choose]')) {
    btn.addEventListener('click', () => choose(btn.dataset.choose as string));
  }
  choose(saved ?? '');

  const frame = (time: number) => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (
      canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
      canvas.height !== Math.floor(h * renderer.getPixelRatio())
    ) {
      renderer.setSize(w, h, false);
    }
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    for (const t of tiles) {
      const r = t.el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h || r.width === 0) continue;
      const idle = t.dragging ? 0 : Math.sin(time / 1500 + t.phase) * 0.5;
      t.group.rotation.y = t.ry + idle;
      t.group.rotation.x = t.rx;
      t.camera.aspect = r.width / r.height;
      t.camera.updateProjectionMatrix();
      const bottom = h - r.bottom;
      renderer.setViewport(r.left, bottom, r.width, r.height);
      renderer.setScissor(r.left, bottom, r.width, r.height);
      renderer.render(t.scene, t.camera);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  document.documentElement.dataset.ready = '';
}

main();

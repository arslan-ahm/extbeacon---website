// Served from /public/models so they're fetched only when a model is shown
const iphone11 = '/models/iphone-11.glb';
const macbookPro = '/models/macbook-pro.glb';

export const ModelAnimationType = {
  SpringUp: 'spring-up',
  LaptopOpen: 'laptop-open',
} as const;

export type ModelAnimation = (typeof ModelAnimationType)[keyof typeof ModelAnimationType];

export interface Vector3Like {
  x: number;
  y: number;
  z: number;
}

export interface DeviceModel {
  url: string;
  width: number;
  height: number;
  position: Vector3Like;
  animation: ModelAnimation;
}

export const deviceModels = {
  phone: {
    url: iphone11,
    width: 374,
    height: 512,
    position: { x: 0, y: 0, z: 0 },
    animation: ModelAnimationType.SpringUp,
  },
  laptop: {
    url: macbookPro,
    width: 1280,
    height: 800,
    position: { x: 0, y: 0, z: 0 },
    animation: ModelAnimationType.LaptopOpen,
  },
} satisfies Record<string, DeviceModel>;

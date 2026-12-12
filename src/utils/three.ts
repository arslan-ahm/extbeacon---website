import {
  Cache,
  type Light,
  type Material,
  type Mesh,
  type Object3D,
  type Texture,
  TextureLoader,
  type WebGLRenderer,
} from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Enable caching for all loaders
Cache.enabled = true;

const dracoLoader = new DRACOLoader();
const gltfLoader = new GLTFLoader();
dracoLoader.setDecoderPath('/draco/');
gltfLoader.setDRACOLoader(dracoLoader);

/**
 * GLTF model loader configured with draco decoder
 */
export const modelLoader = gltfLoader;
export const textureLoader = new TextureLoader();

function isMesh(object: Object3D): object is Mesh {
  return (object as Mesh).isMesh === true;
}

/**
 * Clean up a scene's materials and geometry
 */
export function cleanScene(scene?: Object3D | null): void {
  scene?.traverse(object => {
    if (!isMesh(object)) return;

    object.geometry.dispose();

    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of materials) {
      cleanMaterial(material);
    }
  });
}

function isTexture(value: unknown): value is Texture {
  return !!value && typeof value === 'object' && 'minFilter' in value;
}

/**
 * Clean up and dispose of a material
 */
export function cleanMaterial(material: Material): void {
  material.dispose();

  for (const value of Object.values(material)) {
    if (isTexture(value)) {
      value.dispose();

      // Close GLTF bitmap textures
      const data = value.source?.data as { close?: () => void } | undefined;
      data?.close?.();
    }
  }
}

/**
 * Clean up and dispose of a renderer
 */
export function cleanRenderer(renderer?: WebGLRenderer | null): void {
  renderer?.dispose();
}

/**
 * Clean up lights by removing them from their parent
 */
export function removeLights(lights: readonly Light[] = []): void {
  for (const light of lights) {
    light.parent?.remove(light);
  }
}

/**
 * Get child by name
 */
export function getChild(name: string, object: Object3D): Object3D | undefined {
  let node: Object3D | undefined;

  object.traverse(child => {
    if (child.name === name) {
      node = child;
    }
  });

  return node;
}

import { ExtrudeGeometry, Shape, ShapeGeometry } from 'three';

/** A rounded rectangle centred on the origin, in the XY plane. */
export function roundedRectShape(width: number, height: number, radius: number): Shape {
  const r = Math.min(radius, width / 2, height / 2);
  const x = -width / 2;
  const y = -height / 2;
  const shape = new Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

/**
 * A rounded slab: `width` × `height` in XY, `depth` thick along Z, spanning z ∈ [0, depth].
 * The bevel softens every edge; the outline is shrunk by the bevel so the outer size is exact.
 */
export function roundedSlab(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevel = Math.min(0.02, depth / 4)
): ExtrudeGeometry {
  const shape = roundedRectShape(width - bevel * 2, height - bevel * 2, radius - bevel);
  const geometry = new ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 12,
  });
  geometry.translate(0, 0, bevel);
  return geometry;
}

/** A flat rounded rectangle whose UVs run 0..1 across it (ShapeGeometry's don't). */
export function roundedPlane(
  width: number,
  height: number,
  radius: number
): ShapeGeometry {
  const geometry = new ShapeGeometry(roundedRectShape(width, height, radius), 16);
  const position = geometry.getAttribute('position');
  const uv = geometry.getAttribute('uv');
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
  }
  uv.needsUpdate = true;
  return geometry;
}

/**
 * Texture repeat/offset that makes an image `cover` a screen without stretching,
 * cropping equally from both sides. Captures are validated to match their screen,
 * so in practice this is the identity; it guards video loops and future sizes.
 */
export function coverUv(
  imageAspect: number,
  screenAspect: number
): { repeat: [number, number]; offset: [number, number] } {
  if (!(imageAspect > 0) || !(screenAspect > 0)) {
    return { repeat: [1, 1], offset: [0, 0] };
  }
  if (imageAspect > screenAspect) {
    // Image is wider than the screen: crop the sides
    const x = screenAspect / imageAspect;
    return { repeat: [x, 1], offset: [(1 - x) / 2, 0] };
  }
  const y = imageAspect / screenAspect;
  return { repeat: [1, y], offset: [0, (1 - y) / 2] };
}

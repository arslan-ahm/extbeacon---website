/** Texture width for the stage targets; rows per stage = ceil(count / WIDTH). */
export const TARGET_WIDTH = 256;

/**
 * The pixel field. Each instance reads where it sits in the `from` and `to` shapes
 * from a float texture, then travels between them: it bursts outward and swirls
 * mid-flight (sin(π·t)), tumbles, and settles. Every voxel starts a little later
 * than the last (aSeed), so shapes dissolve and rebuild as a wave, not all at once.
 * The pointer pushes voxels away; a highlight lights one process pillar in Ember.
 */
export const voxelVertex = /* glsl */ `
  uniform sampler2D uTargets;
  uniform int uRows;
  uniform int uFrom;
  uniform int uTo;
  uniform float uT;
  uniform float uTime;
  uniform float uIntro;
  uniform vec3 uPointer;
  uniform float uPointerStrength;
  uniform float uHighlightX;
  uniform float uHighlight;
  uniform float uVelocity;
  attribute float aSeed;
  varying float vEmber;

  vec4 target(int stage) {
    int id = gl_InstanceID;
    return texelFetch(uTargets, ivec2(id % ${TARGET_WIDTH}, id / ${TARGET_WIDTH} + stage * uRows), 0);
  }

  vec3 hash3(float n) {
    return fract(sin(vec3(n, n + 1.0, n + 2.0)) * vec3(43758.5453, 22578.1459, 19642.349));
  }

  float easeInOut(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  mat3 rotateAxis(vec3 axis, float angle) {
    float s = sin(angle);
    float c = cos(angle);
    float oc = 1.0 - c;
    return mat3(
      oc * axis.x * axis.x + c, oc * axis.x * axis.y + axis.z * s, oc * axis.z * axis.x - axis.y * s,
      oc * axis.x * axis.y - axis.z * s, oc * axis.y * axis.y + c, oc * axis.y * axis.z + axis.x * s,
      oc * axis.z * axis.x + axis.y * s, oc * axis.y * axis.z - axis.x * s, oc * axis.z * axis.z + c
    );
  }

  void main() {
    vec4 a = target(uFrom);
    vec4 b = target(uTo);
    vec3 dir = normalize(hash3(aSeed * 91.7) - 0.5);

    // Staggered morph: each voxel waits its turn, then eases across
    float lt = clamp((uT - aSeed * 0.3) / 0.7, 0.0, 1.0);
    float e = easeInOut(lt);
    float burst = sin(3.14159265 * lt);

    vec3 p = mix(a.xyz, b.xyz, e) + dir * burst * (1.0 + aSeed * 1.6);
    float swirl = burst * (aSeed - 0.5) * 2.2;
    p.xz = mat2(cos(swirl), -sin(swirl), sin(swirl), cos(swirl)) * p.xz;
    float s = mix(abs(a.w), abs(b.w), e);

    // First load: the pixels fly in from a wide cloud and grow into place
    float ie = easeInOut(clamp((uIntro - aSeed * 0.45) / 0.55, 0.0, 1.0));
    vec3 cloud = dir * (5.0 + aSeed * 7.0) + vec3(0.0, 0.0, -3.0);
    p = mix(cloud, p, ie);
    s *= ie;

    // Idle breathing, and a shiver that follows scroll speed
    p += dir * (sin(uTime * 1.3 + aSeed * 6.2831) * 0.012 + uVelocity * 0.004 * aSeed);

    // The pointer nudges nearby voxels aside: a small, local ripple, not a scatter
    vec3 away = p - uPointer;
    float push = (1.0 - smoothstep(0.0, 0.9, length(away))) * uPointerStrength;
    p += normalize(away + vec3(0.0, 0.0, 0.001)) * push * 0.22;

    mat3 r = rotateAxis(dir, burst * 3.0 + push * 0.35);
    csm_Position = r * position * s + p;
    csm_Normal = r * normal;

    float emberA = a.w < 0.0 ? 1.0 : 0.0;
    float emberB = b.w < 0.0 ? 1.0 : 0.0;
    vEmber = mix(emberA, emberB, e);
    float lit = uHighlight * (1.0 - smoothstep(0.35, 0.6, abs(b.x - uHighlightX)));
    vEmber = max(vEmber, lit * e);
  }
`;

export const voxelFragment = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uEmber;
  uniform float uGlow;
  varying float vEmber;

  void main() {
    csm_DiffuseColor = vec4(mix(uBase, uEmber, vEmber), 1.0);
    csm_Emissive = uEmber * vEmber * uGlow;
  }
`;

/** Device screens appear pixel by pixel, each cell flashing Ember as it lands. */
export const screenVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const screenFragment = /* glsl */ `
  uniform sampler2D map;
  uniform float uReveal;
  uniform vec2 uGrid;
  uniform vec3 uEmber;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vec2 cell = floor(vUv * uGrid);
    float h = hash(cell) * 0.85;
    if (h >= uReveal) discard;
    vec4 color = texture2D(map, vUv);
    float edge = smoothstep(0.0, 0.12, uReveal - h);
    gl_FragColor = vec4(mix(uEmber * 1.6, color.rgb, edge), 1.0);
    #include <colorspace_fragment>
  }
`;

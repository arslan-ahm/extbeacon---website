'use client';

import {
  type AnimationPlaybackControls,
  animate,
  useReducedMotion,
  useSpring,
} from 'motion/react';
import {
  type ComponentPropsWithRef,
  type RefObject,
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AmbientLight,
  Color,
  DirectionalLight,
  Group,
  type Light,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshDepthMaterial,
  type MeshStandardMaterial,
  type Object3D,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  type Texture,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { HorizontalBlurShader } from 'three/addons/shaders/HorizontalBlurShader.js';
import { VerticalBlurShader } from 'three/addons/shaders/VerticalBlurShader.js';
import { useInViewport } from '~/hooks';
import { resolveSrcFromSrcSet } from '~/utils/image';
import { classes, cssProps, numToMs } from '~/utils/style';
import {
  cleanRenderer,
  cleanScene,
  modelLoader,
  removeLights,
  textureLoader,
} from '~/utils/three';
import { throttle } from '~/utils/throttle';
import { type DeviceModel, ModelAnimationType, type Vector3Like } from './device-models';
import styles from './model.module.css';

const MeshType = {
  Frame: 'Frame',
  Logo: 'Logo',
  Screen: 'Screen',
} as const;

const rotationSpringConfig = {
  stiffness: 40,
  damping: 20,
  mass: 1.4,
  restSpeed: 0.001,
};

export interface ModelTexture {
  srcSet: string;
  placeholder: string;
  sizes?: string;
}

export interface ModelEntry extends DeviceModel {
  texture: ModelTexture;
}

export interface ModelProps extends Omit<ComponentPropsWithRef<'div'>, 'onLoad'> {
  models: ModelEntry[];
  show?: boolean;
  showDelay?: number;
  cameraPosition?: Vector3Like;
  onLoad?: () => void;
  alt?: string;
}

type ScreenMesh = Mesh<PlaneGeometry, MeshStandardMaterial>;

function isMesh(node: Object3D): node is ScreenMesh {
  return (node as Mesh).isMesh === true;
}

export function Model({
  models,
  show = true,
  showDelay = 0,
  cameraPosition = { x: 0, y: 0, z: 8 },
  style,
  className,
  onLoad,
  alt,
  ...rest
}: ModelProps) {
  const [loaded, setLoaded] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const camera = useRef<PerspectiveCamera>(null);
  const modelGroup = useRef<Group>(null);
  const scene = useRef<Scene>(null);
  const renderer = useRef<WebGLRenderer>(null);
  const renderTarget = useRef<WebGLRenderTarget>(null);
  const renderTargetBlur = useRef<WebGLRenderTarget>(null);
  const shadowCamera = useRef<OrthographicCamera>(null);
  const depthMaterial = useRef<MeshDepthMaterial>(null);
  const horizontalBlurMaterial = useRef<ShaderMaterial>(null);
  const verticalBlurMaterial = useRef<ShaderMaterial>(null);
  const lights = useRef<Light[]>([]);
  const blurPlane = useRef<Mesh>(null);
  const isInViewport = useInViewport(container, false, { threshold: 0.2 });
  const reduceMotion = useReducedMotion();
  const rotationX = useSpring(0, rotationSpringConfig);
  const rotationY = useSpring(0, rotationSpringConfig);

  const blurShadow = useCallback((amount: number) => {
    const plane = blurPlane.current;
    const hBlur = horizontalBlurMaterial.current;
    const vBlur = verticalBlurMaterial.current;
    const target = renderTarget.current;
    const targetBlur = renderTargetBlur.current;
    const gl = renderer.current;
    const shadowCam = shadowCamera.current;
    if (!plane || !hBlur || !vBlur || !target || !targetBlur || !gl || !shadowCam) return;

    plane.visible = true;

    // Blur horizontally and draw in the renderTargetBlur
    plane.material = hBlur;
    setUniform(hBlur, 'tDiffuse', target.texture);
    setUniform(hBlur, 'h', amount * (1 / 256));

    gl.setRenderTarget(targetBlur);
    gl.render(plane, shadowCam);

    // Blur vertically and draw in the main renderTarget
    plane.material = vBlur;
    setUniform(vBlur, 'tDiffuse', targetBlur.texture);
    setUniform(vBlur, 'v', amount * (1 / 256));

    gl.setRenderTarget(target);
    gl.render(plane, shadowCam);

    plane.visible = false;
  }, []);

  // Handle render passes for a single frame
  const renderFrame = useCallback(() => {
    const gl = renderer.current;
    const currentScene = scene.current;
    const group = modelGroup.current;
    if (!gl || !currentScene || !group || !camera.current || !shadowCamera.current)
      return;

    const blurAmount = 5;

    // Remove the background
    const initialBackground = currentScene.background;
    currentScene.background = null;

    // Force the depthMaterial to everything
    currentScene.overrideMaterial = depthMaterial.current;

    // Render to the render target to get the depths
    gl.setRenderTarget(renderTarget.current);
    gl.render(currentScene, shadowCamera.current);

    // And reset the override material
    currentScene.overrideMaterial = null;

    blurShadow(blurAmount);

    // A second pass to reduce the artifacts
    // (0.4 is the minimum blur amout so that the artifacts are gone)
    blurShadow(blurAmount * 0.4);

    // Reset and render the normal scene
    gl.setRenderTarget(null);
    currentScene.background = initialBackground;

    group.rotation.x = rotationX.get();
    group.rotation.y = rotationY.get();

    gl.render(currentScene, camera.current);
  }, [blurShadow, rotationX, rotationY]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scene is created once per mount
  useEffect(() => {
    if (!container.current || !canvas.current) return;
    const { clientWidth, clientHeight } = container.current;

    let gl: WebGLRenderer;
    try {
      gl = new WebGLRenderer({
        canvas: canvas.current,
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: true,
      });
    } catch {
      // No (fast) WebGL available: leave the device mockup out instead of crashing the page.
      return;
    }
    renderer.current = gl;

    gl.setPixelRatio(2);
    gl.setSize(clientWidth, clientHeight);
    gl.outputColorSpace = SRGBColorSpace;

    camera.current = new PerspectiveCamera(36, clientWidth / clientHeight, 0.1, 100);
    camera.current.position.set(cameraPosition.x, cameraPosition.y, cameraPosition.z);
    const currentScene = new Scene();
    scene.current = currentScene;

    modelGroup.current = new Group();
    currentScene.add(modelGroup.current);

    // Lighting
    const ambientLight = new AmbientLight(0xffffff, 1.2);
    const keyLight = new DirectionalLight(0xffffff, 1.1);
    const fillLight = new DirectionalLight(0xffffff, 0.8);

    fillLight.position.set(-6, 2, 2);
    keyLight.position.set(0.5, 0, 0.866);
    lights.current = [ambientLight, keyLight, fillLight];
    for (const light of lights.current) currentScene.add(light);

    // The shadow container, if you need to move the plane just move this
    const shadowGroup = new Group();
    currentScene.add(shadowGroup);
    shadowGroup.position.set(0, 0, -0.8);
    shadowGroup.rotateX(Math.PI / 2);

    const renderTargetSize = 512;
    const planeWidth = 8;
    const planeHeight = 8;
    const cameraHeight = 1.5;
    const shadowOpacity = 0.8;
    const shadowDarkness = 3;

    // The render target that will show the shadows in the plane texture
    renderTarget.current = new WebGLRenderTarget(renderTargetSize, renderTargetSize);
    renderTarget.current.texture.generateMipmaps = false;

    // The render target that we will use to blur the first render target
    renderTargetBlur.current = new WebGLRenderTarget(renderTargetSize, renderTargetSize);
    renderTargetBlur.current.texture.generateMipmaps = false;

    // Make a plane and make it face up
    const planeGeometry = new PlaneGeometry(planeWidth, planeHeight).rotateX(Math.PI / 2);

    const planeMaterial = new MeshBasicMaterial({
      map: renderTarget.current.texture,
      opacity: shadowOpacity,
      transparent: true,
    });

    const plane = new Mesh(planeGeometry, planeMaterial);
    // The y from the texture is flipped!
    plane.scale.y = -1;
    shadowGroup.add(plane);

    // The plane onto which to blur the texture
    blurPlane.current = new Mesh(planeGeometry);
    blurPlane.current.visible = false;
    shadowGroup.add(blurPlane.current);

    // The plane with the color of the ground
    const fillMaterial = new MeshBasicMaterial({
      color: 0xffffff,
      opacity: 0,
      transparent: true,
    });

    const fillPlane = new Mesh(planeGeometry, fillMaterial);
    fillPlane.rotateX(Math.PI);
    fillPlane.position.y -= 0.00001;
    shadowGroup.add(fillPlane);

    // The camera to render the depth material from
    shadowCamera.current = new OrthographicCamera(
      -planeWidth / 2,
      planeWidth / 2,
      planeHeight / 2,
      -planeHeight / 2,
      0,
      cameraHeight
    );
    // Get the camera to look up
    shadowCamera.current.rotation.x = Math.PI / 2;
    shadowGroup.add(shadowCamera.current);

    // Like MeshDepthMaterial, but goes from black to transparent
    const depth = new MeshDepthMaterial();
    depth.userData.darkness = { value: shadowDarkness };
    depth.onBeforeCompile = shader => {
      shader.uniforms.darkness = depth.userData.darkness;
      shader.fragmentShader = `
        uniform float darkness;
        ${shader.fragmentShader.replace(
          'gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );',
          'gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * darkness );'
        )}
      `;
    };
    depth.depthTest = false;
    depth.depthWrite = false;
    depthMaterial.current = depth;

    horizontalBlurMaterial.current = new ShaderMaterial(HorizontalBlurShader);
    horizontalBlurMaterial.current.depthTest = false;

    verticalBlurMaterial.current = new ShaderMaterial(VerticalBlurShader);
    verticalBlurMaterial.current.depthTest = false;

    const unsubscribeX = rotationX.on('change', renderFrame);
    const unsubscribeY = rotationY.on('change', renderFrame);

    return () => {
      renderTarget.current?.dispose();
      renderTargetBlur.current?.dispose();
      horizontalBlurMaterial.current?.dispose();
      verticalBlurMaterial.current?.dispose();
      depthMaterial.current?.dispose();
      removeLights(lights.current);
      cleanScene(currentScene);
      cleanRenderer(gl);
      unsubscribeX();
      unsubscribeY();
    };
  }, []);

  // Handle mouse move animation
  useEffect(() => {
    const onMouseMove = throttle((event: MouseEvent) => {
      const { innerWidth, innerHeight } = window;

      const position = {
        x: (event.clientX - innerWidth / 2) / innerWidth,
        y: (event.clientY - innerHeight / 2) / innerHeight,
      };

      rotationY.set(position.x / 2);
      rotationX.set(position.y / 2);
    }, 100);

    if (isInViewport && !reduceMotion) {
      window.addEventListener('mousemove', onMouseMove);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [isInViewport, reduceMotion, rotationX, rotationY]);

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      if (!container.current || !renderer.current || !camera.current) return;

      const { clientWidth, clientHeight } = container.current;

      renderer.current.setSize(clientWidth, clientHeight);
      camera.current.aspect = clientWidth / clientHeight;
      camera.current.updateProjectionMatrix();

      renderFrame();
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [renderFrame]);

  return (
    <div
      className={classes(styles.model, className)}
      data-loaded={loaded}
      style={cssProps({ delay: numToMs(showDelay) }, style)}
      ref={container}
      role="img"
      aria-label={alt}
      {...rest}
    >
      <canvas className={styles.canvas} ref={canvas} />
      {models.map((model, index) => (
        <Device
          key={JSON.stringify(model.position)}
          renderer={renderer}
          modelGroup={modelGroup}
          show={show}
          showDelay={showDelay}
          renderFrame={renderFrame}
          index={index}
          setLoaded={setLoaded}
          onLoad={onLoad}
          model={model}
        />
      ))}
    </div>
  );
}

interface DeviceProps {
  renderer: RefObject<WebGLRenderer | null>;
  model: ModelEntry;
  modelGroup: RefObject<Group | null>;
  renderFrame: () => void;
  index: number;
  showDelay: number;
  setLoaded: (loaded: boolean) => void;
  onLoad?: () => void;
  show: boolean;
}

interface LoadedDevice {
  loadFullResTexture?: () => Promise<void>;
  playAnimation?: () => AnimationPlaybackControls | undefined;
}

function Device({
  renderer,
  model,
  modelGroup,
  renderFrame,
  index,
  showDelay,
  setLoaded,
  onLoad,
  show,
}: DeviceProps): null {
  const [loadDevice, setLoadDevice] = useState<{ start: () => Promise<LoadedDevice> }>();
  const reduceMotion = useReducedMotion();
  const placeholderScreen = useRef<ScreenMesh>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the device loader is created once
  useEffect(() => {
    const applyScreenTexture = async (texture: Texture, node: ScreenMesh) => {
      const gl = renderer.current;
      texture.colorSpace = SRGBColorSpace;
      texture.flipY = false;
      texture.generateMipmaps = false;
      if (gl) {
        texture.anisotropy = gl.capabilities.getMaxAnisotropy();
        // Decode the texture to prevent jank on first render
        await gl.initTexture(texture);
      }

      node.material.color = new Color(0xffffff);
      node.material.transparent = true;
      node.material.map = texture;
    };

    // Generate promises to await when ready
    const load = async (): Promise<LoadedDevice> => {
      const { texture, position, url } = model;
      let loadFullResTexture: LoadedDevice['loadFullResTexture'];
      let playAnimation: LoadedDevice['playAnimation'];

      const [placeholder, gltf] = await Promise.all([
        textureLoader.loadAsync(texture.placeholder),
        modelLoader.loadAsync(url),
      ]);

      modelGroup.current?.add(gltf.scene);

      gltf.scene.traverse(node => {
        if (!isMesh(node)) return;

        node.material.color = new Color(0x1f2025);

        if (node.name === MeshType.Screen) {
          // Create a copy of the screen mesh so we can fade it out
          // over the full resolution screen texture
          const screenCopy = node.clone() as ScreenMesh;
          screenCopy.material = node.material.clone();
          node.parent?.add(screenCopy);
          screenCopy.material.opacity = 1;
          screenCopy.position.z += 0.001;
          placeholderScreen.current = screenCopy;

          applyScreenTexture(placeholder, screenCopy);

          loadFullResTexture = async () => {
            const image = await resolveSrcFromSrcSet(texture);
            const fullSize = await textureLoader.loadAsync(image);
            await applyScreenTexture(fullSize, node);

            animate(1, 0, {
              onUpdate: value => {
                if (placeholderScreen.current) {
                  placeholderScreen.current.material.opacity = value;
                }
                renderFrame();
              },
            });
          };
        }
      });

      const targetPosition = new Vector3(position.x, position.y, position.z);

      if (reduceMotion) {
        gltf.scene.position.copy(targetPosition);
      }

      // Simple slide up animation
      if (model.animation === ModelAnimationType.SpringUp) {
        playAnimation = () => {
          const startPosition = new Vector3(
            targetPosition.x,
            targetPosition.y - 1,
            targetPosition.z
          );

          gltf.scene.position.copy(startPosition);

          return animate(startPosition.y, targetPosition.y, {
            type: 'spring',
            delay: (300 * index + showDelay) / 1000,
            stiffness: 60,
            damping: 20,
            mass: 1,
            restSpeed: 0.0001,
            restDelta: 0.0001,
            onUpdate: value => {
              gltf.scene.position.y = value;
              renderFrame();
            },
          });
        };
      }

      // Swing the laptop lid open
      if (model.animation === ModelAnimationType.LaptopOpen) {
        playAnimation = () => {
          const frameNode = gltf.scene.children.find(
            node => node.name === MeshType.Frame
          );
          if (!frameNode) return undefined;
          const startRotation = new Vector3(MathUtils.degToRad(90), 0, 0);
          const endRotation = new Vector3(0, 0, 0);

          gltf.scene.position.copy(targetPosition);
          frameNode.rotation.set(startRotation.x, startRotation.y, startRotation.z);

          return animate(startRotation.x, endRotation.x, {
            type: 'spring',
            delay: (300 * index + showDelay + 300) / 1000,
            stiffness: 80,
            damping: 20,
            restSpeed: 0.0001,
            restDelta: 0.0001,
            onUpdate: value => {
              frameNode.rotation.x = value;
              renderFrame();
            },
          });
        };
      }

      return { loadFullResTexture, playAnimation };
    };

    setLoadDevice({ start: load });
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: run once the loader exists and the model is shown
  useEffect(() => {
    if (!loadDevice || !show) return;
    let animation: AnimationPlaybackControls | undefined;
    let cancelled = false;

    const onModelLoad = async () => {
      const { loadFullResTexture, playAnimation } = await loadDevice.start();
      if (cancelled) return;

      setLoaded(true);
      onLoad?.();

      if (!reduceMotion) {
        animation = playAnimation?.();
      }

      await loadFullResTexture?.();

      if (reduceMotion) {
        renderFrame();
      }
    };

    startTransition(() => {
      onModelLoad().catch(error => {
        console.error('Failed to load 3D model', error);
      });
    });

    return () => {
      cancelled = true;
      animation?.stop();
    };
  }, [loadDevice, show]);

  return null;
}

/** Set a shader uniform that is declared by the shader source (missing ones are ignored). */
function setUniform(
  material: { uniforms: Record<string, { value: unknown } | undefined> },
  name: string,
  value: unknown
) {
  const uniform = material.uniforms[name];
  if (uniform) uniform.value = value;
}

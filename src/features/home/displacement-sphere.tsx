'use client';

import { useReducedMotion, useSpring } from 'motion/react';
import { type ComponentPropsWithRef, startTransition, useEffect, useRef } from 'react';
import {
  AmbientLight,
  DirectionalLight,
  type IUniform,
  type Light,
  LinearSRGBColorSpace,
  Mesh,
  MeshPhongMaterial,
  PerspectiveCamera,
  Scene,
  SphereGeometry,
  UniformsUtils,
  WebGLRenderer,
} from 'three';
import { useTheme } from '~/components/theme-provider';
import { Transition } from '~/components/transition';
import { useInViewport, useWindowSize } from '~/hooks';
import { media } from '~/utils/style';
import { cleanRenderer, cleanScene, removeLights } from '~/utils/three';
import { throttle } from '~/utils/throttle';
import styles from './displacement-sphere.module.css';
import fragmentShader from './displacement-sphere-fragment.glsl';
import vertexShader from './displacement-sphere-vertex.glsl';

const springConfig = {
  stiffness: 30,
  damping: 20,
  mass: 2,
};

type SphereUniforms = { [uniform: string]: IUniform } & { time: IUniform<number> };

export function DisplacementSphere(props: ComponentPropsWithRef<'canvas'>) {
  const { theme } = useTheme();
  const start = useRef(Date.now());
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<WebGLRenderer>(null);
  const camera = useRef<PerspectiveCamera>(null);
  const scene = useRef<Scene>(null);
  const lights = useRef<Light[]>([]);
  const uniforms = useRef<SphereUniforms>(null);
  const sphere = useRef<Mesh>(null);
  const reduceMotion = useReducedMotion();
  const isInViewport = useInViewport(canvasRef);
  const windowSize = useWindowSize();
  const rotationX = useSpring(0, springConfig);
  const rotationY = useSpring(0, springConfig);

  useEffect(() => {
    if (!canvasRef.current) return;
    const { innerWidth, innerHeight } = window;

    let gl: WebGLRenderer;
    try {
      gl = new WebGLRenderer({
        canvas: canvasRef.current,
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: true,
      });
    } catch {
      // No (fast) WebGL available: the hero simply renders without the sphere.
      return;
    }
    renderer.current = gl;
    gl.setSize(innerWidth, innerHeight);
    gl.setPixelRatio(1);
    gl.outputColorSpace = LinearSRGBColorSpace;

    camera.current = new PerspectiveCamera(54, innerWidth / innerHeight, 0.1, 100);
    camera.current.position.z = 52;

    const currentScene = new Scene();
    scene.current = currentScene;

    const material = new MeshPhongMaterial();
    material.onBeforeCompile = shader => {
      uniforms.current = UniformsUtils.merge([
        shader.uniforms,
        { time: { value: 0 } },
      ]) as SphereUniforms;

      shader.uniforms = uniforms.current;
      shader.vertexShader = vertexShader;
      shader.fragmentShader = fragmentShader;
    };

    const geometry = new SphereGeometry(32, 128, 128);
    const mesh = new Mesh(geometry, material);
    mesh.position.z = 0;
    sphere.current = mesh;
    startTransition(() => {
      currentScene.add(mesh);
    });

    return () => {
      cleanScene(currentScene);
      cleanRenderer(gl);
      renderer.current = null;
    };
  }, []);

  useEffect(() => {
    const currentScene = scene.current;
    if (!currentScene) return;

    const dirLight = new DirectionalLight(0xffffff, theme === 'light' ? 1.8 : 2.0);
    const ambientLight = new AmbientLight(0xffffff, theme === 'light' ? 2.7 : 0.4);

    dirLight.position.z = 200;
    dirLight.position.x = 100;
    dirLight.position.y = 100;

    lights.current = [dirLight, ambientLight];
    for (const light of lights.current) currentScene.add(light);

    return () => {
      removeLights(lights.current);
    };
  }, [theme]);

  useEffect(() => {
    const gl = renderer.current;
    const cam = camera.current;
    const mesh = sphere.current;
    if (!gl || !cam || !mesh || !scene.current) return;
    const { width, height } = windowSize;

    const adjustedHeight = height + height * 0.3;
    gl.setSize(width, adjustedHeight);
    cam.aspect = width / adjustedHeight;
    cam.updateProjectionMatrix();

    // Render a single frame on resize when not animating
    if (reduceMotion) {
      gl.render(scene.current, cam);
    }

    if (width <= media.mobile) {
      mesh.position.x = 14;
      mesh.position.y = 10;
    } else if (width <= media.tablet) {
      mesh.position.x = 18;
      mesh.position.y = 14;
    } else {
      mesh.position.x = 22;
      mesh.position.y = 16;
    }
  }, [reduceMotion, windowSize]);

  useEffect(() => {
    const onMouseMove = throttle((event: MouseEvent) => {
      const position = {
        x: event.clientX / window.innerWidth,
        y: event.clientY / window.innerHeight,
      };

      rotationX.set(position.y / 2);
      rotationY.set(position.x / 2);
    }, 100);

    if (!reduceMotion && isInViewport) {
      window.addEventListener('mousemove', onMouseMove);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, [isInViewport, reduceMotion, rotationX, rotationY]);

  useEffect(() => {
    let animation: number | undefined;

    const render = () => {
      if (renderer.current && scene.current && camera.current) {
        renderer.current.render(scene.current, camera.current);
      }
    };

    const animate = () => {
      animation = requestAnimationFrame(animate);

      if (uniforms.current) {
        uniforms.current.time.value = 0.00005 * (Date.now() - start.current);
      }

      if (sphere.current) {
        sphere.current.rotation.z += 0.001;
        sphere.current.rotation.x = rotationX.get();
        sphere.current.rotation.y = rotationY.get();
      }

      render();
    };

    if (!reduceMotion && isInViewport) {
      animate();
    } else {
      render();
    }

    return () => {
      if (animation !== undefined) cancelAnimationFrame(animation);
    };
  }, [isInViewport, reduceMotion, rotationX, rotationY]);

  return (
    <Transition in timeout={3000} nodeRef={canvasRef}>
      {({ visible, nodeRef }) => (
        <canvas
          aria-hidden
          className={styles.canvas}
          data-visible={visible}
          ref={nodeRef}
          {...props}
        />
      )}
    </Transition>
  );
}

'use client';

import { animate, useReducedMotion } from 'motion/react';
import {
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Color,
  LinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  type Texture,
  WebGLRenderer,
} from 'three';
import { useInViewport } from '~/hooks';
import { resolveSrcFromSrcSet } from '~/utils/image';
import { cssProps } from '~/utils/style';
import { cleanRenderer, cleanScene, textureLoader } from '~/utils/three';
import styles from './carousel.module.css';
import fragment from './carousel-fragment.glsl';
import vertex from './carousel-vertex.glsl';

export interface CarouselImage {
  src?: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
}

export interface CarouselProps extends ComponentPropsWithRef<'div'> {
  width: number;
  height: number;
  images: CarouselImage[];
  placeholder?: string;
}

interface CarouselUniforms {
  [uniform: string]: { value: unknown };
  dispFactor: { value: number };
  direction: { value: number };
  currentImage: { value: Texture | undefined };
  nextImage: { value: Texture | undefined };
  reduceMotion: { value: boolean };
}

function determineIndex(
  imageIndex: number,
  index: number | null,
  length: number,
  direction: number
): number {
  if (index !== null) return index;
  const prevIndex = (imageIndex - 1 + length) % length;
  const nextIndex = (imageIndex + 1) % length;
  return direction > 0 ? nextIndex : prevIndex;
}

export function Carousel({ width, height, images, placeholder, ...rest }: CarouselProps) {
  const [dragging, setDragging] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [showPlaceholder, setShowPlaceholder] = useState(true);
  const [textures, setTextures] = useState<Texture[]>();
  const [canvasRect, setCanvasRect] = useState<DOMRect>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const material = useRef<ShaderMaterial & { uniforms: CarouselUniforms }>(null);
  const scene = useRef<Scene>(null);
  const camera = useRef<OrthographicCamera>(null);
  const renderer = useRef<WebGLRenderer>(null);
  const animating = useRef(false);
  const swipeDirection = useRef(1);
  const lastSwipePosition = useRef(0);
  const scheduledAnimationFrame = useRef<number>(undefined);
  const reduceMotion = useReducedMotion() ?? false;
  const inViewport = useInViewport(canvas, true);
  const placeholderRef = useRef<HTMLImageElement>(null);
  const initSwipeX = useRef(0);

  const render = useCallback(() => {
    if (renderer.current && scene.current && camera.current) {
      renderer.current.render(scene.current, camera.current);
    }
  }, []);

  const currentImageAlt = `Slide ${imageIndex + 1} of ${images.length}. ${
    images[imageIndex]?.alt ?? ''
  }`;

  useEffect(() => {
    if (dragging) {
      document.body.style.cursor = 'grabbing';
    }

    return () => {
      document.body.style.cursor = '';
    };
  }, [dragging]);

  useEffect(() => {
    if (!canvas.current) return;
    try {
      renderer.current = new WebGLRenderer({
        canvas: canvas.current,
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: true,
      });
    } catch {
      // No (fast) WebGL available: the carousel stays blank instead of crashing the page.
      return;
    }
    camera.current = new OrthographicCamera(
      width / -2,
      width / 2,
      height / 2,
      height / -2,
      1,
      1000
    );
    scene.current = new Scene();
    renderer.current.setPixelRatio(2);
    renderer.current.setClearColor(0x111111, 1.0);
    renderer.current.setSize(width, height);
    renderer.current.domElement.style.width = '100%';
    renderer.current.domElement.style.height = 'auto';
    scene.current.background = new Color(0x111111);
    camera.current.position.z = 1;

    return () => {
      animating.current = false;
      cleanScene(scene.current);
      cleanRenderer(renderer.current);
    };
  }, [height, width]);

  useEffect(() => {
    let mounted = true;

    const loadImages = async () => {
      const currentRenderer = renderer.current;
      if (!currentRenderer || !scene.current) return;
      const anisotropy = currentRenderer.capabilities.getMaxAnisotropy();

      const loadedTextures = await Promise.all(
        images.map(async image => {
          const imageSrc = image.srcSet
            ? await resolveSrcFromSrcSet({ srcSet: image.srcSet, sizes: image.sizes })
            : (image.src ?? '');
          const imageTexture = await textureLoader.loadAsync(imageSrc);
          await currentRenderer.initTexture(imageTexture);
          imageTexture.colorSpace = LinearSRGBColorSpace;
          imageTexture.minFilter = LinearFilter;
          imageTexture.magFilter = LinearFilter;
          imageTexture.anisotropy = anisotropy;
          imageTexture.generateMipmaps = false;
          return imageTexture;
        })
      );

      // Cancel if the component has unmounted during async code
      if (!mounted || !scene.current) return;

      const uniforms: CarouselUniforms = {
        dispFactor: { value: 0 },
        direction: { value: 1 },
        currentImage: { value: loadedTextures[0] },
        nextImage: { value: loadedTextures[1] },
        reduceMotion: { value: reduceMotion },
      };

      material.current = new ShaderMaterial({
        uniforms,
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: false,
        opacity: 1,
      }) as ShaderMaterial & { uniforms: CarouselUniforms };

      const geometry = new PlaneGeometry(width, height, 1);
      const imagePlane = new Mesh(geometry, material.current);
      imagePlane.position.set(0, 0, 0);
      scene.current.add(imagePlane);

      setLoaded(true);
      setTextures(loadedTextures);

      requestAnimationFrame(render);
    };

    if (inViewport && !loaded) {
      loadImages();
    }

    return () => {
      mounted = false;
    };
  }, [height, images, inViewport, loaded, reduceMotion, width, render]);

  const goToIndex = useCallback(
    ({ index, direction = 1 }: { index: number; direction?: number }) => {
      if (!textures || !material.current) return;
      setImageIndex(index);
      const { uniforms } = material.current;
      uniforms.nextImage.value = textures[index];
      uniforms.direction.value = direction;

      const onComplete = () => {
        uniforms.currentImage.value = textures[index];
        uniforms.dispFactor.value = 0;
        animating.current = false;
      };

      if (uniforms.dispFactor.value !== 1) {
        animating.current = true;

        animate(uniforms.dispFactor.value, 1, {
          type: 'spring',
          stiffness: 100,
          damping: 20,
          restSpeed: 0.001,
          restDelta: 0.001,
          onUpdate: value => {
            uniforms.dispFactor.value = value;
          },
          onComplete,
        });
      }
    },
    [textures]
  );

  const navigate = useCallback(
    function navigateTo({
      direction,
      index = null,
    }: {
      direction: number;
      index?: number | null;
    }): void {
      if (!loaded || !textures) return;

      if (animating.current) {
        if (scheduledAnimationFrame.current !== undefined) {
          cancelAnimationFrame(scheduledAnimationFrame.current);
        }
        scheduledAnimationFrame.current = requestAnimationFrame(() =>
          navigateTo({ direction, index })
        );
        return;
      }

      const finalIndex = determineIndex(imageIndex, index, textures.length, direction);
      goToIndex({ index: finalIndex, direction });
    },
    [goToIndex, imageIndex, loaded, textures]
  );

  const onNavClick = useCallback(
    (index: number) => {
      if (index === imageIndex) return;
      const direction = index > imageIndex ? 1 : -1;
      navigate({ direction, index });
    },
    [imageIndex, navigate]
  );

  useEffect(() => {
    const handleResize = () => {
      if (canvas.current) setCanvasRect(canvas.current.getBoundingClientRect());
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    let animation: number;

    const tick = () => {
      animation = requestAnimationFrame(tick);
      if (animating.current) render();
    };

    animation = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animation);
    };
  }, [render]);

  useEffect(() => {
    const placeholderElement = placeholderRef.current;
    if (!placeholder || !placeholderElement) return;

    const purgePlaceholder = () => {
      setShowPlaceholder(false);
    };

    placeholderElement.addEventListener('transitionend', purgePlaceholder);

    return () => {
      placeholderElement.removeEventListener('transitionend', purgePlaceholder);
    };
  }, [placeholder]);

  const onSwipeMove = useCallback(
    (x: number) => {
      if (animating.current || !material.current || !textures || !canvasRect) return;
      lastSwipePosition.current = x;
      const absoluteX = Math.abs(x);
      const containerWidth = canvasRect.width;
      swipeDirection.current = x > 0 ? -1 : 1;
      const swipePercentage = 1 - ((absoluteX - containerWidth) / containerWidth) * -1;
      const nextIndex = determineIndex(
        imageIndex,
        null,
        images.length,
        swipeDirection.current
      );
      const { uniforms } = material.current;
      const displacementClamp = Math.min(Math.max(swipePercentage, 0), 1);

      uniforms.currentImage.value = textures[imageIndex];
      uniforms.nextImage.value = textures[nextIndex];
      uniforms.direction.value = swipeDirection.current;
      uniforms.dispFactor.value = displacementClamp;

      requestAnimationFrame(render);
    },
    [canvasRect, imageIndex, images.length, textures, render]
  );

  const onSwipeEnd = useCallback(() => {
    if (!material.current || !canvasRect) return;
    const { uniforms } = material.current;
    const position = Math.abs(lastSwipePosition.current);
    const minSwipeDistance = canvasRect.width * 0.2;
    lastSwipePosition.current = 0;

    if (animating.current) return;
    if (!position) return;

    if (position > minSwipeDistance) {
      navigate({ direction: swipeDirection.current });
    } else {
      const current = uniforms.currentImage.value;
      uniforms.currentImage.value = uniforms.nextImage.value;
      uniforms.nextImage.value = current;
      uniforms.dispFactor.value = 1 - uniforms.dispFactor.value;

      navigate({ direction: swipeDirection.current * -1, index: imageIndex });
    }
  }, [canvasRect, imageIndex, navigate]);

  const handlePointerMove = useCallback(
    (event: globalThis.PointerEvent) => {
      onSwipeMove(event.clientX - initSwipeX.current);
    },
    [onSwipeMove]
  );

  const handlePointerUp = useCallback(
    function onPointerUp() {
      setDragging(false);
      onSwipeEnd();

      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointermove', handlePointerMove);
    },
    [handlePointerMove, onSwipeEnd]
  );

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      initSwipeX.current = event.clientX;
      setDragging(true);

      document.addEventListener('pointermove', handlePointerMove);
      document.addEventListener('pointerup', handlePointerUp);
    },
    [handlePointerMove, handlePointerUp]
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case 'ArrowRight':
        navigate({ direction: 1 });
        break;
      case 'ArrowLeft':
        navigate({ direction: -1 });
        break;
    }
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: arrow-key navigation for the slides inside
    <div className={styles.carousel} onKeyDown={handleKeyDown} {...rest}>
      <div className={styles.content}>
        <div
          className={styles.imageWrapper}
          data-dragging={dragging}
          onPointerDown={handlePointerDown}
          style={cssProps({ aspectRatio: `${width} / ${height}` })}
        >
          <div
            aria-atomic
            className={styles.canvasWrapper}
            aria-live="polite"
            aria-label={currentImageAlt}
            role="img"
          >
            <canvas aria-hidden className={styles.canvas} ref={canvas} />
          </div>
          {showPlaceholder && placeholder && (
            <img
              aria-hidden
              className={styles.placeholder}
              data-loaded={loaded && !!textures}
              src={placeholder}
              ref={placeholderRef}
              alt=""
            />
          )}
        </div>
        <button
          type="button"
          className={styles.button}
          data-prev={true}
          aria-label="Previous slide"
          onClick={() => navigate({ direction: -1 })}
        >
          <ArrowLeft />
        </button>
        <button
          type="button"
          className={styles.button}
          data-next={true}
          aria-label="Next slide"
          onClick={() => navigate({ direction: 1 })}
        >
          <ArrowRight />
        </button>
      </div>
      <div className={styles.nav}>
        {images.map((image, index) => (
          <button
            type="button"
            className={styles.navButton}
            key={image.alt}
            onClick={() => onNavClick(index)}
            aria-label={`Jump to slide ${index + 1}`}
            aria-pressed={index === imageIndex}
          />
        ))}
      </div>
    </div>
  );
}

function ArrowLeft() {
  return (
    <svg aria-hidden fill="currentColor" width="18" height="42" viewBox="0 0 18 42">
      <path d="M18.03 1.375L16.47.125-.031 20.75l16.5 20.625 1.562-1.25L2.53 20.75z" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg aria-hidden fill="currentColor" width="18" height="42" viewBox="0 0 18 42">
      <path d="M-.03 1.375L1.53.125l16.5 20.625-16.5 20.625-1.562-1.25 15.5-19.375z" />
    </svg>
  );
}

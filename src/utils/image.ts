interface SrcSetOptions {
  src?: string;
  srcSet?: string;
  sizes?: string;
}

/**
 * Use the browser's image loading to load an image and
 * grab the `src` it chooses from a `srcSet`
 */
export function loadImageFromSrcSet({
  src,
  srcSet,
  sizes,
}: SrcSetOptions): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!src && !srcSet) {
      reject(new Error('No image src or srcSet provided'));
      return;
    }

    const tempImage = new Image();
    if (src) tempImage.src = src;
    if (srcSet) tempImage.srcset = srcSet;
    if (sizes) tempImage.sizes = sizes;

    const onLoad = () => {
      tempImage.removeEventListener('load', onLoad);
      tempImage.removeEventListener('error', onError);
      resolve(tempImage.currentSrc);
    };

    const onError = () => {
      tempImage.removeEventListener('load', onLoad);
      tempImage.removeEventListener('error', onError);
      reject(new Error(`Error loading ${srcSet ?? src}`));
    };

    tempImage.addEventListener('load', onLoad);
    tempImage.addEventListener('error', onError);
  });
}

/**
 * Generates a transparent png of a given width and height
 */
export function generateImage(width = 1, height = 1): Promise<string> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = width;
    canvas.height = height;

    if (ctx) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0)';
      ctx.fillRect(0, 0, width, height);
    }

    canvas.toBlob(blob => {
      if (!blob) {
        reject(new Error('Placeholder image failed to generate'));
        return;
      }
      const image = URL.createObjectURL(blob);
      canvas.remove();
      resolve(image);
    });
  });
}

/**
 * Use native html image `srcSet` resolution for non-html images
 */
export async function resolveSrcFromSrcSet({
  srcSet,
  sizes,
}: {
  srcSet: string;
  sizes?: string;
}): Promise<string> {
  const sources = await Promise.all(
    srcSet.split(', ').map(async srcString => {
      const [src = '', width = '1w'] = srcString.split(' ');
      const size = Number(width.replace('w', ''));
      const image = await generateImage(size);
      return { src, image, width };
    })
  );

  const fakeSrcSet = sources.map(({ image, width }) => `${image} ${width}`).join(', ');
  const fakeSrc = await loadImageFromSrcSet({ srcSet: fakeSrcSet, sizes });

  for (const { image } of sources) URL.revokeObjectURL(image);

  const output = sources.find(source => source.image === fakeSrc) ?? sources[0];
  if (!output) throw new Error('Empty srcSet');
  return output.src;
}

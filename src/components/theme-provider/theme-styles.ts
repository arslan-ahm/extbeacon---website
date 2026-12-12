import { type MediaKey, media } from '~/utils/style';
import { type Tokens, themes, tokens } from './theme';

/**
 * Server-safe CSS generation for theme tokens. Rendered once into a <style> tag
 * in the root layout, so it's never shipped as JavaScript.
 */

/** Squeeze out spaces and newlines */
export function squish(styles: string): string {
  return styles.replace(/\s\s+/g, ' ');
}

/** Transform theme token objects into CSS custom property strings */
export function createThemeProperties(theme: Tokens): string {
  return squish(
    Object.entries(theme)
      .map(([key, value]) => `--${key}: ${value};`)
      .join('\n\n')
  );
}

/** Transform theme tokens into a React style-compatible object */
export function createThemeStyleObject(theme: Tokens): Record<string, string | number> {
  const style: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(theme)) {
    style[`--${key}`] = value;
  }
  return style;
}

/** Generate media queries for responsive tokens */
export function createMediaTokenProperties(): string {
  return squish(
    (Object.keys(media) as MediaKey[])
      .map(
        key => `
        @media (max-width: ${media[key]}px) {
          :root {
            ${createThemeProperties(tokens[key])}
          }
        }
      `
      )
      .join('\n')
  );
}

const layerStyles = squish(`
  @layer theme, base, components, layout;
`);

const tokenStyles = squish(`
  :root {
    ${createThemeProperties(tokens.base)}
  }

  ${createMediaTokenProperties()}

  [data-theme='dark'] {
    ${createThemeProperties(themes.dark)}
  }

  [data-theme='light'] {
    ${createThemeProperties(themes.light)}
  }
`);

export const themeStyles = squish(`
  ${layerStyles}

  @layer theme {
    ${tokenStyles}
  }
`);

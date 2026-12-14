import { pxToRem } from '~/utils/style';

export type ThemeName = 'dark' | 'light';
export const themeNames = ['dark', 'light'] as const satisfies readonly ThemeName[];

type TokenValue = string | number;
export type Tokens = Record<string, TokenValue>;

/** ExtBeacon brand colours. Fixed in both themes; also read by the 3D scenes. */
export const brand = {
  ink: '#111113',
  porcelain: '#F4F4F1',
  ember: '#FF5A1F',
  stone: '#8B8D93',
} as const;

// Full list of tokens
const baseTokens = {
  black: 'oklch(0% 0 0)',
  white: 'oklch(100% 0 0)',
  ink: brand.ink,
  porcelain: brand.porcelain,
  ember: brand.ember,
  stone: brand.stone,
  bezierFastoutSlowin: 'cubic-bezier(0.4, 0.0, 0.2, 1)',
  bezierOut: 'cubic-bezier(0.16, 1, 0.3, 1)',
  durationXS: '200ms',
  durationS: '300ms',
  durationM: '400ms',
  durationL: '600ms',
  durationXL: '800ms',
  systemFontStack:
    'system-ui, -apple-system, BlinkMacSystemFont, San Francisco, Roboto, Segoe UI, Ubuntu, Helvetica Neue, sans-serif',
  fontStack: 'var(--font-urbanist), var(--systemFontStack)',
  monoFontStack:
    'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace',
  fontWeightRegular: 400,
  fontWeightMedium: 500,
  fontWeightSemibold: 600,
  fontWeightBold: 700,
  fontSizeH0: pxToRem(112),
  fontSizeH1: pxToRem(80),
  fontSizeH2: pxToRem(56),
  fontSizeH3: pxToRem(36),
  fontSizeH4: pxToRem(28),
  fontSizeH5: pxToRem(22),
  fontSizeBodyXL: pxToRem(22),
  fontSizeBodyL: pxToRem(20),
  fontSizeBodyM: pxToRem(17),
  fontSizeBodyS: pxToRem(15),
  fontSizeBodyXS: pxToRem(13),
  lineHeightTitle: '1.05',
  lineHeightBody: '1.65',
  letterSpacingTitle: '-0.03em',
  // Shape system: pill buttons, 20px cards and media, 12px inputs
  radiusPill: '999px',
  radiusCard: '20px',
  radiusInput: '12px',
  navHeight: '64px',
  maxWidthS: '540px',
  maxWidthM: '720px',
  maxWidthL: '1096px',
  maxWidthXL: '1400px',
  spaceOuter: '64px',
  spaceXS: '4px',
  spaceS: '8px',
  spaceM: '16px',
  spaceL: '24px',
  spaceXL: '32px',
  space2XL: '48px',
  space3XL: '64px',
  space4XL: '96px',
  space5XL: '128px',
  zIndex0: 0,
  zIndex1: 4,
  zIndex2: 8,
  zIndex3: 16,
  zIndex4: 32,
  zIndex5: 64,
} satisfies Tokens;

// Tokens that change based on viewport size
const tokensDesktop = {
  fontSizeH0: pxToRem(104),
} satisfies Tokens;

const tokensLaptop = {
  maxWidthS: '480px',
  maxWidthM: '640px',
  maxWidthL: '1000px',
  spaceOuter: '48px',
  fontSizeH0: pxToRem(92),
  fontSizeH1: pxToRem(68),
  fontSizeH2: pxToRem(50),
  fontSizeH3: pxToRem(34),
  fontSizeH4: pxToRem(26),
  fontSizeH5: pxToRem(21),
} satisfies Tokens;

const tokensTablet = {
  spaceOuter: '32px',
  fontSizeH0: pxToRem(76),
  fontSizeH1: pxToRem(56),
  fontSizeH2: pxToRem(44),
  fontSizeH3: pxToRem(30),
  fontSizeH4: pxToRem(24),
  fontSizeH5: pxToRem(20),
} satisfies Tokens;

const tokensMobile = {
  spaceOuter: '20px',
  fontSizeH0: pxToRem(52),
  fontSizeH1: pxToRem(42),
  fontSizeH2: pxToRem(34),
  fontSizeH3: pxToRem(26),
  fontSizeH4: pxToRem(22),
  fontSizeH5: pxToRem(18),
  fontSizeBodyL: pxToRem(18),
  fontSizeBodyM: pxToRem(16),
  fontSizeBodyS: pxToRem(14),
} satisfies Tokens;

const tokensMobileSmall = {
  spaceOuter: '16px',
  fontSizeH0: pxToRem(44),
  fontSizeH1: pxToRem(36),
  fontSizeH2: pxToRem(30),
  fontSizeH3: pxToRem(24),
  fontSizeH4: pxToRem(20),
} satisfies Tokens;

// Tokens that change based on theme. Ember is the only accent. Text on Ember is
// always Ink, because Porcelain on Ember fails WCAG AA at button sizes.
const dark = {
  background: 'var(--ink)',
  backgroundLight: '#1A1A1D',
  surface2: '#232327',
  border: 'color-mix(in srgb, var(--porcelain) 12%, transparent)',
  primary: 'var(--ember)',
  onPrimary: 'var(--ink)',
  accent: 'var(--ember)',
  error: '#FF7A7A',
  text: 'var(--porcelain)',
  textTitle: 'var(--porcelain)',
  textBody: 'color-mix(in srgb, var(--porcelain) 82%, var(--ink))',
  textLight: 'var(--stone)',
} satisfies Tokens;

const light = {
  background: 'var(--porcelain)',
  backgroundLight: '#FBFBF9',
  surface2: '#E7E7E3',
  border: 'color-mix(in srgb, var(--ink) 12%, transparent)',
  primary: 'var(--ember)',
  onPrimary: 'var(--ink)',
  accent: 'var(--ember)',
  error: '#B3261E',
  text: 'var(--ink)',
  textTitle: 'var(--ink)',
  textBody: 'color-mix(in srgb, var(--ink) 84%, var(--porcelain))',
  textLight: '#5C5E64',
} satisfies Tokens;

export const tokens = {
  base: baseTokens,
  desktop: tokensDesktop,
  laptop: tokensLaptop,
  tablet: tokensTablet,
  mobile: tokensMobile,
  mobileS: tokensMobileSmall,
};

export const themes: Record<ThemeName, Tokens> = { dark, light };

/** Hex values for `<meta name="theme-color">`. */
export const themeColorMeta: Record<ThemeName, string> = {
  dark: brand.ink,
  light: brand.porcelain,
};

export function isThemeName(value: unknown): value is ThemeName {
  return value === 'dark' || value === 'light';
}

export const THEME_STORAGE_KEY = 'theme';
export const DEFAULT_THEME: ThemeName = 'dark';

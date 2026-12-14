import { brand, THEME_STORAGE_KEY } from './theme';

/** Session flag: set once the home preloader has played, so it plays once per visit. */
export const INTRO_SEEN_KEY = 'eb-intro-seen';

/**
 * Runs before first paint: applies the saved theme to <html> so statically
 * prerendered pages never flash the wrong theme (only 'dark' / 'light' are
 * accepted), and marks return visits so the preloader never flashes either.
 */
export const themeScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)});if(t==='dark'||t==='light'){d.setAttribute('data-theme',t);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?${JSON.stringify(
  brand.ink
)}:${JSON.stringify(brand.porcelain)})}}catch(e){}try{if(sessionStorage.getItem(${JSON.stringify(
  INTRO_SEEN_KEY
)})==='1')d.setAttribute('data-returning','')}catch(e){}})()`;

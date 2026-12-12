import { THEME_STORAGE_KEY } from './theme';

/**
 * Runs before first paint: applies the saved theme to <html> so statically
 * prerendered pages never flash the wrong theme. Only 'dark' / 'light' are accepted.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)});if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'#111':'#F2F2F2')}}catch(e){}})()`;

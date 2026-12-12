'use client';

import {
  type ComponentPropsWithoutRef,
  createContext,
  type ElementType,
  type ReactNode,
  useCallback,
  useContext,
  useSyncExternalStore,
} from 'react';
import { classes } from '~/utils/style';
import {
  DEFAULT_THEME,
  isThemeName,
  THEME_STORAGE_KEY,
  type ThemeName,
  themeColorMeta,
} from './theme';

export interface ThemeContextValue {
  theme?: ThemeName;
  toggleTheme?: (theme?: ThemeName) => void;
}

export const ThemeContext = createContext<ThemeContextValue>({});

// The active theme lives on <html data-theme>, set before paint by the inline theme script.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
  return () => observer.disconnect();
}

function getDocumentTheme(): ThemeName {
  const value = document.documentElement.dataset.theme;
  return isThemeName(value) ? value : DEFAULT_THEME;
}

function getServerTheme(): ThemeName {
  return DEFAULT_THEME;
}

/** Apply and persist a theme. */
export function setDocumentTheme(theme: ThemeName) {
  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', themeColorMeta[theme]);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be unavailable (private mode); the theme still applies for this visit.
  }
}

/** Root provider: reads the theme from the document. */
export function RootThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getDocumentTheme, getServerTheme);

  const toggleTheme = useCallback(
    (next?: ThemeName) => {
      setDocumentTheme(next ?? (theme === 'dark' ? 'light' : 'dark'));
    },
    [theme]
  );

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

type ThemeProviderProps<T extends ElementType = 'div'> = {
  theme: ThemeName;
  children?: ReactNode;
  className?: string;
  as?: T;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className'>;

/** Nested provider: forces a theme on a subtree (e.g. an inverted section). */
export function ThemeProvider<T extends ElementType = 'div'>({
  theme,
  children,
  className,
  as,
  ...rest
}: ThemeProviderProps<T>) {
  const parent = useTheme();
  const Component: ElementType = as ?? 'div';

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme: parent.toggleTheme }}>
      <Component className={classes(className)} data-theme={theme} {...rest}>
        {children}
      </Component>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

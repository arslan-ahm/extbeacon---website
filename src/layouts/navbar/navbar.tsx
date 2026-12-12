'use client';

import RouterLink from 'next/link';
import { usePathname } from 'next/navigation';
import { type MouseEvent, useEffect, useState } from 'react';
import { Icon } from '~/components/icon';
import { Monogram } from '~/components/monogram';
import { useTheme } from '~/components/theme-provider';
import { tokens } from '~/components/theme-provider/theme';
import { Transition } from '~/components/transition';
import { config } from '~/config';
import { useScrollToHash, useWindowSize } from '~/hooks';
import { cssProps, media, msToNum, numToMs } from '~/utils/style';
import { articlesNavLink, navLinks, socialLinks } from './nav-data';
import { NavToggle } from './nav-toggle';
import styles from './navbar.module.css';
import { ThemeToggle } from './theme-toggle';

interface Measurement {
  element: HTMLElement;
  top: number;
  bottom: number;
}

export function Navbar({ hasArticles = false }: { hasArticles?: boolean }) {
  const [current, setCurrent] = useState<string>();
  const [menuOpen, setMenuOpen] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const { theme } = useTheme();
  const pathname = usePathname();
  const hash = useHash();
  const windowSize = useWindowSize();
  const isMobile = windowSize.width <= media.mobile || windowSize.height <= 696;
  const scrollToHash = useScrollToHash();
  const links = hasArticles
    ? [...navLinks.slice(0, -1), articlesNavLink, ...navLinks.slice(-1)]
    : navLinks;

  useEffect(() => {
    // Prevent ssr mismatch by storing this in state
    setCurrent(`${pathname}${hash}`);
  }, [pathname, hash]);

  // Handle smooth scroll nav items
  useEffect(() => {
    if (!target || pathname !== '/') return;
    setCurrent(`${pathname}${target}`);
    scrollToHash(target, () => setTarget(null));
  }, [pathname, scrollToHash, target]);

  // Handle swapping the theme when intersecting with inverse themed elements
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure on resize and navigation
  useEffect(() => {
    const navItems = document.querySelectorAll<HTMLElement>('[data-navbar-item]');
    const inverseTheme = theme === 'dark' ? 'light' : 'dark';
    const { innerHeight } = window;

    let navItemMeasurements: Measurement[] = [];

    const isOverlap = (rect1: Measurement, rect2: Measurement, scrollY: number) =>
      !(rect1.bottom - scrollY < rect2.top || rect1.top - scrollY > rect2.bottom);

    const resetNavTheme = () => {
      for (const measurement of navItemMeasurements) {
        measurement.element.dataset.theme = '';
      }
    };

    const handleInversion = () => {
      const invertedElements = document.querySelectorAll<HTMLElement>(
        `[data-theme='${inverseTheme}'][data-invert]`
      );

      const inverseMeasurements = Array.from(invertedElements).map(item => ({
        element: item,
        top: item.offsetTop,
        bottom: item.offsetTop + item.offsetHeight,
      }));

      const { scrollY } = window;

      resetNavTheme();

      for (const inverseMeasurement of inverseMeasurements) {
        if (
          inverseMeasurement.top - scrollY > innerHeight ||
          inverseMeasurement.bottom - scrollY < 0
        ) {
          continue;
        }

        for (const measurement of navItemMeasurements) {
          measurement.element.dataset.theme = isOverlap(
            inverseMeasurement,
            measurement,
            scrollY
          )
            ? inverseTheme
            : '';
        }
      }
    };

    // Currently only the light theme has dark full-width elements
    if (theme === 'light') {
      navItemMeasurements = Array.from(navItems).map(item => {
        const rect = item.getBoundingClientRect();
        return { element: item, top: rect.top, bottom: rect.bottom };
      });

      document.addEventListener('scroll', handleInversion);
      handleInversion();
    }

    return () => {
      document.removeEventListener('scroll', handleInversion);
      resetNavTheme();
    };
  }, [theme, windowSize, pathname]);

  // Check if a nav item should be active
  const getCurrent = (url = '') => {
    const nonTrailing = current?.endsWith('/') ? current.slice(0, -1) : current;
    return url === nonTrailing ? 'page' : undefined;
  };

  // Store the current hash to scroll to
  const handleNavItemClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const hash = event.currentTarget.href.split('#')[1];
    setTarget(null);

    if (hash && pathname === '/') {
      setTarget(`#${hash}`);
      event.preventDefault();
    }
  };

  const handleMobileNavClick = (event: MouseEvent<HTMLAnchorElement>) => {
    handleNavItemClick(event);
    if (menuOpen) setMenuOpen(false);
  };

  return (
    <header className={styles.navbar}>
      <RouterLink
        href={pathname === '/' ? '/#intro' : '/'}
        data-navbar-item
        className={styles.logo}
        aria-label={`${config.name}, ${config.tagline}`}
        onClick={handleMobileNavClick}
      >
        <Monogram highlight />
      </RouterLink>
      <NavToggle onClick={() => setMenuOpen(!menuOpen)} menuOpen={menuOpen} />
      <nav className={styles.nav}>
        <div className={styles.navList}>
          {links.map(({ label, pathname: to }) => (
            <RouterLink
              href={to}
              key={label}
              data-navbar-item
              className={styles.navLink}
              aria-current={getCurrent(to)}
              onClick={handleNavItemClick}
            >
              {label}
            </RouterLink>
          ))}
        </div>
        <NavbarIcons desktop />
      </nav>
      <Transition unmount in={menuOpen} timeout={msToNum(tokens.base.durationL)}>
        {({ visible, nodeRef }) => (
          <nav className={styles.mobileNav} data-visible={visible} ref={nodeRef}>
            {links.map(({ label, pathname: to }, index) => (
              <RouterLink
                href={to}
                key={label}
                className={styles.mobileNavLink}
                data-visible={visible}
                aria-current={getCurrent(to)}
                onClick={handleMobileNavClick}
                style={cssProps({
                  transitionDelay: numToMs(msToNum(tokens.base.durationS) + index * 50),
                })}
              >
                {label}
              </RouterLink>
            ))}
            <NavbarIcons />
            <ThemeToggle isMobile />
          </nav>
        )}
      </Transition>
      {!isMobile && <ThemeToggle data-navbar-item />}
    </header>
  );
}

function NavbarIcons({ desktop }: { desktop?: boolean }) {
  return (
    <div className={styles.navIcons}>
      {socialLinks.map(({ label, url, icon }) => (
        <a
          key={label}
          data-navbar-item={desktop || undefined}
          className={styles.navIconLink}
          aria-label={label}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon className={styles.navIcon} icon={icon} />
        </a>
      ))}
    </div>
  );
}

/** Current `location.hash`, kept in sync with hash changes. Empty during SSR. */
function useHash(): string {
  const [hash, setHash] = useState('');

  useEffect(() => {
    const update = () => setHash(window.location.hash);
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  return hash;
}

'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import RouterLink from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Button } from '~/components/button';
import { Logo } from '~/components/logo';
import { config } from '~/config';
import { ctaLink, getNavLinks, type NavOptions } from './nav-data';
import { NavToggle } from './nav-toggle';
import styles from './navbar.module.css';
import { ThemeToggle } from './theme-toggle';

gsap.registerPlugin(ScrollTrigger);

export function Navbar(options: NavOptions) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const links = getNavLinks(options);

  // A 1px sentinel at the top of the page tells us when the bar sits over content
  useEffect(() => {
    const node = sentinel.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      setScrolled(!entry?.isIntersecting);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Out of the way while reading down the page; back the moment you scroll up
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = header.current;
    if (!el) return;
    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: self => {
        const away = self.direction === 1 && self.scroll() > 240;
        el.toggleAttribute('data-hidden', away);
      },
    });
    return () => trigger.kill();
  }, []);

  // Close the menu on navigation and on Escape
  // biome-ignore lint/correctness/useExhaustiveDependencies: close whenever the route changes
  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.documentElement.dataset.menuOpen = 'true';
    return () => {
      document.removeEventListener('keydown', onKey);
      delete document.documentElement.dataset.menuOpen;
    };
  }, [menuOpen]);

  const isCurrent = (href: string) =>
    !href.includes('#') && pathname.startsWith(href) ? 'page' : undefined;

  return (
    <>
      <div ref={sentinel} className={styles.sentinel} aria-hidden />
      <header
        ref={header}
        className={styles.navbar}
        data-scrolled={scrolled || menuOpen}
        data-menu={menuOpen || undefined}
      >
        <div className={styles.inner}>
          <RouterLink href="/" className={styles.logo} aria-label={`${config.name} home`}>
            <Logo />
          </RouterLink>
          <nav className={styles.nav} aria-label="Main">
            <ul className={styles.navList}>
              {links.map(({ label, href }) => (
                <li key={label}>
                  <RouterLink
                    href={href}
                    className={styles.navLink}
                    aria-current={isCurrent(href)}
                  >
                    {label}
                  </RouterLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.actions}>
            <ThemeToggle />
            <Button href={ctaLink.href} size="s" className={styles.cta}>
              {ctaLink.label}
            </Button>
            <NavToggle
              menuOpen={menuOpen}
              controls="mobile-menu"
              onClick={() => setMenuOpen(open => !open)}
            />
          </div>
        </div>
        <nav
          id="mobile-menu"
          className={styles.mobileNav}
          data-open={menuOpen}
          aria-label="Main"
          hidden={!menuOpen}
        >
          <ul className={styles.mobileList}>
            {[...links, ctaLink].map(({ label, href }, index) => (
              <li key={label} style={{ '--index': index } as React.CSSProperties}>
                <RouterLink
                  href={href}
                  className={styles.mobileLink}
                  aria-current={isCurrent(href)}
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </RouterLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
    </>
  );
}

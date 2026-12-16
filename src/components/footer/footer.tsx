import RouterLink from 'next/link';
import { Icon } from '~/components/icon';
import { Logo } from '~/components/logo';
import { config } from '~/config';
import { articles } from '~/content/articles';
import { projects } from '~/content/work';
import { getNavLinks, socialLinks } from '~/layouts/navbar/nav-data';
import { classes } from '~/utils/style';
import styles from './footer.module.css';

export function Footer({ className }: { className?: string }) {
  // Same rule as the nav: only link to sections that have real content
  const navLinks = getNavLinks({
    hasWork: projects.length > 0,
    hasArticles: Object.keys(articles).length > 0,
  });

  return (
    <footer className={classes(styles.footer, className)}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <RouterLink href="/" className={styles.logo} aria-label={`${config.name} home`}>
            <Logo />
          </RouterLink>
          <p className={styles.tagline}>Made to stand out.</p>
          <nav aria-label="Footer">
            <ul className={styles.navList}>
              {navLinks.map(({ label, href }) => (
                <li key={href}>
                  <RouterLink href={href} className={styles.navLink}>
                    {label}
                  </RouterLink>
                </li>
              ))}
              <li>
                <RouterLink href="/contact" className={styles.navLink}>
                  Contact
                </RouterLink>
              </li>
            </ul>
          </nav>
        </div>
        <div className={styles.links}>
          <a className={styles.email} href={`mailto:${config.email}`}>
            {config.email}
          </a>
          <ul className={styles.social}>
            {socialLinks.map(({ label, url, icon }) => (
              <li key={label}>
                <a
                  className={styles.socialLink}
                  href={url}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon icon={icon} size={22} />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className={styles.legal}>
          © {new Date().getFullYear()} {config.name}
        </p>
      </div>
    </footer>
  );
}

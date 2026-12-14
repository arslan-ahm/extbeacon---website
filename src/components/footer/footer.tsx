import RouterLink from 'next/link';
import { Icon } from '~/components/icon';
import { Logo } from '~/components/logo';
import { config } from '~/config';
import { socialLinks } from '~/layouts/navbar/nav-data';
import { classes } from '~/utils/style';
import styles from './footer.module.css';

export function Footer({ className }: { className?: string }) {
  return (
    <footer className={classes(styles.footer, className)}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <RouterLink href="/" className={styles.logo} aria-label={`${config.name} home`}>
            <Logo />
          </RouterLink>
          <p className={styles.tagline}>Made to stand out.</p>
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

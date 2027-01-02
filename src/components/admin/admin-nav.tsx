'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logoutAction } from '~/lib/admin/actions';
import styles from './admin.module.css';

const GROUPS = [
  { heading: 'Overview', links: [{ href: '/supervise/dashboard', label: 'Dashboard' }] },
  {
    heading: 'Content',
    links: [
      { href: '/supervise/articles', label: 'Blog' },
      { href: '/supervise/projects', label: 'Projects' },
      { href: '/supervise/research', label: 'Research' },
    ],
  },
];

export function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <Link href="/supervise/dashboard" className={styles.brand}>
        Supervise
      </Link>
      <nav aria-label="Admin" className={styles.nav}>
        {GROUPS.map(group => (
          <div key={group.heading} className={styles.navGroup}>
            <span className={styles.navHeading}>{group.heading}</span>
            {group.links.map(link => {
              const current =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={styles.navLink}
                  aria-current={current ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className={styles.account}>
        <a href="/" target="_blank" rel="noreferrer" className={styles.siteLink}>
          View site
        </a>
        <span>{email}</span>
        <form action={logoutAction}>
          <button type="submit" className={styles.buttonGhost}>
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}

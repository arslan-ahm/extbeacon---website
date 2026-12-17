import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import styles from '~/components/admin/admin.module.css';
import { AdminNav } from '~/components/admin/admin-nav';
import { AdminTopbar } from '~/components/admin/admin-topbar';
import { currentAdmin } from '~/lib/admin/guard.server';
import { getShellData } from '~/lib/admin/shell.server';

// Admin pages depend on the signed-in session, so they are never prerendered
export const dynamic = 'force-dynamic';

// The admin is never indexed, and is not linked from anywhere on the public site
export const metadata: Metadata = {
  title: 'Supervise',
  robots: { index: false, follow: false },
};

export default async function SuperviseLayout({ children }: { children: ReactNode }) {
  const email = await currentAdmin();
  const shell = email ? await getShellData() : null;

  return (
    <div className={styles.admin}>
      {email ? (
        <div className={styles.shell}>
          <AdminNav email={email} />
          <div className={styles.main}>
            {shell && (
              <AdminTopbar entries={shell.entries} notifications={shell.notifications} />
            )}
            <main className={styles.container}>{children}</main>
          </div>
        </div>
      ) : (
        children
      )}
    </div>
  );
}

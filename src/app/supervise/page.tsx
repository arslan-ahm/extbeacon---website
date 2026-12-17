import { redirect } from 'next/navigation';
import styles from '~/components/admin/admin.module.css';
import { LoginForm } from '~/components/admin/login-form';
import { adminConfig } from '~/lib/admin/config';
import { currentAdmin } from '~/lib/admin/guard.server';

// Admin pages depend on the signed-in session, so they are never prerendered
export const dynamic = 'force-dynamic';

export default async function SuperviseLogin() {
  if (await currentAdmin()) redirect('/supervise/dashboard');

  const config = adminConfig();
  return (
    <main className={styles.center}>
      <LoginForm
        disabledReason={
          config.configured
            ? undefined
            : 'Admin login is not set up on this server yet. Set ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET.'
        }
      />
    </main>
  );
}

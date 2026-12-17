'use client';

import { loginAction } from '~/lib/admin/actions';
import styles from './admin.module.css';
import { FormError, useAdminAction } from './form-kit';
import { SubmitButton } from './submit-button';

export function LoginForm({ disabledReason }: { disabledReason?: string }) {
  const { error, pending, onSubmit } = useAdminAction(loginAction);

  return (
    <form onSubmit={onSubmit} className={styles.loginCard} aria-labelledby="login-title">
      <h1 id="login-title" className={styles.loginTitle}>
        Sign in to Supervise
      </h1>
      {disabledReason && <p className={styles.muted}>{disabledReason}</p>}
      <label className={styles.field}>
        <span className={styles.label}>Email</span>
        <input
          className={styles.input}
          type="email"
          name="email"
          autoComplete="username"
          required
          disabled={!!disabledReason}
        />
      </label>
      <label className={styles.field}>
        <span className={styles.label}>Password</span>
        <input
          className={styles.input}
          type="password"
          name="password"
          autoComplete="current-password"
          required
          disabled={!!disabledReason}
        />
      </label>
      <FormError message={error} />
      <SubmitButton
        pending={pending}
        pendingLabel="Signing in..."
        disabled={!!disabledReason}
      >
        Sign in
      </SubmitButton>
    </form>
  );
}

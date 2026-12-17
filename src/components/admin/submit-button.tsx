'use client';

import styles from './admin.module.css';

export function SubmitButton({
  children,
  pending,
  pendingLabel = 'Working...',
  disabled,
}: {
  children: string;
  pending: boolean;
  pendingLabel?: string;
  disabled?: boolean;
}) {
  return (
    <button type="submit" className={styles.button} disabled={pending || disabled}>
      {pending ? pendingLabel : children}
    </button>
  );
}

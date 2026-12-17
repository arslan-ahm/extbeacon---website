'use client';

import styles from './admin.module.css';

/** A delete button that asks first. The action is a server action taking the id. */
export function DeleteForm({
  action,
  id,
  title,
}: {
  action: (form: FormData) => Promise<void>;
  id: string;
  title: string;
}) {
  return (
    <form
      action={action}
      onSubmit={event => {
        if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className={styles.buttonDanger}>
        Delete
      </button>
    </form>
  );
}

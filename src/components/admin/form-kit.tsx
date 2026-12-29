'use client';

import {
  type FormEvent,
  type ReactNode,
  useActionState,
  useId,
  useTransition,
} from 'react';
import styles from './admin.module.css';

export interface FormState {
  error?: string;
}

/**
 * Wraps a server action for a form. Submitting dispatches the action by hand instead of
 * using <form action>, because React resets native action forms after every submit and
 * a validation error would wipe what the user typed.
 */
export function useAdminAction(
  action: (previous: FormState, form: FormData) => Promise<FormState>
) {
  const [state, dispatch, pending] = useActionState(action, {});
  const [, startTransition] = useTransition();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => dispatch(form));
  };

  return { error: state.error, pending, onSubmit };
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && <span className={styles.hint}>{hint}</span>}
    </div>
  );
}

export function TextInput(props: {
  name: string;
  label: string;
  hint?: string;
  defaultValue?: string;
  /** Controlled use: pass value and onChange together, without defaultValue */
  value?: string;
  onChange?: (value: string) => void;
  type?: 'text' | 'date' | 'number' | 'url' | 'email';
  required?: boolean;
  maxLength?: number;
  min?: number;
  max?: number;
}) {
  const { label, hint, onChange, ...input } = props;
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <input
        id={id}
        className={styles.input}
        type={input.type ?? 'text'}
        {...input}
        onChange={onChange ? event => onChange(event.target.value) : undefined}
      />
    </Field>
  );
}

export function TextArea(props: {
  name: string;
  label: string;
  hint?: string;
  defaultValue?: string;
  /** Controlled use: pass value and onChange together, without defaultValue */
  value?: string;
  onChange?: (value: string) => void;
  rows?: number;
  required?: boolean;
  maxLength?: number;
  large?: boolean;
}) {
  const { label, hint, large, onChange, ...area } = props;
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <textarea
        id={id}
        className={large ? styles.textarea : styles.input}
        rows={area.rows ?? 3}
        {...area}
        onChange={onChange ? event => onChange(event.target.value) : undefined}
      />
    </Field>
  );
}

export function Check({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className={styles.check}>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      {label}
    </label>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className={`${styles.notice} ${styles.noticeError}`}>
      {message}
    </p>
  );
}

export function SubmitRow({
  pending,
  label,
  cancelHref,
  disabled,
}: {
  pending: boolean;
  label: string;
  cancelHref: string;
  disabled?: boolean;
}) {
  return (
    <div className={styles.actions}>
      <button type="submit" className={styles.button} disabled={pending || disabled}>
        {pending ? 'Saving...' : label}
      </button>
      <a href={cancelHref} className={styles.buttonGhost}>
        Cancel
      </a>
    </div>
  );
}

'use client';

import { useMemo } from 'react';
import { saveResearchAction } from '~/lib/admin/actions';
import type { ResearchInput } from '~/lib/content/schemas';
import styles from './admin.module.css';
import {
  Check,
  FormError,
  SubmitRow,
  TextArea,
  TextInput,
  useAdminAction,
} from './form-kit';
import { Notice } from './notice';

export function ResearchForm({
  id,
  data,
  connected,
}: {
  id: string | null;
  data?: ResearchInput;
  connected: boolean;
}) {
  const action = useMemo(() => saveResearchAction.bind(null, id ?? ''), [id]);
  const { error, pending, onSubmit } = useAdminAction(action);

  return (
    <form onSubmit={onSubmit} className={styles.form}>
      {!connected && (
        <Notice tone="info">
          The database is not connected yet, so this topic cannot be saved. Connect
          Supabase to save changes.
        </Notice>
      )}
      <FormError message={error} />
      <div className={styles.fieldGrid}>
        <TextInput
          name="title"
          label="Heading"
          defaultValue={data?.title}
          required
          maxLength={120}
        />
        <TextInput
          name="meta"
          label="Label"
          hint="Short word above the heading, e.g. Users"
          defaultValue={data?.meta}
          required
          maxLength={40}
        />
      </div>
      <div className={styles.fieldGrid}>
        <TextInput
          name="slug"
          label="Identifier"
          hint="Lowercase, with dashes. Used for the section link on the research page."
          defaultValue={data?.slug}
          required
          maxLength={120}
        />
        <TextInput
          name="position"
          label="Order"
          type="number"
          min={0}
          max={9999}
          defaultValue={String(data?.position ?? 0)}
          hint="Lower numbers come first"
        />
      </div>
      <TextArea
        name="body"
        label="Text"
        defaultValue={data?.body}
        rows={4}
        required
        maxLength={600}
      />
      <div className={styles.checks}>
        <Check
          name="published"
          label="Published"
          defaultChecked={data ? data.published : true}
        />
      </div>
      <SubmitRow
        pending={pending}
        label="Save topic"
        cancelHref="/supervise/research"
        disabled={!connected}
      />
    </form>
  );
}

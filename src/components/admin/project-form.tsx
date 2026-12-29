'use client';

import { useMemo, useRef, useState } from 'react';
import { saveProjectAction } from '~/lib/admin/actions';
import { slugify, wordsHint } from '~/lib/admin/projects-view';
import { PLATFORMS, type ProjectInput } from '~/lib/content/schemas';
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

export function ProjectForm({
  id,
  data,
  connected,
}: {
  id: string | null;
  data?: ProjectInput;
  connected: boolean;
}) {
  const action = useMemo(() => saveProjectAction.bind(null, id ?? ''), [id]);
  const { error, pending, onSubmit } = useAdminAction(action);

  const [title, setTitle] = useState(data?.title ?? '');
  const [slug, setSlug] = useState(data?.slug ?? '');
  const [summary, setSummary] = useState(data?.summary ?? '');
  // A new project's address follows its name until someone types in the address field.
  // An existing project's address is left alone: changing it breaks links to the page.
  const slugEdited = useRef(Boolean(id));

  const onTitle = (value: string) => {
    setTitle(value);
    if (!slugEdited.current) setSlug(slugify(value));
  };
  const onSlug = (value: string) => {
    slugEdited.current = value !== '';
    setSlug(value);
  };

  return (
    <form onSubmit={onSubmit} className={styles.form}>
      {!connected && (
        <Notice tone="info">
          The database is not connected yet, so this project cannot be saved. Connect
          Supabase to save changes.
        </Notice>
      )}
      <FormError message={error} />
      <div className={styles.fieldGrid}>
        <TextInput
          name="title"
          label="Project name"
          value={title}
          onChange={onTitle}
          required
          maxLength={120}
        />
        <TextInput
          name="client"
          label="Client"
          defaultValue={data?.client}
          required
          maxLength={120}
        />
      </div>
      <div className={styles.fieldGrid}>
        <TextInput
          name="slug"
          label="Web address"
          hint={
            id
              ? `/work/${slug}. Changing it breaks links to the old address.`
              : slug
                ? `/work/${slug}`
                : 'Filled in from the name. Lowercase, with dashes.'
          }
          value={slug}
          onChange={onSlug}
          required
          maxLength={120}
        />
        <TextInput
          name="year"
          label="Year"
          type="number"
          min={2000}
          max={2100}
          defaultValue={String(data?.year ?? new Date().getFullYear())}
          required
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
        name="summary"
        label="Summary"
        hint={wordsHint(summary, 25)}
        value={summary}
        onChange={setSummary}
        rows={2}
        required
        maxLength={300}
      />
      <TextArea
        name="services"
        label="Services"
        hint="Separate with commas, e.g. Web design, Development"
        defaultValue={data?.services.join(', ')}
        rows={2}
        required
      />
      <fieldset className={styles.field} style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className={styles.label}>Platforms</legend>
        <div className={styles.checks}>
          {PLATFORMS.map(platform => (
            <label key={platform} className={styles.check}>
              <input
                type="checkbox"
                name="platforms"
                value={platform}
                defaultChecked={data?.platforms.includes(platform)}
              />
              {platform}
            </label>
          ))}
        </div>
      </fieldset>
      <TextInput
        name="url"
        label="Live address (optional)"
        type="url"
        hint="https:// only"
        defaultValue={data?.url}
        maxLength={300}
      />
      <div className={styles.checks}>
        <Check
          name="published"
          label="Published"
          defaultChecked={data ? data.published : true}
        />
        <Check name="featured" label="Featured" defaultChecked={data?.featured} />
      </div>
      <SubmitRow
        pending={pending}
        label="Save project"
        cancelHref="/supervise/projects"
        disabled={!connected}
      />
    </form>
  );
}

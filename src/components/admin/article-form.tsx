'use client';

import { useMemo } from 'react';
import { saveArticleAction } from '~/lib/admin/actions';
import type { ArticleInput } from '~/lib/content/schemas';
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

export function ArticleForm({
  id,
  data,
  connected,
  today,
}: {
  /** Database id, or null for a new article */
  id: string | null;
  data?: ArticleInput;
  connected: boolean;
  /** Today's date, passed in so the server and browser render the same value */
  today: string;
}) {
  const action = useMemo(() => saveArticleAction.bind(null, id ?? ''), [id]);
  const { error, pending, onSubmit } = useAdminAction(action);

  return (
    <form onSubmit={onSubmit} className={styles.form}>
      {!connected && (
        <Notice tone="info">
          The database is not connected yet, so this article cannot be saved. Connect
          Supabase to save changes.
        </Notice>
      )}
      <FormError message={error} />
      <div className={styles.fieldGrid}>
        <TextInput
          name="title"
          label="Title"
          defaultValue={data?.title}
          required
          maxLength={140}
        />
        <TextInput
          name="slug"
          label="Web address"
          hint="Lowercase, with dashes. My first post becomes /articles/my-first-post"
          defaultValue={data?.slug}
          required
          maxLength={120}
        />
      </div>
      <TextArea
        name="abstract"
        label="Summary"
        hint="One or two sentences. Shown on the blog list and in search results."
        defaultValue={data?.abstract}
        rows={2}
        required
        maxLength={300}
      />
      <div className={styles.fieldGrid}>
        <TextInput
          name="publishedOn"
          label="Publish date"
          type="date"
          defaultValue={data?.publishedOn ?? today}
          required
        />
        <TextInput
          name="banner"
          label="Banner image (optional)"
          hint="A https:// address, or a path such as /work/my-project/cover.png"
          defaultValue={data?.banner}
          maxLength={500}
        />
      </div>
      <TextArea
        name="body"
        label="Article"
        hint="Plain text. Separate paragraphs with a blank line. Links and images are not supported here yet."
        defaultValue={data?.body}
        rows={16}
        required
        large
      />
      <div className={styles.checks}>
        <Check
          name="published"
          label="Published"
          defaultChecked={data ? data.published : true}
        />
        <Check
          name="featured"
          label="Featured on the blog"
          defaultChecked={data?.featured}
        />
      </div>
      <SubmitRow
        pending={pending}
        label="Save article"
        cancelHref="/supervise/articles"
        disabled={!connected}
      />
    </form>
  );
}

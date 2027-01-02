'use client';

import { useMemo, useState } from 'react';
import { RichEditor } from '~/components/editor/rich-editor';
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
  // The article text is Markdown, written in the block editor and sent with the form
  const [body, setBody] = useState(data?.body ?? '');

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
      <div className={styles.field}>
        <span className={styles.label} id="article-label">
          Article
        </span>
        <RichEditor
          value={body}
          onChange={setBody}
          label="Article text"
          placeholder="Start writing. Type / for headings, lists, quotes and more."
        />
        <input type="hidden" name="body" value={body} />
        <span className={styles.hint}>
          Select text to bold it or add a link. Pictures are not supported yet.
        </span>
      </div>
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

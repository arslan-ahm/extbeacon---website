import type { ReactNode } from 'react';
import styles from './admin.module.css';

type Tone = 'success' | 'error' | 'info';

function toneClass(tone: Tone): string | undefined {
  if (tone === 'success') return styles.noticeSuccess;
  if (tone === 'error') return styles.noticeError;
  return styles.noticeInfo;
}

export function Notice({
  tone = 'info',
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={[styles.notice, toneClass(tone)].join(' ')}
    >
      {children}
    </p>
  );
}

/** The one-line result of the last action, from the ?saved / ?deleted / ?error query. */
export function flashFrom(params: { saved?: string; deleted?: string; error?: string }) {
  if (params.error) return { tone: 'error' as const, text: params.error };
  if (params.saved)
    return { tone: 'success' as const, text: 'Saved. The site has been updated.' };
  if (params.deleted) return { tone: 'success' as const, text: 'Deleted.' };
  return null;
}

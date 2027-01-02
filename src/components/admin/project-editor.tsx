'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { wordsHint } from '~/lib/admin/projects-view';
import {
  draftFragment,
  draftProblems,
  PLATFORM_OPTIONS,
  type PlatformOption,
  PREVIEW_DRAFT,
  PREVIEW_READY,
  type ProjectDraft,
  safeUrl,
  splitList,
} from '~/lib/work-draft';
import styles from './admin.module.css';
import { TextArea, TextInput } from './form-kit';

type DeviceKey = 'desktop' | 'tablet' | 'phone';

/** The width each device shows the page at, in CSS pixels. The preview scales to fit. */
const DEVICES: { key: DeviceKey; label: string; width: number }[] = [
  { key: 'desktop', label: 'Desktop', width: 1440 },
  { key: 'tablet', label: 'Tablet', width: 820 },
  { key: 'phone', label: 'Phone', width: 390 },
];

const SUMMARY_LIMIT = 25;

/**
 * Edit a project and see the real page change as you type. The preview is the public
 * project page itself, framed, with these fields laid over it, so what you see is what
 * visitors get. Projects built into the site are code, so saving means copying the
 * changed lines into the project's file; the editor writes those lines for you.
 */
export function ProjectEditor({
  slug,
  initial,
}: {
  slug: string;
  initial: ProjectDraft;
}) {
  const [draft, setDraft] = useState<ProjectDraft>(initial);
  const [servicesText, setServicesText] = useState(initial.services.join(', '));
  const [yearText, setYearText] = useState(String(initial.year));
  const [device, setDevice] = useState<DeviceKey>('desktop');
  const [reloadKey, setReloadKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const set = useCallback(
    (patch: Partial<ProjectDraft>) => setDraft(previous => ({ ...previous, ...patch })),
    []
  );

  // ---- talking to the preview frame ----
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef(draft);
  latest.current = draft;

  const send = useCallback(() => {
    frame.current?.contentWindow?.postMessage(
      { type: PREVIEW_DRAFT, draft: latest.current },
      window.location.origin
    );
  }, []);

  // Every change goes to the frame at once
  // biome-ignore lint/correctness/useExhaustiveDependencies: draft is the trigger
  useEffect(() => send(), [draft, send]);

  // The frame says when it has loaded; then it gets the current draft
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== frame.current?.contentWindow) return;
      if ((event.data as { type?: unknown } | null)?.type === PREVIEW_READY) send();
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [send]);

  // ---- fitting the frame to the space ----
  const stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const virtual = DEVICES.find(entry => entry.key === device)?.width ?? 1440;
  const scale = size.width > 0 ? Math.min(1, size.width / virtual) : 1;

  // ---- what changed ----
  const fragment = useMemo(() => draftFragment(initial, draft), [initial, draft]);
  const changed = fragment !== '';

  const reset = () => {
    setDraft(initial);
    setServicesText(initial.services.join(', '));
    setYearText(String(initial.year));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(fragment);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the text is on screen to select
    }
  };

  const togglePlatform = (platform: PlatformOption) =>
    set({
      platforms: draft.platforms.includes(platform)
        ? draft.platforms.filter(entry => entry !== platform)
        : PLATFORM_OPTIONS.filter(
            entry => entry === platform || draft.platforms.includes(entry)
          ),
    });

  const problems = useMemo(() => draftProblems(draft, SUMMARY_LIMIT), [draft]);
  const urlProblem = (value: string) =>
    value.trim() && !safeUrl(value)
      ? 'Use a full address starting with https://'
      : undefined;

  return (
    <div className={styles.editorLayout}>
      <div className={styles.editorForm}>
        <div className={styles.editorHead}>
          <h2 className={styles.sectionTitle} style={{ margin: 0 }}>
            Edit
          </h2>
          <button
            type="button"
            className={styles.buttonGhost}
            onClick={reset}
            disabled={!changed}
          >
            Reset
          </button>
        </div>

        <TextInput
          name="title"
          label="Title"
          value={draft.title}
          onChange={title => set({ title })}
          maxLength={120}
        />
        <TextInput
          name="client"
          label="Made by"
          hint="Shown above the title, with the year"
          value={draft.client}
          onChange={client => set({ client })}
          maxLength={120}
        />
        <TextInput
          name="year"
          label="Year"
          type="number"
          min={2000}
          max={2100}
          value={yearText}
          onChange={value => {
            setYearText(value);
            const year = Number.parseInt(value, 10);
            if (Number.isInteger(year) && year >= 1900 && year <= 2200) set({ year });
          }}
        />
        <TextArea
          name="summary"
          label="Summary"
          hint={wordsHint(draft.summary, SUMMARY_LIMIT)}
          value={draft.summary}
          onChange={summary => set({ summary })}
          rows={3}
          maxLength={400}
        />
        <TextInput
          name="services"
          label="What it is"
          hint="Separate with commas, e.g. Product design, Web app"
          value={servicesText}
          onChange={value => {
            setServicesText(value);
            set({ services: splitList(value) });
          }}
        />

        <fieldset className={styles.fieldset}>
          <legend className={styles.label}>Platforms</legend>
          <div className={styles.checks}>
            {PLATFORM_OPTIONS.map(platform => (
              <label key={platform} className={styles.check}>
                <input
                  type="checkbox"
                  checked={draft.platforms.includes(platform)}
                  onChange={() => togglePlatform(platform)}
                />
                {platform}
              </label>
            ))}
          </div>
        </fieldset>

        <h3 className={styles.groupTitle}>Where to get it</h3>
        <TextInput
          name="url"
          label="Live site"
          hint={urlProblem(draft.url) ?? 'Adds a "Visit the live site" button'}
          value={draft.url}
          onChange={url => set({ url })}
          type="url"
        />
        <TextInput
          name="link-web"
          label="Website link"
          hint={urlProblem(draft.links.web)}
          value={draft.links.web}
          onChange={web => set({ links: { ...draft.links, web } })}
          type="url"
        />
        <TextInput
          name="link-ios"
          label="App Store link"
          hint={urlProblem(draft.links.ios) ?? 'Leave empty until the app is published'}
          value={draft.links.ios}
          onChange={ios => set({ links: { ...draft.links, ios } })}
          type="url"
        />
        <TextInput
          name="link-android"
          label="Google Play link"
          hint={
            urlProblem(draft.links.android) ?? 'Leave empty until the app is published'
          }
          value={draft.links.android}
          onChange={android => set({ links: { ...draft.links, android } })}
          type="url"
        />

        {draft.story && (
          <>
            <h3 className={styles.groupTitle}>The two "inside the app" chapters</h3>
            <TextInput
              name="story-desktop-title"
              label="Computer chapter title"
              value={draft.story.desktop.title}
              onChange={title =>
                draft.story &&
                set({
                  story: { ...draft.story, desktop: { ...draft.story.desktop, title } },
                })
              }
              maxLength={120}
            />
            <TextArea
              name="story-desktop-text"
              label="Computer chapter text"
              value={draft.story.desktop.text}
              onChange={text =>
                draft.story &&
                set({
                  story: { ...draft.story, desktop: { ...draft.story.desktop, text } },
                })
              }
              rows={3}
              maxLength={600}
            />
            <TextInput
              name="story-mobile-title"
              label="Phone chapter title"
              value={draft.story.mobile.title}
              onChange={title =>
                draft.story &&
                set({
                  story: { ...draft.story, mobile: { ...draft.story.mobile, title } },
                })
              }
              maxLength={120}
            />
            <TextArea
              name="story-mobile-text"
              label="Phone chapter text"
              value={draft.story.mobile.text}
              onChange={text =>
                draft.story &&
                set({
                  story: { ...draft.story, mobile: { ...draft.story.mobile, text } },
                })
              }
              rows={3}
              maxLength={600}
            />
          </>
        )}

        <section className={styles.changes} aria-labelledby="changes-title">
          <h3 id="changes-title" className={styles.groupTitle} style={{ margin: 0 }}>
            Save these changes
          </h3>
          {problems.length > 0 && (
            <ul role="alert" className={styles.problems}>
              {problems.map(problem => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          )}
          {changed ? (
            <>
              <p className={styles.hint} style={{ margin: 0 }}>
                This project is written in the site's code. Paste these lines into{' '}
                <code>src/content/work/{slug}/project.ts</code>, replacing the ones with
                the same names, then deploy.
              </p>
              <pre className={styles.fragment}>{fragment}</pre>
              <div className={styles.actions}>
                <button type="button" className={styles.button} onClick={copy}>
                  Copy lines
                </button>
                <span role="status" className={styles.hint}>
                  {copied ? 'Copied' : ''}
                </span>
              </div>
            </>
          ) : (
            <p className={styles.hint} style={{ margin: 0 }}>
              No changes yet. Edit a field and the page on the right changes with it.
            </p>
          )}
        </section>
      </div>

      <section className={styles.previewPane} aria-label="Live preview">
        <div className={styles.previewBar}>
          {/* biome-ignore lint/a11y/useSemanticElements: a segmented control of toggle buttons, not a form group */}
          <div className={styles.segmented} role="group" aria-label="Preview size">
            {DEVICES.map(entry => (
              <button
                key={entry.key}
                type="button"
                className={styles.segment}
                aria-pressed={device === entry.key}
                onClick={() => setDevice(entry.key)}
              >
                {entry.label}
              </button>
            ))}
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.buttonGhost}
              onClick={() => setReloadKey(key => key + 1)}
            >
              Reload
            </button>
            <a
              className={styles.buttonGhost}
              href={`/work/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open the live page
            </a>
          </div>
        </div>
        <div ref={stage} className={styles.previewStage}>
          <div
            className={styles.previewFrame}
            style={{ width: virtual * scale, height: '100%' }}
          >
            <iframe
              key={reloadKey}
              ref={frame}
              title={`Live preview of ${draft.title}`}
              src={`/preview/work/${slug}`}
              onLoad={send}
              style={{
                width: virtual,
                height: scale > 0 ? size.height / scale : '100%',
                transform: `scale(${scale})`,
              }}
            />
          </div>
        </div>
        <p className={styles.hint} style={{ margin: 0 }}>
          This is the real project page, shown at {virtual}px wide. Nothing is saved until
          you copy the lines and deploy.
        </p>
      </section>
    </div>
  );
}

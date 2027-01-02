'use client';

import { type ReactNode, useEffect, useState } from 'react';
import type { Project } from '~/lib/work';
import { applyDraft, draftSchema, PREVIEW_DRAFT, PREVIEW_READY } from '~/lib/work-draft';
import { ProjectView } from './project-view';

/**
 * The project page, drawn in the browser so the admin editor can change it as someone
 * types. It listens for drafts from the admin window that framed it (same site only),
 * checks each one, and shows the project with the draft laid over it. Nothing here is saved.
 */
export function ProjectPreview({
  base,
  next,
  tail,
}: {
  base: Project;
  next?: Project;
  tail?: ReactNode;
}) {
  const [project, setProject] = useState(base);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      // Only the admin window that framed this page, from this same site
      if (event.origin !== window.location.origin) return;
      if (event.source !== window.parent) return;
      const data: unknown = event.data;
      if (!data || typeof data !== 'object') return;
      if ((data as { type?: unknown }).type !== PREVIEW_DRAFT) return;
      const parsed = draftSchema.safeParse((data as { draft?: unknown }).draft);
      // An invalid draft is ignored, so the page keeps the last good version
      if (parsed.success) setProject(applyDraft(base, parsed.data));
    };
    window.addEventListener('message', onMessage);
    // Tell the editor it can send the current draft now
    if (window.parent !== window) {
      window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);
    }
    return () => window.removeEventListener('message', onMessage);
  }, [base]);

  return <ProjectView project={project} next={next} tail={tail} />;
}

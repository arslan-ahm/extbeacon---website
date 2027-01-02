import 'server-only';
import { cache } from 'react';
import { getOverview } from './overview.server';
import {
  type AdminNotification,
  buildNotifications,
  PAGE_ENTRIES,
  type SearchEntry,
} from './shell';

const LIST_PATH = { Article: 'articles', Project: 'projects', Research: 'research' };
const KIND_LABEL = { Article: 'Blog', Project: 'Projects', Research: 'Research' };

/** Search entries and notifications for the top bar. Once per request. */
export const getShellData = cache(
  async (): Promise<{ entries: SearchEntry[]; notifications: AdminNotification[] }> => {
    const overview = await getOverview();
    const entries: SearchEntry[] = [
      ...PAGE_ENTRIES,
      ...overview.items.map(item => ({
        label: item.title,
        hint: KIND_LABEL[item.kind],
        // Built-in content has no edit page, so it opens its list
        href: item.editHref ?? `/supervise/${LIST_PATH[item.kind]}`,
      })),
    ];
    const drafts =
      overview.articles.total -
      overview.articles.published +
      (overview.projects.total - overview.projects.published) +
      (overview.research.total - overview.research.published);

    return {
      entries,
      notifications: buildNotifications({
        databaseConnected: overview.database.connected,
        loginSource: overview.login.source as
          | 'environment'
          | 'development-default'
          | 'missing',
        sampleRows: overview.sampleRows,
        drafts,
        analyticsConnected: overview.analytics.connected,
        searchConsole: overview.searchConsole,
      }),
    };
  }
);

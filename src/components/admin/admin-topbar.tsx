'use client';

import {
  BellIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  SunIcon,
} from '@phosphor-icons/react/dist/ssr';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTheme } from '~/components/theme-provider';
import {
  type AdminNotification,
  filterEntries,
  type SearchEntry,
} from '~/lib/admin/shell';
import styles from './admin.module.css';

const READ_KEY = 'supervise-read-notifications';

function readIds(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(READ_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(x => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function AdminTopbar({
  entries,
  notifications,
}: {
  entries: SearchEntry[];
  notifications: AdminNotification[];
}) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const listId = useId();

  // Search
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const results = useMemo(() => filterEntries(entries, query), [entries, query]);

  // Notifications
  const [panelOpen, setPanelOpen] = useState(false);
  const [read, setRead] = useState<string[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const unread = notifications.filter(n => !read.includes(n.id));

  useEffect(() => setRead(readIds()), []);

  // Ctrl/Cmd+K focuses search; a click outside or Escape closes the popovers
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        input.current?.focus();
      }
      if (event.key === 'Escape') {
        setPanelOpen(false);
        setSearchOpen(false);
      }
    };
    const onClick = (event: MouseEvent) => {
      if (!panel.current?.contains(event.target as Node)) setPanelOpen(false);
      if (!input.current?.closest(`.${styles.search}`)?.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, []);

  const go = (href: string) => {
    setQuery('');
    setSearchOpen(false);
    input.current?.blur();
    router.push(href);
  };

  const markAllRead = () => {
    const ids = notifications.map(n => n.id);
    setRead(ids);
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(ids));
    } catch {
      // Storage can be unavailable; they stay read for this visit
    }
  };

  const showResults = searchOpen && query.trim() !== '';

  return (
    <div className={styles.topbar}>
      <search className={styles.search}>
        <MagnifyingGlassIcon size={18} aria-hidden className={styles.searchIcon} />
        <input
          ref={input}
          type="search"
          value={query}
          placeholder="Search pages and content"
          aria-label="Search pages and content"
          role="combobox"
          aria-expanded={showResults}
          aria-controls={listId}
          aria-activedescendant={showResults ? `${listId}-${active}` : undefined}
          className={styles.searchInput}
          onChange={event => {
            setQuery(event.target.value);
            setActive(0);
            setSearchOpen(true);
          }}
          onFocus={() => setSearchOpen(true)}
          onKeyDown={event => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setActive(i => Math.min(i + 1, results.length - 1));
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setActive(i => Math.max(i - 1, 0));
            } else if (event.key === 'Enter' && results[active]) {
              event.preventDefault();
              go(results[active].href);
            }
          }}
        />
        <kbd className={styles.kbd} aria-hidden>
          Ctrl K
        </kbd>
        {showResults && (
          <div id={listId} role="listbox" className={styles.results}>
            {results.length === 0 ? (
              <div className={styles.noResults}>Nothing found for “{query.trim()}”</div>
            ) : (
              results.map((entry, i) => (
                <div
                  key={`${entry.href}-${entry.label}`}
                  tabIndex={-1}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  className={styles.result}
                  onMouseEnter={() => setActive(i)}
                  onMouseDown={event => {
                    event.preventDefault();
                    go(entry.href);
                  }}
                >
                  <span>{entry.label}</span>
                  <span className={styles.resultHint}>{entry.hint}</span>
                </div>
              ))
            )}
          </div>
        )}
      </search>

      <div className={styles.topActions}>
        <button
          type="button"
          className={styles.iconButton}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          onClick={() => toggleTheme?.()}
        >
          {theme === 'dark' ? (
            <SunIcon size={20} aria-hidden />
          ) : (
            <MoonIcon size={20} aria-hidden />
          )}
        </button>

        <div ref={panel} className={styles.bellWrap}>
          <button
            type="button"
            className={styles.iconButton}
            aria-label={`Notifications, ${unread.length} unread`}
            aria-expanded={panelOpen}
            aria-haspopup="true"
            onClick={() => setPanelOpen(open => !open)}
          >
            <BellIcon size={20} aria-hidden />
            {unread.length > 0 && <span className={styles.badge}>{unread.length}</span>}
          </button>
          {panelOpen && (
            <section className={styles.panel} aria-label="Notifications">
              <div className={styles.panelHead}>
                <strong>Notifications</strong>
                <button
                  type="button"
                  className={styles.linkButton}
                  onClick={markAllRead}
                  disabled={unread.length === 0}
                >
                  Mark all read
                </button>
              </div>
              {notifications.length === 0 ? (
                <p className={styles.panelEmpty}>Nothing needs your attention.</p>
              ) : (
                <ul className={styles.panelList}>
                  {notifications.map(item => {
                    const isUnread = !read.includes(item.id);
                    const body = (
                      <>
                        <span className={styles.noteTitle}>
                          {isUnread && <span className={styles.unreadDot} aria-hidden />}
                          {item.title}
                        </span>
                        <span className={styles.noteDetail}>{item.detail}</span>
                      </>
                    );
                    return (
                      <li key={item.id} data-tone={item.tone}>
                        {item.href ? (
                          <button
                            type="button"
                            className={styles.note}
                            onClick={() => {
                              setPanelOpen(false);
                              router.push(item.href as string);
                            }}
                          >
                            {body}
                          </button>
                        ) : (
                          <div className={styles.note}>{body}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

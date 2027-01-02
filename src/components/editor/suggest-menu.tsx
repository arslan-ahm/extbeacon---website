'use client';

import {
  forwardRef,
  type ReactNode,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import styles from './editor.module.css';

export interface MenuItem {
  key: string;
  title: string;
  hint?: string;
  icon?: ReactNode;
  group?: string;
}

export interface SuggestMenuHandle {
  onKeyDown: (event: KeyboardEvent) => boolean;
}

interface Props {
  items: MenuItem[];
  onPick: (item: MenuItem) => void;
  onClose?: () => void;
  /** Where the caret is (from the suggestion plugin) */
  clientRect?: (() => DOMRect | null) | null;
  label: string;
  empty?: string;
  width?: number;
}

/** Fixed below the caret, or above it when it does not fit; kept inside the window. */
function place(rect: DOMRect | null | undefined, width: number, height: number) {
  if (!rect) return null;
  const below = rect.bottom + 6;
  const up = below + height > window.innerHeight - 8 && rect.top - height - 6 > 8;
  return {
    left: Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)),
    top: up ? rect.top - height - 6 : below,
  };
}

/**
 * The list "/" opens. Arrow keys move and wrap, Enter or Tab picks, Escape closes.
 * Keyboard use goes through the plugin, which hands the key events to onKeyDown.
 */
export const SuggestMenu = forwardRef<SuggestMenuHandle, Props>(function SuggestMenu(
  { items, onPick, onClose, clientRect, label, empty = 'Nothing matches', width = 300 },
  ref
) {
  const [active, setActive] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: restart at the top whenever the list changes
  useEffect(() => setActive(0), [items]);

  useImperativeHandle(
    ref,
    () => ({
      onKeyDown: event => {
        if (event.key === 'ArrowDown') {
          setActive(i => (items.length ? (i + 1) % items.length : 0));
          return true;
        }
        if (event.key === 'ArrowUp') {
          setActive(i => (items.length ? (i - 1 + items.length) % items.length : 0));
          return true;
        }
        if (event.key === 'Enter' || event.key === 'Tab') {
          const item = items[Math.min(active, items.length - 1)];
          if (!item) return false;
          onPick(item);
          return true;
        }
        if (event.key === 'Escape') {
          onClose?.();
          return true;
        }
        return false;
      },
    }),
    [items, active, onPick, onClose]
  );

  useLayoutEffect(() => {
    const height = box.current?.offsetHeight ?? 320;
    const next = place(clientRect?.(), width, height);
    setPosition(p =>
      p && next && p.left === next.left && p.top === next.top ? p : next
    );
  }, [clientRect, width]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: scroll the active item into view when it changes
  useEffect(() => {
    box.current?.querySelector('[data-active="true"]')?.scrollIntoView({
      block: 'nearest',
    });
  }, [active]);

  if (typeof document === 'undefined') return null;
  let lastGroup: string | undefined;

  return createPortal(
    <div
      ref={box}
      role="listbox"
      aria-label={label}
      style={{ width, left: position?.left ?? -9999, top: position?.top ?? -9999 }}
      className={styles.menu}
      // Keep the caret in the editor while the list is used with the mouse
      onMouseDown={event => event.preventDefault()}
    >
      {!items.length && <p className={styles.menuEmpty}>{empty}</p>}
      {items.map((item, index) => {
        const head = item.group && item.group !== lastGroup ? item.group : null;
        lastGroup = item.group;
        return (
          <div key={item.key}>
            {head && <p className={styles.menuGroup}>{head}</p>}
            <button
              type="button"
              role="option"
              aria-selected={index === active}
              data-active={index === active}
              onMouseEnter={() => setActive(index)}
              onClick={() => onPick(item)}
              className={styles.menuItem}
            >
              {item.icon && <span className={styles.menuIcon}>{item.icon}</span>}
              <span className={styles.menuText}>
                <span className={styles.menuTitle}>{item.title}</span>
                {item.hint && <span className={styles.menuHint}>{item.hint}</span>}
              </span>
            </button>
          </div>
        );
      })}
    </div>,
    document.body
  );
});

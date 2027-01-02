'use client';

import { Plus } from '@phosphor-icons/react';
import { EditorContent, useEditor } from '@tiptap/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { countWords } from './blocks';
import { BubbleBar } from './bubble-bar';
import styles from './editor.module.css';
import { editorExtensions, getMarkdown } from './extensions';
import { SlashCommand } from './slash-command';

interface Props {
  /** The text as Markdown (what is saved) */
  value: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  /** Label read by screen readers */
  label?: string;
  /** Ctrl+S / Cmd+S */
  onSave?: () => void;
}

/**
 * A block editor in the style of Notion: type "/" for blocks, select text for formatting.
 * It reads and writes Markdown, so the saved text is the same one the public page renders.
 */
export function RichEditor({
  value,
  onChange,
  placeholder = 'Write here. Type / for blocks.',
  label = 'Article text',
  onSave,
}: Props) {
  // The Markdown last sent out or last given: a new value from outside replaces the
  // content, but our own echo does not
  const known = useRef(value);
  const callbacks = useRef({ onChange, onSave });
  callbacks.current = { onChange, onSave };
  const wrap = useRef<HTMLDivElement>(null);
  const [plus, setPlus] = useState<{ top: number; left: number } | null>(null);
  const [words, setWords] = useState(() => countWords(value));

  const extensions = useMemo(
    () => editorExtensions({ placeholder, extra: [SlashCommand] }),
    [placeholder]
  );

  const editor = useEditor({
    extensions,
    content: value,
    // The page is server rendered first; build the editor once it is in the browser
    immediatelyRender: false,
    editorProps: {
      attributes: {
        'aria-label': label,
        'aria-multiline': 'true',
        role: 'textbox',
        spellcheck: 'true',
        class: styles.content ?? '',
      },
      handleKeyDown: (_view, event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
          event.preventDefault();
          callbacks.current.onSave?.();
          return true;
        }
        return false;
      },
    },
    onUpdate: ({ editor: current }) => {
      const markdown = getMarkdown(current);
      if (markdown === known.current) return;
      known.current = markdown;
      setWords(countWords(markdown));
      callbacks.current.onChange(markdown);
    },
  });

  // A new text from outside (a different article, a reset): show it without echoing it back
  useEffect(() => {
    if (!editor || editor.isDestroyed || value === known.current) return;
    known.current = value;
    setWords(countWords(value));
    editor.commands.setContent(value, false);
  }, [editor, value]);

  // The "+" in the margin beside an empty line
  useEffect(() => {
    if (!editor) return;
    const update = () => {
      const { $from, empty } = editor.state.selection;
      const box = wrap.current;
      const show =
        box &&
        editor.isEditable &&
        editor.isFocused &&
        empty &&
        $from.depth === 1 &&
        $from.parent.type.name === 'paragraph' &&
        $from.parent.childCount === 0;
      if (!show) {
        setPlus(null);
        return;
      }
      const at = editor.view.coordsAtPos($from.pos);
      const rect = box.getBoundingClientRect();
      const left = at.left - rect.left - 34;
      if (left < 2) {
        setPlus(null);
        return;
      }
      const top = at.top - rect.top + (at.bottom - at.top) / 2 - 14;
      setPlus(p => (p && p.top === top && p.left === left ? p : { top, left }));
    };
    const hide = () => setTimeout(update, 0);
    editor.on('selectionUpdate', update);
    editor.on('transaction', update);
    editor.on('focus', update);
    editor.on('blur', hide);
    return () => {
      editor.off('selectionUpdate', update);
      editor.off('transaction', update);
      editor.off('focus', update);
      editor.off('blur', hide);
    };
  }, [editor]);

  return (
    <div className={styles.editor}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: pointer shortcut only, the editor is keyboard accessible */}
      <div
        ref={wrap}
        className={styles.frame}
        // A click on the empty space below the text puts the caret at the end
        onMouseDown={event => {
          if (editor && event.target === event.currentTarget) {
            event.preventDefault();
            editor.commands.focus('end');
          }
        }}
      >
        {editor && <BubbleBar editor={editor} />}
        {editor && plus && (
          <button
            type="button"
            title="Add a block (or type /)"
            aria-label="Add a block"
            onMouseDown={event => event.preventDefault()}
            onClick={() => editor.chain().focus().insertContent('/').run()}
            style={{ top: plus.top, left: plus.left }}
            className={styles.plus}
          >
            <Plus weight="bold" />
          </button>
        )}
        <EditorContent editor={editor} />
        {!editor && <div className={styles.loading} aria-hidden />}
      </div>
      <p className={styles.footer}>
        {words} word{words === 1 ? '' : 's'}. Type <kbd>/</kbd> for blocks, select text to
        format it.
      </p>
    </div>
  );
}

'use client';

import {
  Check,
  Code,
  LinkBreak,
  LinkSimple,
  TextB,
  TextItalic,
  TextStrikethrough,
} from '@phosphor-icons/react';
import { NodeSelection } from '@tiptap/pm/state';
import { BubbleMenu, type Editor } from '@tiptap/react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { normalizeUrl } from './blocks';
import styles from './editor.module.css';

function Tool({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      data-active={active || undefined}
      // Keep the selection in the editor while the bar is used
      onMouseDown={event => event.preventDefault()}
      onClick={onClick}
      className={styles.tool}
    >
      {children}
    </button>
  );
}

/** The bar over selected text: bold, italic, strike, code, and links. */
export function BubbleBar({ editor }: { editor: Editor }) {
  const [linking, setLinking] = useState(false);
  const [url, setUrl] = useState('');
  const input = useRef<HTMLInputElement>(null);

  // A new selection starts with the buttons again
  useEffect(() => {
    const reset = () => setLinking(false);
    editor.on('selectionUpdate', reset);
    return () => {
      editor.off('selectionUpdate', reset);
    };
  }, [editor]);

  useEffect(() => {
    if (linking) input.current?.focus();
  }, [linking]);

  const applyLink = () => {
    const href = normalizeUrl(url);
    const chain = editor.chain().focus().extendMarkRange('link');
    if (href) chain.setLink({ href }).run();
    else chain.unsetLink().run();
    setLinking(false);
  };

  return (
    <BubbleMenu
      editor={editor}
      pluginKey="bubbleBar"
      updateDelay={120}
      tippyOptions={{
        placement: 'top-start',
        maxWidth: 'none',
        onHidden: () => setLinking(false),
      }}
      shouldShow={({ editor: current, state, from, to }) => {
        if (!current.isEditable || from === to) return false;
        if (state.selection instanceof NodeSelection) return false;
        if (current.isActive('codeBlock')) return false;
        return state.doc.textBetween(from, to, ' ').trim().length > 0;
      }}
    >
      <div className={styles.bubble}>
        {!linking && (
          <>
            <Tool
              label="Bold (Ctrl+B)"
              active={editor.isActive('bold')}
              onClick={() => editor.chain().focus().toggleBold().run()}
            >
              <TextB />
            </Tool>
            <Tool
              label="Italic (Ctrl+I)"
              active={editor.isActive('italic')}
              onClick={() => editor.chain().focus().toggleItalic().run()}
            >
              <TextItalic />
            </Tool>
            <Tool
              label="Strikethrough"
              active={editor.isActive('strike')}
              onClick={() => editor.chain().focus().toggleStrike().run()}
            >
              <TextStrikethrough />
            </Tool>
            <Tool
              label="Code"
              active={editor.isActive('code')}
              onClick={() => editor.chain().focus().toggleCode().run()}
            >
              <Code />
            </Tool>
            <span className={styles.divider} aria-hidden />
            <Tool
              label={editor.isActive('link') ? 'Edit link' : 'Add link'}
              active={editor.isActive('link')}
              onClick={() => {
                setUrl(String(editor.getAttributes('link').href ?? ''));
                setLinking(true);
              }}
            >
              <LinkSimple />
            </Tool>
          </>
        )}
        {linking && (
          <form
            className={styles.linkForm}
            onSubmit={event => {
              event.preventDefault();
              applyLink();
            }}
          >
            <input
              ref={input}
              value={url}
              onChange={event => setUrl(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Escape') {
                  event.preventDefault();
                  setLinking(false);
                  editor.commands.focus();
                }
              }}
              placeholder="Paste a link"
              aria-label="Link address"
              className={styles.linkInput}
            />
            <Tool label="Apply link" onClick={applyLink}>
              <Check />
            </Tool>
            {editor.isActive('link') && (
              <Tool
                label="Remove link"
                onClick={() => {
                  editor.chain().focus().extendMarkRange('link').unsetLink().run();
                  setLinking(false);
                }}
              >
                <LinkBreak />
              </Tool>
            )}
          </form>
        )}
      </div>
    </BubbleMenu>
  );
}

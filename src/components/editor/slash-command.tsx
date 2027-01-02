'use client';

import {
  Code,
  ListBullets,
  ListChecks,
  ListNumbers,
  Minus,
  Quotes,
  TextAa,
  TextHThree,
  TextHTwo,
} from '@phosphor-icons/react';
import { type Editor, Extension, type Range } from '@tiptap/core';
import { PluginKey } from '@tiptap/pm/state';
import { ReactRenderer } from '@tiptap/react';
import Suggestion, {
  type SuggestionKeyDownProps,
  type SuggestionProps,
} from '@tiptap/suggestion';
import { forwardRef, type ReactNode, useImperativeHandle, useRef } from 'react';
import { BLOCKS, type BlockDef, type BlockKey, filterBlocks } from './blocks';
import { type MenuItem, SuggestMenu, type SuggestMenuHandle } from './suggest-menu';

const ICONS: Record<BlockKey, ReactNode> = {
  text: <TextAa />,
  heading: <TextHTwo />,
  subheading: <TextHThree />,
  bullets: <ListBullets />,
  numbers: <ListNumbers />,
  todo: <ListChecks />,
  quote: <Quotes />,
  code: <Code />,
  divider: <Minus />,
};

/** Turns the line the "/" was typed on into the chosen block. */
export function runBlock(key: BlockKey, editor: Editor, range: Range) {
  const chain = editor.chain().focus().deleteRange(range);
  switch (key) {
    case 'text':
      return chain.setParagraph().run();
    case 'heading':
      return chain.setHeading({ level: 2 }).run();
    case 'subheading':
      return chain.setHeading({ level: 3 }).run();
    case 'bullets':
      return chain.toggleBulletList().run();
    case 'numbers':
      return chain.toggleOrderedList().run();
    case 'todo':
      return chain.toggleTaskList().run();
    case 'quote':
      return chain.toggleBlockquote().run();
    case 'code':
      return chain.toggleCodeBlock().run();
    case 'divider':
      return chain.setHorizontalRule().run();
  }
}

interface Handle {
  onKeyDown: (event: KeyboardEvent) => boolean;
}

interface ListProps {
  items: BlockDef[];
  command: (block: BlockDef) => void;
  clientRect?: (() => DOMRect | null) | null;
  close: () => void;
}

const SlashList = forwardRef<Handle, ListProps>(function SlashList(
  { items, command, clientRect, close },
  ref
) {
  const menu = useRef<SuggestMenuHandle>(null);
  useImperativeHandle(ref, () => ({
    onKeyDown: event => menu.current?.onKeyDown(event) ?? false,
  }));
  const entries: MenuItem[] = items.map(block => ({
    key: block.key,
    title: block.title,
    hint: block.hint,
    group: block.group,
    icon: ICONS[block.key],
  }));
  return (
    <SuggestMenu
      ref={menu}
      label="Add a block"
      empty="No matching block"
      items={entries}
      clientRect={clientRect}
      width={300}
      onPick={entry => {
        const block = items.find(item => item.key === entry.key);
        if (block) command(block);
      }}
      onClose={close}
    />
  );
});

/** Typing "/" opens the block list; keep typing to narrow it. Not inside code. */
export const SlashCommand = Extension.create({
  name: 'slashCommand',
  addProseMirrorPlugins() {
    return [
      Suggestion<BlockDef>({
        editor: this.editor,
        pluginKey: new PluginKey('slashCommand'),
        char: '/',
        allowSpaces: false,
        allow: ({ state, range }) => !state.doc.resolve(range.from).parent.type.spec.code,
        items: ({ query }) => filterBlocks(BLOCKS, query),
        command: ({ editor, range, props }) => runBlock(props.key, editor, range),
        render: () => {
          let renderer: ReactRenderer<Handle, ListProps> | null = null;
          let closed = false;
          const close = () => {
            closed = true;
            renderer?.destroy();
            renderer = null;
          };
          const toProps = (props: SuggestionProps<BlockDef>): ListProps => ({
            items: props.items,
            command: props.command,
            clientRect: props.clientRect,
            close,
          });
          return {
            onStart: props => {
              closed = false;
              renderer = new ReactRenderer(SlashList, {
                props: toProps(props),
                editor: props.editor,
              });
            },
            onUpdate: props => {
              if (!closed) renderer?.updateProps(toProps(props));
            },
            onKeyDown: ({ event }: SuggestionKeyDownProps) => {
              if (!renderer) return false;
              if (event.key === 'Escape') {
                close();
                return true;
              }
              return renderer.ref?.onKeyDown(event) ?? false;
            },
            onExit: () => {
              renderer?.destroy();
              renderer = null;
              closed = false;
            },
          };
        },
      }),
    ];
  },
});

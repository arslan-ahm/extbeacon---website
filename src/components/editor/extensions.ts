/* biome-ignore-all lint/suspicious/noExplicitAny: prosemirror-markdown's serializer state is untyped */
import type { Extensions } from '@tiptap/core';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import TaskItem from '@tiptap/extension-task-item';
import TaskList from '@tiptap/extension-task-list';
import Text from '@tiptap/extension-text';
import type { Node as PMNode } from '@tiptap/pm/model';
import StarterKit from '@tiptap/starter-kit';
import { Markdown } from 'tiptap-markdown';

/**
 * The editor's schema. Everything it can show is something Markdown can hold, so what
 * people write is saved as Markdown and the public page renders that same Markdown.
 * No HTML is ever written or accepted.
 */

/** Text as it is: "<" stays "<" (no &lt;), Markdown characters are escaped as usual. */
const MdText = Text.extend({
  addStorage() {
    return {
      markdown: {
        serialize(state: any, node: PMNode) {
          state.text(node.text ?? '');
        },
        parse: {},
      },
    };
  },
});

/**
 * A to-do item saved as "- [x] text". tiptap-markdown leaves a space in front of the text
 * when it loads one, which would be written back as a double space, so it is removed here.
 */
const MdTaskItem = TaskItem.extend({
  addStorage() {
    return {
      markdown: {
        serialize(state: any, node: PMNode) {
          state.write(`${node.attrs.checked ? '[x]' : '[ ]'} `);
          state.renderContent(node);
        },
        parse: {
          updateDOM(element: HTMLElement) {
            for (const item of element.querySelectorAll('.task-list-item')) {
              const input = item.querySelector('input');
              item.setAttribute('data-type', 'taskItem');
              if (input) {
                item.setAttribute('data-checked', String(input.checked));
                input.remove();
              }
              const first = item.firstChild;
              if (first?.nodeType === 3 && first.textContent)
                first.textContent = first.textContent.replace(/^\s+/, '');
            }
          },
        },
      },
    };
  },
});

/** Task lists are tight like the other lists: no blank line between the items. */
const MdTaskList = TaskList.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      tight: {
        default: true,
        parseHTML: (element: HTMLElement) =>
          element.getAttribute('data-tight') === 'true' || !element.querySelector('p'),
        renderHTML: (attributes: { tight?: boolean }) =>
          attributes.tight ? { 'data-tight': 'true' } : {},
      },
    };
  },
});

export interface EditorOptions {
  placeholder?: string;
  extra?: Extensions;
}

export function editorExtensions({
  placeholder = 'Type / for blocks',
  extra = [],
}: EditorOptions = {}): Extensions {
  return [
    StarterKit.configure({
      heading: { levels: [2, 3] },
      codeBlock: { HTMLAttributes: { class: 'code' } },
      text: false,
    }),
    MdText,
    Link.configure({
      openOnClick: false,
      autolink: true,
      linkOnPaste: true,
      HTMLAttributes: { rel: 'noopener noreferrer', target: null },
    }),
    Placeholder.configure({
      placeholder: ({ node }) =>
        node.type.name === 'heading'
          ? `Heading ${(node.attrs.level as number) - 1}`
          : placeholder,
    }),
    MdTaskList,
    MdTaskItem.configure({ nested: true }),
    Markdown.configure({
      html: false,
      tightLists: true,
      bulletListMarker: '-',
      linkify: false,
      breaks: false,
      transformPastedText: true,
      transformCopiedText: true,
    }),
    ...extra,
  ];
}

/** The Markdown the editor holds now. */
export const getMarkdown = (editor: { storage: Record<string, any> }): string =>
  editor.storage.markdown.getMarkdown();

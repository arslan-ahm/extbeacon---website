import type { ComponentType } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { postMarkdown } from './post-markdown';

/**
 * react-markdown passes the syntax tree node to every component. The post components are
 * plain element wrappers, so drop it rather than let it reach the DOM.
 */
// biome-ignore lint/suspicious/noExplicitAny: the post components accept ordinary element props
const withoutNode = (Component: ComponentType<any>) =>
  function Element({ node: _node, ...props }: { node?: unknown }) {
    return <Component {...props} />;
  };

const components = Object.fromEntries(
  Object.entries(postMarkdown).map(([tag, Component]) => [tag, withoutNode(Component)])
);

/**
 * An article written in the admin editor: Markdown shown with the same styles as the
 * articles written as files. Raw HTML in the text is not rendered, and link addresses
 * that run scripts are removed by react-markdown.
 */
export function ArticleMarkdown({ body }: { body: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {body}
    </ReactMarkdown>
  );
}

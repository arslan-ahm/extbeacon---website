import {
  Children,
  type ComponentPropsWithRef,
  isValidElement,
  type ReactNode,
} from 'react';
import { Code } from '~/components/code';
import { Heading, type HeadingLevel } from '~/components/heading';
import { Icon } from '~/components/icon';
import { Link } from '~/components/link';
import { List, ListItem } from '~/components/list';
import { Text } from '~/components/text';
import styles from './post-markdown.module.css';

function PostHeadingLink({ id }: { id?: string }) {
  return (
    <a className={styles.headingLink} href={`#${id}`} aria-label="Link to heading">
      <Icon icon="link" />
    </a>
  );
}

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4';

interface PostHeadingProps extends ComponentPropsWithRef<HeadingTag> {
  as: HeadingTag;
  level: HeadingLevel;
}

function PostHeading({ as, level, children, id, ...rest }: PostHeadingProps) {
  return (
    <Heading className={styles.heading} id={id} level={level} as={as} {...rest}>
      <PostHeadingLink id={id} />
      {children}
    </Heading>
  );
}

type HeadingElementProps = ComponentPropsWithRef<HeadingTag>;

// MDX heading levels sit one step below the page title (h1 renders at level 2, etc.)
const PostH1 = (props: HeadingElementProps) => (
  <PostHeading as="h1" level={2} {...props} />
);
const PostH2 = (props: HeadingElementProps) => (
  <PostHeading as="h2" level={3} {...props} />
);
const PostH3 = (props: HeadingElementProps) => (
  <PostHeading as="h3" level={4} {...props} />
);
const PostH4 = (props: HeadingElementProps) => (
  <PostHeading as="h4" level={5} {...props} />
);

function PostImage({ src, alt, width, height, ...rest }: ComponentPropsWithRef<'img'>) {
  return (
    <img
      className={styles.image}
      src={src}
      loading="lazy"
      alt={alt}
      width={width}
      height={height}
      {...rest}
    />
  );
}

function PostParagraph({ children, ...rest }: ComponentPropsWithRef<'p'>) {
  const hasSingleChild = Children.count(children) === 1;
  const firstChild = Children.toArray(children)[0];

  // Prevent `img` being wrapped in `p`
  if (hasSingleChild && isValidElement(firstChild) && firstChild.type === PostImage) {
    return children as ReactNode;
  }

  return (
    <Text className={styles.paragraph} size="l" as="p" {...rest}>
      {children}
    </Text>
  );
}

function Embed({ src }: { src: string }) {
  return (
    <div className={styles.embed}>
      <iframe src={src} loading="lazy" title="Embed" />
    </div>
  );
}

export const postMarkdown = {
  h1: PostH1,
  h2: PostH2,
  h3: PostH3,
  h4: PostH4,
  p: PostParagraph,
  a: (props: ComponentPropsWithRef<'a'>) => <Link {...props} />,
  ul: (props: ComponentPropsWithRef<'ul'>) => <List className={styles.list} {...props} />,
  ol: (props: ComponentPropsWithRef<'ol'>) => (
    <List className={styles.list} ordered {...props} />
  ),
  li: ({ children, ...props }: ComponentPropsWithRef<'li'>) => (
    <ListItem {...props}>{children}</ListItem>
  ),
  pre: (props: ComponentPropsWithRef<'pre'>) => (
    <div className={styles.pre}>
      <Code {...props} />
    </div>
  ),
  code: ({ children, ...rest }: ComponentPropsWithRef<'code'>) => (
    <code className={styles.code} {...rest}>
      {children}
    </code>
  ),
  blockquote: (props: ComponentPropsWithRef<'blockquote'>) => (
    <blockquote className={styles.blockquote} {...props} />
  ),
  hr: (props: ComponentPropsWithRef<'hr'>) => <hr className={styles.hr} {...props} />,
  img: PostImage,
  strong: (props: ComponentPropsWithRef<'strong'>) => (
    <strong className={styles.strong} {...props} />
  ),
  Embed,
};

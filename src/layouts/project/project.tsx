import { type ComponentPropsWithRef, type ReactNode, useRef } from 'react';
import { Button } from '~/components/button';
import { Heading, type HeadingLevel } from '~/components/heading';
import { Image, type ImageProps } from '~/components/image';
import { Section } from '~/components/section';
import { Text } from '~/components/text';
import { tokens } from '~/components/theme-provider/theme';
import { Transition } from '~/components/transition';
import { useParallax } from '~/hooks';
import { classes, cssProps, msToNum, numToMs } from '~/utils/style';
import styles from './project.module.css';

const initDelay = 300;

export interface ProjectHeaderProps {
  title: string;
  description: string;
  linkLabel?: string;
  url?: string;
  roles?: string[];
  className?: string;
}

/** Case-study layout building blocks, kept for future ExtBeacon work pages. */
export function ProjectHeader({
  title,
  description,
  linkLabel = 'Visit website',
  url,
  roles,
  className,
}: ProjectHeaderProps) {
  return (
    <Section className={classes(styles.header, className)} as="section">
      <div
        className={styles.headerContent}
        style={cssProps({ initDelay: numToMs(initDelay) })}
      >
        <div className={styles.details}>
          <Heading className={styles.title} level={2} as="h1">
            {title}
          </Heading>
          <Text className={styles.description} size="xl" as="p">
            {description}
          </Text>
          {!!url && (
            <Button
              secondary
              iconHoverShift
              className={styles.linkButton}
              icon="chevron-right"
              href={url}
            >
              {linkLabel}
            </Button>
          )}
        </div>
        {!!roles?.length && (
          <ul className={styles.meta}>
            {roles.map((role, index) => (
              <li
                className={styles.metaItem}
                style={cssProps({ delay: numToMs(initDelay + 300 + index * 140) })}
                key={role}
              >
                <Text secondary>{role}</Text>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}

export function ProjectContainer({
  className,
  ...rest
}: ComponentPropsWithRef<'article'>) {
  return <article className={classes(styles.project, className)} {...rest} />;
}

export interface ProjectSectionProps extends ComponentPropsWithRef<'section'> {
  light?: boolean;
  padding?: 'both' | 'top' | 'bottom' | 'none';
  fullHeight?: boolean;
  backgroundOverlayOpacity?: number;
  backgroundElement?: ReactNode;
}

export function ProjectSection({
  className,
  light,
  padding = 'both',
  fullHeight,
  backgroundOverlayOpacity = 0.9,
  backgroundElement,
  children,
  ...rest
}: ProjectSectionProps) {
  return (
    <section
      className={classes(styles.section, className)}
      data-light={light}
      data-full-height={fullHeight}
      {...rest}
    >
      {!!backgroundElement && (
        <div
          className={styles.sectionBackground}
          style={cssProps({ opacity: backgroundOverlayOpacity })}
        >
          {backgroundElement}
        </div>
      )}
      <Section className={styles.sectionInner} data-padding={padding}>
        {children}
      </Section>
    </section>
  );
}

export function ProjectBackground({
  opacity = 0.7,
  className,
  ...rest
}: ImageProps & { opacity?: number }) {
  const imageRef = useRef<HTMLDivElement>(null);

  useParallax(0.6, value => {
    imageRef.current?.style.setProperty('--offset', `${value}px`);
  });

  return (
    <Transition in timeout={msToNum(tokens.base.durationM)}>
      {({ visible, nodeRef }) => (
        <div
          className={classes(styles.backgroundImage, className)}
          data-visible={visible}
          ref={nodeRef}
        >
          <div className={styles.backgroundImageElement} ref={imageRef}>
            <Image cover alt="" role="presentation" {...rest} />
          </div>
          <div className={styles.backgroundScrim} style={cssProps({ opacity })} />
        </div>
      )}
    </Transition>
  );
}

export function ProjectImage({ className, alt, ...rest }: ImageProps) {
  return (
    <div className={classes(styles.image, className)}>
      <Image reveal alt={alt} delay={300} {...rest} />
    </div>
  );
}

export interface ProjectSectionContentProps extends ComponentPropsWithRef<'div'> {
  width?: 's' | 'm' | 'l' | 'xl' | 'full';
}

export function ProjectSectionContent({
  className,
  width = 'l',
  ...rest
}: ProjectSectionContentProps) {
  return (
    <div
      className={classes(styles.sectionContent, className)}
      data-width={width}
      {...rest}
    />
  );
}

export function ProjectSectionHeading({
  className,
  level = 3,
  as = 'h2',
  ...rest
}: ComponentPropsWithRef<'h2'> & {
  level?: HeadingLevel;
  as?: 'h1' | 'h2' | 'h3' | 'h4';
}) {
  return (
    <Heading
      className={classes(styles.sectionHeading, className)}
      as={as}
      level={level}
      align="auto"
      {...rest}
    />
  );
}

export function ProjectSectionText({ className, ...rest }: ComponentPropsWithRef<'p'>) {
  return (
    <Text className={classes(styles.sectionText, className)} size="l" as="p" {...rest} />
  );
}

export interface ProjectTextRowProps extends ComponentPropsWithRef<'div'> {
  center?: boolean;
  stretch?: boolean;
  justify?: 'center' | 'start' | 'end';
  width?: 's' | 'm' | 'l' | 'xl' | 'full';
  noMargin?: boolean;
  centerMobile?: boolean;
}

export function ProjectTextRow({
  center,
  stretch,
  justify = 'center',
  width = 'm',
  noMargin,
  className,
  centerMobile,
  ...rest
}: ProjectTextRowProps) {
  return (
    <div
      className={classes(styles.textRow, className)}
      data-center={center}
      data-stretch={stretch}
      data-center-mobile={centerMobile}
      data-no-margin={noMargin}
      data-width={width}
      data-justify={justify}
      {...rest}
    />
  );
}

export function ProjectSectionColumns({
  className,
  centered,
  ...rest
}: ProjectSectionContentProps & { centered?: boolean }) {
  return (
    <ProjectSectionContent
      className={classes(styles.sectionColumns, className)}
      data-centered={centered}
      {...rest}
    />
  );
}

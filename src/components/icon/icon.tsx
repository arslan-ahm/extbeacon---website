import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import {
  ArrowClockwiseIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  CaretRightIcon,
  CheckIcon,
  CopyIcon,
  GithubLogoIcon,
  LinkedinLogoIcon,
  LinkIcon,
  ListIcon,
  MoonIcon,
  PaperPlaneTiltIcon,
  PauseIcon,
  PlayIcon,
  SunIcon,
  WarningCircleIcon,
  XIcon,
} from '@phosphor-icons/react/dist/ssr';
import type { ComponentPropsWithRef } from 'react';
import { classes } from '~/utils/style';
import styles from './icon.module.css';

/** Every icon on the site comes from Phosphor, in the "regular" weight. */
const icons = {
  send: PaperPlaneTiltIcon,
  'arrow-right': ArrowRightIcon,
  'arrow-left': ArrowLeftIcon,
  'arrow-up-right': ArrowUpRightIcon,
  'arrow-clockwise': ArrowClockwiseIcon,
  'chevron-right': CaretRightIcon,
  github: GithubLogoIcon,
  linkedin: LinkedinLogoIcon,
  menu: ListIcon,
  copy: CopyIcon,
  error: WarningCircleIcon,
  check: CheckIcon,
  link: LinkIcon,
  close: XIcon,
  pause: PauseIcon,
  play: PlayIcon,
  sun: SunIcon,
  moon: MoonIcon,
} satisfies Record<string, PhosphorIcon>;

export type IconName = keyof typeof icons;

export interface IconProps extends ComponentPropsWithRef<'svg'> {
  icon: IconName;
  size?: number;
}

export function Icon({ icon, className, size = 24, ...rest }: IconProps) {
  const Component = icons[icon];
  return (
    <Component
      aria-hidden
      weight="regular"
      size={size}
      className={classes(styles.icon, className)}
      {...rest}
    />
  );
}

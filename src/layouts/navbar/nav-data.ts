import type { IconName } from '~/components/icon';
import { config } from '~/config';

export interface NavLink {
  label: string;
  href: string;
}

export interface NavOptions {
  hasWork: boolean;
  hasArticles: boolean;
}

/**
 * Primary navigation. Work and Articles appear only once there is real content
 * behind them, so the nav never links to an empty page.
 */
export function getNavLinks({ hasWork, hasArticles }: NavOptions): NavLink[] {
  return [
    ...(hasWork ? [{ label: 'Work', href: '/work' }] : []),
    { label: 'Services', href: '/services' },
    { label: 'Research', href: '/research' },
    { label: 'About', href: '/about' },
    ...(hasArticles ? [{ label: 'Blog', href: '/articles' }] : []),
  ];
}

/** The one contact call to action, used with the same label everywhere. */
export const ctaLink: NavLink = { label: 'Start a project', href: '/contact' };

export interface SocialLink {
  label: string;
  url: string;
  icon: IconName;
}

export const socialLinks: SocialLink[] = [
  { label: 'LinkedIn', url: config.social.linkedin, icon: 'linkedin' },
  { label: 'GitHub', url: config.social.github, icon: 'github' },
];

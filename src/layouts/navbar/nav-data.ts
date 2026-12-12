import type { IconName } from '~/components/icon';
import { config } from '~/config';

export interface NavLink {
  label: string;
  pathname: string;
}

export const navLinks: NavLink[] = [
  { label: 'Services', pathname: '/#services-1' },
  { label: 'About', pathname: '/#about' },
  { label: 'Contact', pathname: '/contact' },
];

/** Shown only once at least one article is published. */
export const articlesNavLink: NavLink = { label: 'Articles', pathname: '/articles' };

export interface SocialLink {
  label: string;
  url: string;
  icon: IconName;
}

export const socialLinks: SocialLink[] = [
  { label: 'LinkedIn', url: config.social.linkedin, icon: 'linkedin' },
  { label: 'GitHub', url: config.social.github, icon: 'github' },
];

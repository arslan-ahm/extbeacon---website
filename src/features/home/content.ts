import type { StageName } from '~/three/voxels/targets';

/**
 * COPY: every word on the home page lives here, so the owner can edit it in one place.
 * Nothing here claims a client, number or result; add those only when they are real.
 */

export const homeMeta = {
  title: 'Software development and our own products',
  description:
    'ExtBeacon is a software company. Hire us to design and build your website, app or platform, or explore the software products we build and publish ourselves.',
};

export const cta = { label: 'Start a project', href: '/contact' };

export const hero = {
  title: 'Made to stand out.',
  subtitle:
    'A software company. Hire us to build your product, or use the software we build and sell ourselves.',
  secondary: { label: 'What we build', href: '#services' },
};

export const story = {
  line: 'Built for clients and for ourselves.',
  body: 'Companies hire us to design and build their software. We also build, publish and sell products of our own. Both get the same team and the same care.',
};

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  stage: StageName;
  /** Brand-screen label shown on the device while this service is on screen */
  points: string[];
}

export const workSection = {
  title: 'Our work',
};

export const servicesSection = {
  title: 'What we build',
  items: [
    {
      id: 'web',
      title: 'Websites and web apps',
      description:
        'Fast, accessible sites and web platforms on a modern stack, built to grow with your business.',
      stage: 'laptop',
      points: ['Marketing sites', 'Web platforms', 'E-commerce'],
    },
    {
      id: 'mobile',
      title: 'Mobile apps',
      description:
        'iOS and Android apps that feel native, from first prototype to store release.',
      stage: 'phone',
      points: ['iOS', 'Android', 'Cross-platform'],
    },
    {
      id: 'software',
      title: 'Software and platforms',
      description:
        'Dashboards, internal tools and cloud platforms that replace spreadsheets and manual work.',
      stage: 'tablet',
      points: ['Dashboards', 'Internal tools', 'Cloud'],
    },
    {
      id: 'interactive',
      title: '3D and interactive',
      description:
        'Real-time 3D and motion for launches and products, like the pixels on this page.',
      stage: 'orb',
      points: ['WebGL', 'Motion', 'Launch sites'],
    },
  ] satisfies ServiceItem[],
};

export const processSection = {
  title: 'How we work',
  steps: [
    {
      title: 'Discover',
      description:
        'We learn your business, your users and what success looks like, then agree on scope and cost.',
    },
    {
      title: 'Design',
      description:
        'Flows, interfaces and prototypes you can click through before code is written.',
    },
    {
      title: 'Build',
      description:
        'Regular releases you can try, on a stack chosen for speed, security and scale.',
    },
    {
      title: 'Launch',
      description: 'We ship, measure what matters and keep improving after go-live.',
    },
  ],
};

export const closing = {
  title: 'Have a project in mind?',
  subtitle:
    'Tell us what you want built, or ask about one of our products, and we will get back to you.',
  disciplines: [
    'Websites',
    'Web apps',
    'iOS apps',
    'Android apps',
    'Platforms',
    'Real-time 3D',
    'Product design',
  ],
};

import serviceThreeD from '~/assets/textures/service-3d.jpg';
import serviceThreeDLarge from '~/assets/textures/service-3d-large.jpg';
import serviceThreeDPlaceholder from '~/assets/textures/service-3d-placeholder.jpg';
import serviceMobileOne from '~/assets/textures/service-mobile-1.jpg';
import serviceMobileOneLarge from '~/assets/textures/service-mobile-1-large.jpg';
import serviceMobileOnePlaceholder from '~/assets/textures/service-mobile-1-placeholder.jpg';
import serviceMobileTwo from '~/assets/textures/service-mobile-2.jpg';
import serviceMobileTwoLarge from '~/assets/textures/service-mobile-2-large.jpg';
import serviceMobileTwoPlaceholder from '~/assets/textures/service-mobile-2-placeholder.jpg';
import serviceWeb from '~/assets/textures/service-web.jpg';
import serviceWebLarge from '~/assets/textures/service-web-large.jpg';
import serviceWebPlaceholder from '~/assets/textures/service-web-placeholder.jpg';

/**
 * COPY: all home page wording lives here. Replace with ExtBeacon's real copy.
 * Screen textures are generated placeholders until real case studies exist.
 */

export interface ServiceTexture {
  srcSet: string;
  placeholder: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  buttonText: string;
  buttonLink: string;
  alternate?: boolean;
  model: {
    type: 'laptop' | 'phone';
    alt: string;
    textures: ServiceTexture[];
  };
}

export const homeMeta = {
  title: 'Digital product studio',
  description:
    'ExtBeacon designs and builds fast, scalable web apps, mobile apps and interactive 3D experiences for growing businesses.',
};

export const services: Service[] = [
  {
    id: 'services-1',
    title: 'Web apps that scale with you',
    description:
      'Fast, secure web platforms and dashboards, built on a modern stack and ready to grow with your business.',
    buttonText: 'Start a project',
    buttonLink: '/contact',
    model: {
      type: 'laptop',
      alt: 'A web dashboard designed by ExtBeacon',
      textures: [
        {
          srcSet: `${serviceWeb.src} 1280w, ${serviceWebLarge.src} 2560w`,
          placeholder: serviceWebPlaceholder.src,
        },
      ],
    },
  },
  {
    id: 'services-2',
    alternate: true,
    title: 'Mobile apps people enjoy',
    description:
      'Native-feeling iOS and Android apps, from first prototype to App Store launch.',
    buttonText: 'Start a project',
    buttonLink: '/contact',
    model: {
      type: 'phone',
      alt: 'Two mobile app screens designed by ExtBeacon',
      textures: [
        {
          srcSet: `${serviceMobileOne.src} 375w, ${serviceMobileOneLarge.src} 750w`,
          placeholder: serviceMobileOnePlaceholder.src,
        },
        {
          srcSet: `${serviceMobileTwo.src} 375w, ${serviceMobileTwoLarge.src} 750w`,
          placeholder: serviceMobileTwoPlaceholder.src,
        },
      ],
    },
  },
  {
    id: 'services-3',
    title: 'Interactive 3D experiences',
    description:
      'Real-time 3D on the web, from product showcases to immersive brand sites, built to run smoothly on every device.',
    buttonText: 'Start a project',
    buttonLink: '/contact',
    model: {
      type: 'laptop',
      alt: 'A real-time 3D scene editor designed by ExtBeacon',
      textures: [
        {
          srcSet: `${serviceThreeD.src} 1280w, ${serviceThreeDLarge.src} 2560w`,
          placeholder: serviceThreeDPlaceholder.src,
        },
      ],
    },
  },
];

export const about = {
  heading: 'About ExtBeacon',
  tag: 'About us',
  paragraphs: [
    'ExtBeacon is a digital product studio. We help startups and growing businesses turn ideas into fast, reliable software, from the first sketch to launch and beyond.',
    'We care about the details that make products feel great: thoughtful design, smooth motion, solid engineering and accessibility from day one.',
  ],
  cta: 'Start a conversation',
  imageAlt: 'The ExtBeacon mark, a beacon sending out signal rings',
};

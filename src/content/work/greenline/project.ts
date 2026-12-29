// SAMPLE CONTENT: placeholder project. See src/content/SAMPLE-CONTENT.md to remove it.
import type { ProjectInput } from '~/lib/work';
import laptop from './screens/laptop.webp';
import phone from './screens/phone.webp';
import tablet from './screens/tablet.webp';
export default {
  slug: 'greenline',
  title: 'Greenline',
  client: 'Greenline Freight',
  year: 2025,
  summary:
    'Shipment tracking and a driver board for a regional freight company, built to cut empty miles.',
  services: ['Web design', 'Development', 'Mobile app'],
  platforms: ['Web', 'iOS', 'Android'],
  sample: true,
  featured: false,
  order: 4,
  // SAMPLE CONTENT: an example of the small simulator shown on the devices.
  links: {
    web: 'https://greenline.example.com/app',
    ios: 'https://apps.example.com/greenline',
    android: 'https://play.example.com/greenline',
  },
  demo: {
    app: 'Greenline',
    accent: '#2F9E44',
    dark: false,
    unit: 'shipments',
    headline: 'Active loads',
    items: [
      {
        title: 'Load 4812',
        subtitle: 'Leeds to Bristol',
        time: '08:40',
        status: 'In transit',
      },
      { title: 'Load 4815', subtitle: 'Hull to Derby', time: '11:10', status: 'Loading' },
      {
        title: 'Load 4820',
        subtitle: 'Corby to Exeter',
        time: '13:30',
        status: 'Scheduled',
      },
      {
        title: 'Load 4823',
        subtitle: 'York to Cardiff',
        time: '16:05',
        status: 'Scheduled',
      },
    ],
    action: 'Confirm delivery',
    doneLabel: 'Delivered',
    tabs: ['Loads', 'Drivers', 'Depots', 'Reports'],
    story: {
      desktop: {
        title: 'Every load on one board',
        text: 'Dispatchers see where each load is, who is driving it and what is waiting, and move a driver to a closer job in a click.',
      },
      mobile: {
        title: "The driver's day",
        text: 'Drivers see their next load, the route and the drop-off details, and confirm delivery from the cab.',
      },
    },
  },
  devices: {
    laptop: {
      image: laptop,
      alt: 'The Greenline shipments page with a live map and in-transit list',
    },
    tablet: {
      image: tablet,
      alt: "The Greenline driver board showing each driver's route and stops",
    },
    phone: {
      image: phone,
      alt: 'The Greenline phone app tracking one shipment on a map',
    },
  },
} satisfies ProjectInput;

// SAMPLE CONTENT: placeholder project. See src/content/SAMPLE-CONTENT.md to remove it.
import type { ProjectInput } from '~/lib/work';
import laptop from './screens/laptop.webp';
import phone from './screens/phone.webp';
import tablet from './screens/tablet.webp';
export default {
  slug: 'fieldnote',
  title: 'Fieldnote',
  client: 'Northgate Utilities',
  year: 2026,
  summary:
    'Scheduling and routing for field engineers, with a phone app that closes jobs on site.',
  services: ['Product design', 'Web app', 'Mobile app'],
  platforms: ['Web', 'iOS'],
  sample: true,
  featured: true,
  order: 1,
  // SAMPLE CONTENT: an example of the small simulator shown on the devices.
  links: {
    web: 'https://fieldnote.example.com/app',
    ios: 'https://apps.example.com/fieldnote',
  },
  demo: {
    app: 'Fieldnote',
    accent: '#E8590C',
    dark: false,
    unit: 'jobs',
    headline: "Today's jobs",
    items: [
      {
        title: 'Boiler service',
        subtitle: '14 Marsh Lane',
        time: '09:00',
        status: 'Scheduled',
      },
      {
        title: 'Meter replacement',
        subtitle: '3 Quarry Row',
        time: '10:30',
        status: 'On the way',
      },
      {
        title: 'Leak inspection',
        subtitle: 'Unit 7, Dyer Park',
        time: '12:15',
        status: 'Scheduled',
      },
      {
        title: 'Pump check',
        subtitle: 'Mill Road depot',
        time: '14:00',
        status: 'Scheduled',
      },
    ],
    action: 'Mark complete',
    doneLabel: 'Done',
    tabs: ['Jobs', 'Route', 'Team', 'Reports'],
    story: {
      desktop: {
        title: 'Every job for the day, in order',
        text: "Engineers see today's jobs, the route between them and what each one needs. Closing a job updates the office as it happens.",
      },
      mobile: {
        title: 'Closing jobs on site',
        text: 'The phone app opens the next job, shows the address and the checklist, and marks it complete with one tap, even without a signal.',
      },
    },
  },
  devices: {
    laptop: {
      image: laptop,
      alt: "The Fieldnote dashboard showing today's jobs and weekly totals",
    },
    tablet: {
      image: tablet,
      alt: "The Fieldnote route view listing an engineer's stops",
    },
    phone: {
      image: phone,
      alt: 'The Fieldnote phone app showing the current job and what is next',
    },
  },
} satisfies ProjectInput;

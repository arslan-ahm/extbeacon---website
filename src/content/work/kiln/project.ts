// SAMPLE CONTENT: placeholder project. See src/content/SAMPLE-CONTENT.md to remove it.
import type { ProjectInput } from '~/lib/work';
import laptop from './screens/laptop.webp';
import tablet from './screens/tablet.webp';
export default {
  slug: 'kiln',
  title: 'Kiln',
  client: 'Kiln Analytics',
  year: 2025,
  summary:
    'A product analytics dashboard that turns raw events into funnels and clear weekly reports.',
  services: ['Data design', 'Web app'],
  platforms: ['Web', 'Cloud'],
  sample: true,
  featured: false,
  order: 3,
  // SAMPLE CONTENT: an example of the small simulator shown on the devices.
  links: {
    web: 'https://kiln.example.com/app',
  },
  demo: {
    app: 'Kiln',
    accent: '#7048E8',
    dark: true,
    unit: 'reports',
    headline: 'This week',
    items: [
      {
        title: 'Sign-up funnel',
        subtitle: 'Visits to activation',
        time: '32.4%',
        status: 'Draft',
      },
      { title: 'Retention', subtitle: 'Week 4 cohorts', time: '18.9%', status: 'Draft' },
      {
        title: 'Checkout drop-off',
        subtitle: 'Cart to payment',
        time: '41.2%',
        status: 'Needs review',
      },
      { title: 'Top events', subtitle: 'Last 7 days', time: '218k', status: 'Draft' },
    ],
    action: 'Publish report',
    doneLabel: 'Published',
    tabs: ['Overview', 'Funnels', 'Reports', 'Settings'],
    story: {
      desktop: {
        title: 'Raw events, made readable',
        text: 'Funnels and cohorts update as events arrive, so the weekly review starts from the numbers instead of a spreadsheet.',
      },
      mobile: {
        title: 'Reports on the go',
        text: 'Open a report, check the figures and publish it to the team from your phone before the meeting starts.',
      },
    },
  },
  devices: {
    laptop: {
      image: laptop,
      alt: 'The Kiln overview dashboard with key metrics and a sessions chart',
    },
    tablet: { image: tablet, alt: 'The Kiln funnel view showing drop-off at each step' },
  },
} satisfies ProjectInput;

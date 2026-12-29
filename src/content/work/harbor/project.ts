// SAMPLE CONTENT: placeholder project. See src/content/SAMPLE-CONTENT.md to remove it.
import type { ProjectInput } from '~/lib/work';
import phone from './screens/phone.webp';
import tablet from './screens/tablet.webp';
export default {
  slug: 'harbor',
  title: 'Harbor',
  client: 'Harbor Money',
  year: 2026,
  summary:
    'A mobile banking app for freelancers: balances, quick transfers and spending at a glance.',
  services: ['Product design', 'Mobile app'],
  platforms: ['iOS', 'Android'],
  sample: true,
  featured: true,
  order: 2,
  // SAMPLE CONTENT: an example of the small simulator shown on the devices.
  links: {
    ios: 'https://apps.example.com/harbor',
    android: 'https://play.example.com/harbor',
  },
  demo: {
    app: 'Harbor',
    accent: '#0B7285',
    dark: true,
    unit: 'payments',
    headline: 'Recent activity',
    items: [
      {
        title: 'Invoice 0142',
        subtitle: 'Linden Studio',
        time: '£1,240',
        status: 'Pending',
      },
      { title: 'Quarterly tax', subtitle: 'HMRC', time: '£860', status: 'Due Friday' },
      { title: 'Software', subtitle: 'Notion', time: '£18', status: 'Pending' },
      {
        title: 'Invoice 0139',
        subtitle: 'Oakfield Co.',
        time: '£2,100',
        status: 'Pending',
      },
    ],
    action: 'Approve payment',
    doneLabel: 'Paid',
    tabs: ['Home', 'Pay', 'Cards', 'Insights'],
    story: {
      desktop: {
        title: 'Your money, at a glance',
        text: 'Balances, what is coming in and what is due, in one calm view that a freelancer can read in a few seconds.',
      },
      mobile: {
        title: 'Pay in two taps',
        text: 'Open a payment, check the details and approve it. Harbor confirms right away and keeps the receipt with the invoice.',
      },
    },
  },
  devices: {
    phone: {
      image: phone,
      alt: 'The Harbor app home screen with balance, spending chart and recent payments',
    },
    tablet: {
      image: tablet,
      alt: 'The Harbor tablet view comparing everyday and savings accounts',
    },
  },
} satisfies ProjectInput;

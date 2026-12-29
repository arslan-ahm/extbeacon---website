import type { ProjectInput } from '~/lib/work';
import laptop from './screens/laptop.webp';
import phone from './screens/phone.webp';

/**
 * DropKiwi is ExtBeacon's own product, live at https://dropkiwi.vercel.app.
 * Everything below comes from the product's own site. The simulator is an
 * illustration of sending, not the real app.
 * When the Android app is on Google Play: add `android: '<play store url>'` to
 * `links` and 'Android' to `platforms`.
 */
export default {
  slug: 'dropkiwi',
  title: 'DropKiwi',
  client: 'ExtBeacon',
  year: 2026,
  summary:
    'Send files of any size, folders, links and text between your phone and computer. Peer to peer and end-to-end encrypted.',
  services: ['Product design', 'Web app'],
  platforms: ['Web'],
  url: 'https://dropkiwi.vercel.app',
  links: {
    web: 'https://dropkiwi.vercel.app',
  },
  featured: true,
  order: 0,
  demo: {
    app: 'DropKiwi',
    accent: '#6B4DF2',
    dark: false,
    unit: 'transfers',
    headline: 'Nearby devices',
    items: [
      { title: 'Holiday.mp4', subtitle: 'To iPhone', time: 'Video', status: 'Ready' },
      {
        title: 'Project folder',
        subtitle: 'To Studio Mac',
        time: 'Folder',
        status: 'Ready',
      },
      { title: 'Meeting notes', subtitle: 'To Office PC', time: 'Text', status: 'Ready' },
      { title: 'Photos', subtitle: 'To iPad', time: 'Images', status: 'Ready' },
    ],
    action: 'Send',
    doneLabel: 'Sent',
    tabs: ['Send', 'Nearby', 'Receive'],
    story: {
      desktop: {
        title: 'Send between all your devices',
        text: 'Pick a file, a folder, a link or some text and send it straight to your phone or computer. No account, no upload and no size limit.',
      },
      mobile: {
        title: 'Straight from device to device',
        text: 'Files go directly between your devices, end-to-end encrypted, and nothing is stored on a server.',
      },
    },
  },
  devices: {
    laptop: {
      image: laptop,
      alt: 'The DropKiwi home page: Send files between all your devices, with Start sending and Get the extension buttons',
    },
    phone: {
      image: phone,
      alt: 'The DropKiwi home page on a phone, with a map of nearby devices and a file being sent',
    },
  },
} satisfies ProjectInput;

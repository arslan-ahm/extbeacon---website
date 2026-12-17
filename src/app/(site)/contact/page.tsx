import { Contact } from '~/features/contact/contact';
import { pageMetadata } from '~/utils/meta';

export const metadata = pageMetadata({
  title: 'Contact',
  description:
    'Tell us about your project. We’ll get back to you to talk through how ExtBeacon can help.',
  path: '/contact',
});

export default function ContactPage() {
  return <Contact />;
}

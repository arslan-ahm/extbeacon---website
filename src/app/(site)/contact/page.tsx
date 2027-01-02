import { Contact } from '~/features/contact/contact';
import { pageMetadata } from '~/utils/meta';

export const metadata = pageMetadata({
  title: 'Contact',
  description:
    'Ask ExtBeacon about one of its software projects. We read every message and will get back to you.',
  path: '/contact',
});

export default function ContactPage() {
  return <Contact />;
}

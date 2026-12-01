import { getContent } from '@/lib/content';

import ContactView from './ContactView';

export default async function ContactPage() {
  const { site } = await getContent();
  return <ContactView site={site} />;
}

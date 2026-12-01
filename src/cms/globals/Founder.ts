import type { GlobalConfig } from 'payload';

import { signedIn } from '../access';
import { revalidateGlobal } from '../revalidate';
import { requiredUrl } from '../validate';

export const Founder: GlobalConfig = {
  slug: 'founder',
  label: 'Founder',
  admin: {
    group: 'Company',
    description: 'The founder feature on the People and About pages, and in search results.',
  },
  access: { read: () => true, update: signedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text', required: true },
      ],
    },
    { name: 'photo', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'short',
      type: 'textarea',
      required: true,
      label: 'Short introduction',
      maxLength: 300,
      admin: { description: 'One or two sentences, used on the About page.' },
    },
    {
      name: 'bio',
      type: 'array',
      label: 'Full biography',
      minRows: 1,
      labels: { singular: 'Paragraph', plural: 'Paragraphs' },
      admin: { description: 'Shown on the People page, one block per paragraph.' },
      fields: [{ name: 'paragraph', type: 'textarea', required: true }],
    },
    {
      name: 'socials',
      type: 'array',
      label: 'Profiles',
      labels: { singular: 'Profile', plural: 'Profiles' },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'href', type: 'text', required: true, label: 'Link', validate: requiredUrl },
          ],
        },
      ],
    },
  ],
};

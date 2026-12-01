import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';
import { siteContentHooks } from '../revalidate';
import { optionalUrl } from '../validate';

export const Press: CollectionConfig = {
  slug: 'press',
  labels: { singular: 'Press item', plural: 'Press' },
  orderable: true,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publication', 'date'],
    group: 'Company',
    description: 'Coverage on the Awards & Press page. Drag to reorder.',
  },
  access: publicContent,
  hooks: siteContentHooks,
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Headline' },
    {
      type: 'row',
      fields: [
        { name: 'publication', type: 'text', required: true },
        {
          name: 'date',
          type: 'text',
          required: true,
          admin: { description: 'As it should read, for example "March 2024".' },
        },
        {
          name: 'type',
          type: 'text',
          required: true,
          admin: { description: 'For example Feature, Interview.' },
        },
      ],
    },
    {
      name: 'href',
      type: 'text',
      label: 'Link to article',
      validate: optionalUrl,
      admin: { description: 'Optional. Without a link the item shows as a plain card.' },
    },
  ],
};

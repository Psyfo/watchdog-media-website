import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';
import { siteContentHooks } from '../revalidate';

export const Awards: CollectionConfig = {
  slug: 'awards',
  orderable: true,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'event', 'year', 'result'],
    group: 'Company',
    description: 'Festival awards and nominations. Drag to reorder.',
  },
  access: publicContent,
  hooks: siteContentHooks,
  fields: [
    { name: 'title', type: 'text', required: true, label: 'Award' },
    {
      name: 'event',
      type: 'text',
      required: true,
      admin: { description: 'Festival or awards body.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'year', type: 'text', required: true, maxLength: 4 },
        { name: 'project', type: 'text', required: true, label: 'For' },
        {
          name: 'result',
          type: 'select',
          required: true,
          defaultValue: 'Winner',
          options: ['Winner', 'Nominee', 'Official selection', 'Finalist'],
        },
      ],
    },
  ],
};

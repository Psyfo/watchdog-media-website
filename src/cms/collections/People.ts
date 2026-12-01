import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';
import { siteContentHooks } from '../revalidate';

export const People: CollectionConfig = {
  slug: 'people',
  labels: { singular: 'Crew member', plural: 'Key crew' },
  orderable: true,
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'role'],
    group: 'Company',
    description:
      'The key crew grid on the People page. The founder is edited separately. Drag to reorder.',
  },
  access: publicContent,
  hooks: siteContentHooks,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'role', type: 'text', required: true },
      ],
    },
    {
      name: 'focus',
      type: 'text',
      admin: { description: 'Short specialism line, for example "Camera · Light".' },
    },
    { name: 'bio', type: 'textarea', required: true, maxLength: 400 },
    {
      name: 'photo',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'Optional. Without a photo the card shows their initials.' },
    },
  ],
};

import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';
import { siteContentHooks } from '../revalidate';
import { hexColour, slugFormat, slugify } from '../validate';

export const Productions: CollectionConfig = {
  slug: 'productions',
  orderable: true,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'year'],
    group: 'Work',
    description:
      'Selected work shown on the home page, the Work page and in the footer. Drag to reorder.',
  },
  access: publicContent,
  hooks: {
    ...siteContentHooks,
    beforeValidate: [
      ({ data }) => {
        if (data && !data.slug && data.title) data.slug = slugify(data.title);
        return data;
      },
    ],
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          type: 'text',
          required: true,
          admin: { description: 'For example Documentary, Short Film.' },
        },
        { name: 'year', type: 'text', required: true, maxLength: 9 },
      ],
    },
    { name: 'logline', type: 'textarea', required: true, maxLength: 320 },
    {
      type: 'row',
      fields: [
        {
          name: 'credit',
          type: 'text',
          required: true,
          admin: { description: 'For example "A film by Palesa Lebona".' },
        },
        {
          name: 'role',
          type: 'text',
          required: true,
          label: 'Our role',
          admin: {
            description: 'What Watchdog did, for example "Production support · Location services".',
          },
        },
      ],
    },
    {
      name: 'meta',
      type: 'text',
      label: 'Release note',
      admin: { description: 'Short line under the title, for example "Festival circuit 2024".' },
    },
    { name: 'poster', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: slugFormat,
      admin: {
        position: 'sidebar',
        description: 'Used in links. Filled in from the title if left empty.',
      },
    },
    {
      name: 'accent',
      type: 'text',
      required: true,
      defaultValue: '#ec008c',
      validate: hexColour,
      admin: {
        position: 'sidebar',
        description: 'Highlight colour for this production, as a hex code.',
      },
    },
  ],
};

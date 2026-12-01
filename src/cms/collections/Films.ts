import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';
import { siteContentHooks } from '../revalidate';
import { durationFormat, requiredUrl } from '../validate';

export const Films: CollectionConfig = {
  slug: 'films',
  orderable: true,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind', 'year'],
    group: 'Work',
    description:
      "The founder's own films on the People page, each linking out to Vimeo. Drag to reorder.",
  },
  access: publicContent,
  hooks: siteContentHooks,
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'kind',
          type: 'text',
          required: true,
          admin: { description: 'For example Showreel, Short film.' },
        },
        { name: 'year', type: 'text', required: true, maxLength: 4 },
        {
          name: 'duration',
          type: 'text',
          required: true,
          validate: durationFormat,
          admin: { description: 'For example 4:13' },
        },
      ],
    },
    {
      name: 'url',
      type: 'text',
      required: true,
      label: 'Video link',
      validate: requiredUrl,
      admin: { description: 'The Vimeo (or YouTube) page for the film.' },
    },
    {
      name: 'uploadDate',
      type: 'date',
      required: true,
      label: 'Published on',
      admin: { date: { pickerAppearance: 'dayOnly' } },
    },
    { name: 'thumbnail', type: 'upload', relationTo: 'media', required: true },
  ],
};

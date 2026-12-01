import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';
import { siteContentHooks } from '../revalidate';
import { slugFormat, slugify } from '../validate';

export const serviceIcons = [
  { label: 'Clapperboard', value: 'clapperboard' },
  { label: 'Map pin', value: 'map-pin' },
  { label: 'Megaphone', value: 'megaphone' },
  { label: 'People', value: 'users' },
  { label: 'Camera', value: 'camera' },
  { label: 'Film reel', value: 'film' },
  { label: 'Microphone', value: 'microphone' },
  { label: 'Lightbulb', value: 'lightbulb' },
];

export const Services: CollectionConfig = {
  slug: 'services',
  orderable: true,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'summary'],
    group: 'Company',
    description:
      'Shown on the Services page, the home page and in the footer. Drag to reorder; numbering follows the order.',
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
    { name: 'summary', type: 'textarea', required: true, maxLength: 300 },
    {
      name: 'deliverables',
      type: 'array',
      minRows: 1,
      labels: { singular: 'Deliverable', plural: 'Deliverables' },
      fields: [{ name: 'item', type: 'text', required: true }],
    },
    {
      name: 'icon',
      type: 'select',
      required: true,
      defaultValue: 'clapperboard',
      options: serviceIcons,
      admin: { position: 'sidebar' },
    },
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
  ],
};

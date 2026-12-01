import type { CollectionConfig } from 'payload';

import { publicContent } from '../access';
import { siteContentHooks } from '../revalidate';

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Images' },
  admin: {
    group: 'Library',
    description: 'Posters, portraits and stills used across the site.',
  },
  access: publicContent,
  hooks: siteContentHooks,
  upload: {
    mimeTypes: ['image/*'],
    // Keep originals sensible: huge camera files are scaled down on upload.
    resizeOptions: { width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true },
    focalPoint: true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      label: 'Description',
      admin: {
        description:
          'Describe the image for people using screen readers, for example "Palesa Lebona on the red carpet".',
      },
    },
  ],
};

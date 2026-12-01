import type { GlobalConfig } from 'payload';

import { signedIn } from '../access';
import { revalidateGlobal } from '../revalidate';
import { requiredUrl } from '../validate';

export const socialIcons = [
  { label: 'Instagram', value: 'instagram' },
  { label: 'Vimeo', value: 'vimeo' },
  { label: 'LinkedIn', value: 'linkedin' },
  { label: 'X (Twitter)', value: 'x' },
  { label: 'YouTube', value: 'youtube' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'TikTok', value: 'tiktok' },
  { label: 'IMDb (shown as text)', value: 'imdb' },
];

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Site settings',
  admin: {
    group: 'Settings',
    description: 'Contact details, social links and the facts shown across the site.',
  },
  access: { read: () => true, update: signedIn },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Company',
          fields: [
            {
              name: 'tagline',
              type: 'text',
              required: true,
              admin: { description: 'Appears in the footer, browser tabs and link previews.' },
            },
            {
              name: 'description',
              type: 'textarea',
              required: true,
              maxLength: 300,
              admin: { description: 'The summary search engines and social media show for the site.' },
            },
            {
              type: 'row',
              fields: [
                { name: 'founded', type: 'number', required: true, min: 1900, max: 2100 },
                { name: 'region', type: 'text', required: true },
              ],
            },
          ],
        },
        {
          label: 'Contact',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'email', type: 'email', required: true, label: 'Public email' },
                { name: 'phone', type: 'text', required: true },
              ],
            },
            {
              name: 'address',
              type: 'group',
              fields: [
                { name: 'line1', type: 'text', required: true, label: 'Street' },
                { name: 'line2', type: 'text', required: true, label: 'City and province' },
                { name: 'line3', type: 'text', required: true, label: 'Country and postcode' },
              ],
            },
            {
              name: 'enquiryEmail',
              type: 'email',
              label: 'Send contact-form enquiries to',
              admin: {
                description:
                  'Where new enquiries are emailed. Leave empty to use the public email. Every enquiry is also kept under Inbox › Enquiries.',
              },
            },
          ],
        },
        {
          label: 'Social',
          fields: [
            {
              name: 'socials',
              type: 'array',
              labels: { singular: 'Profile', plural: 'Profiles' },
              admin: { description: 'Shown in the footer and on the Contact page.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'icon', type: 'select', required: true, options: socialIcons },
                    { name: 'label', type: 'text', required: true },
                    { name: 'handle', type: 'text' },
                  ],
                },
                { name: 'href', type: 'text', required: true, label: 'Link', validate: requiredUrl },
              ],
            },
          ],
        },
        {
          label: 'Home & About',
          fields: [
            {
              name: 'stats',
              type: 'array',
              label: 'Headline figures',
              maxRows: 6,
              labels: { singular: 'Figure', plural: 'Figures' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, admin: { description: 'For example 40+' } },
                    { name: 'label', type: 'text', required: true },
                  ],
                },
              ],
            },
            {
              name: 'values',
              type: 'array',
              label: 'Values',
              labels: { singular: 'Value', plural: 'Values' },
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'body', type: 'textarea', required: true },
              ],
            },
            {
              name: 'formats',
              type: 'array',
              label: 'Formats we work across',
              labels: { singular: 'Format', plural: 'Formats' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'title', type: 'text', required: true },
                    { name: 'note', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

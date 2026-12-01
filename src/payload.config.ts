import { postgresAdapter } from '@payloadcms/db-postgres';
import { nodemailerAdapter } from '@payloadcms/email-nodemailer';
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob';
import path from 'path';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

import { Awards } from './cms/collections/Awards';
import { Enquiries, mailConfigured } from './cms/collections/Enquiries';
import { Films } from './cms/collections/Films';
import { Media } from './cms/collections/Media';
import { People } from './cms/collections/People';
import { Press } from './cms/collections/Press';
import { Productions } from './cms/collections/Productions';
import { Services } from './cms/collections/Services';
import { Users } from './cms/collections/Users';
import { Founder } from './cms/globals/Founder';
import { Settings } from './cms/globals/Settings';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: 'dark',
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: ' · Watchdog Media',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/icon.svg' }],
    },
    components: {
      graphics: {
        Logo: '/components/admin/Brand#Logo',
        Icon: '/components/admin/Brand#Icon',
      },
    },
  },
  collections: [Productions, Films, Services, People, Awards, Press, Enquiries, Media, Users],
  globals: [Settings, Founder],
  secret: process.env.PAYLOAD_SECRET || '',
  // The site reads content through Payload's local API; nothing needs GraphQL.
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URI || '' },
    // Schema changes always go through committed migrations, never auto-push.
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  email: mailConfigured()
    ? nodemailerAdapter({
        defaultFromAddress: process.env.MAIL_FROM_EMAIL || '',
        defaultFromName: process.env.MAIL_FROM_NAME || 'Watchdog Media',
        skipVerify: true,
        transportOptions: {
          host: process.env.MAIL_HOST,
          port: Number(process.env.MAIL_PORT) || 587,
          secure: process.env.MAIL_SECURE === 'true',
          auth: { user: process.env.MAIL_USER, pass: process.env.MAIL_PASSWORD },
        },
      })
    : undefined,
  sharp,
  plugins: [
    // Production stores uploads in Vercel Blob; local dev and CI use ./media.
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      // Keep the plugin's columns even when it is off, so every environment
      // (and every generated migration) has the same database schema.
      alwaysInsertFields: true,
      token: process.env.BLOB_READ_WRITE_TOKEN,
      collections: { media: { disablePayloadAccessControl: true } },
      // Browsers upload straight to Blob, so large photos skip Vercel's 4.5 MB request limit.
      clientUploads: true,
      addRandomSuffix: true,
    }),
  ],
});

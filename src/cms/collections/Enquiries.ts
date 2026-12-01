import type { CollectionAfterChangeHook, CollectionConfig } from 'payload';

import { site } from '../../lib/site';
import { signedIn } from '../access';
import { confirmationEmail, notificationEmail } from '../emails';

/** True once SMTP credentials are present. Until then enquiries are only stored. */
export const mailConfigured = () =>
  Boolean(
    process.env.MAIL_HOST &&
      process.env.MAIL_USER &&
      process.env.MAIL_PASSWORD &&
      process.env.MAIL_FROM_EMAIL,
  );

/**
 * Emails the studio about a new enquiry and sends the sender a receipt.
 * The enquiry is already saved by the time this runs, so a mail failure is
 * logged and recorded on the enquiry, never surfaced to the visitor.
 */
const notifyStudio: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create') return doc;
  if (!mailConfigured()) {
    req.payload.logger.info(`Enquiry ${doc.id} stored; email is not configured, so no notification was sent.`);
    return doc;
  }

  const settings = await req.payload.findGlobal({ slug: 'settings', req, depth: 0 });
  const to = process.env.MAIL_TO || settings.enquiryEmail || settings.email;
  const adminUrl = `${site.url}/admin/collections/enquiries/${doc.id}`;
  const address = [settings.address?.line1, settings.address?.line2].filter(Boolean).join(' · ');

  let notified = false;
  try {
    await req.payload.sendEmail({
      to,
      replyTo: doc.email,
      subject: `New enquiry from ${doc.name}${doc.project ? `: ${doc.project}` : ''}`,
      html: notificationEmail(doc, adminUrl),
    });
    notified = true;
    await req.payload.sendEmail({
      to: doc.email,
      subject: 'We received your message (Watchdog Media)',
      html: confirmationEmail(doc.name, address),
    });
  } catch (err) {
    req.payload.logger.error({ err, msg: `Enquiry ${doc.id}: email failed` });
  }

  if (notified) {
    await req.payload.update({
      collection: 'enquiries',
      id: doc.id,
      data: { emailed: true },
      req,
      context: { disableRevalidate: true },
    });
  }
  return doc;
};

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  labels: { singular: 'Enquiry', plural: 'Enquiries' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'project', 'status', 'createdAt'],
    group: 'Inbox',
    description:
      'Every message sent through the contact form, kept here even if the email notification fails.',
  },
  defaultSort: '-createdAt',
  access: {
    // Created only by the contact form's server route, never via the public API.
    create: () => false,
    read: signedIn,
    update: signedIn,
    delete: signedIn,
  },
  hooks: { afterChange: [notifyStudio] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { readOnly: true } },
        { name: 'email', type: 'email', required: true, admin: { readOnly: true } },
      ],
    },
    { name: 'project', type: 'text', label: 'Interested in', admin: { readOnly: true } },
    { name: 'message', type: 'textarea', required: true, admin: { readOnly: true } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Replied', value: 'replied' },
        { label: 'Archived', value: 'archived' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'notes', type: 'textarea', label: 'Internal notes', admin: { position: 'sidebar' } },
    {
      name: 'emailed',
      type: 'checkbox',
      defaultValue: false,
      label: 'Email notification sent',
      admin: { position: 'sidebar', readOnly: true },
    },
  ],
};

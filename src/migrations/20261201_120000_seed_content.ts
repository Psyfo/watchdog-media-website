import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import path from 'path';

import { seed } from '../cms/seed/data';

/**
 * One-time content seed: moves the site's original hard-coded content and
 * images into the CMS and creates the first admins. Payload records each
 * migration once per database, so this never runs again (and never
 * overwrites edits) after the first deploy.
 */

const context = { disableRevalidate: true };

/** Initial admins. Passwords come from Doppler; a missing one is skipped. */
const ADMINS = [
  { email: 'smahlangu@mobisynco.com', name: 'Sipho Mahlangu', env: 'PAYLOAD_ADMIN_PASSWORD_SMAHLANGU' },
  { email: 'khumalo@mobisynco.com', name: 'Zamani Khumalo', env: 'PAYLOAD_ADMIN_PASSWORD_KHUMALO' },
  { email: 'palesalebona@watchdogmedia.co.za', name: 'Palesa Lebona', env: 'PAYLOAD_ADMIN_PASSWORD_PLEBONA' },
];

const POSTER_ALT: Record<string, string> = {
  medunsa: 'Key art for Medunsa: a Black woman doctor in a white coat.',
  alignment: 'Key art for Alignment: a dramatic, low-key portrait.',
  cream: 'Key art for Cream: a young Black woman with skin-lightening cream on her cheek.',
  'taste-buds': 'Key art for Taste Buds: cartoon food characters Sweet, Sour, Salty and Bitter.',
};

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const publicDir = path.resolve(process.cwd(), 'public');

  const upload = async (src: string, alt: string) => {
    const doc = await payload.create({
      collection: 'media',
      data: { alt },
      filePath: path.join(publicDir, src),
      req,
      context,
    });
    return doc.id;
  };

  for (const admin of ADMINS) {
    const password = process.env[admin.env];
    if (!password) {
      payload.logger.warn(`Seed: ${admin.env} is not set, so ${admin.email} was not created.`);
      continue;
    }
    const existing = await payload.find({
      collection: 'users',
      where: { email: { equals: admin.email } },
      limit: 1,
      req,
    });
    if (existing.totalDocs === 0) {
      await payload.create({
        collection: 'users',
        data: { email: admin.email, name: admin.name, password },
        req,
        context,
      });
    }
  }

  const { settings, founder } = seed;
  await payload.updateGlobal({
    slug: 'settings',
    data: {
      tagline: settings.tagline,
      description: settings.description,
      founded: settings.founded,
      region: settings.region,
      email: settings.email,
      phone: settings.phone,
      address: settings.address,
      socials: settings.socials.map(({ label, handle, href, icon }) => ({
        label,
        handle,
        href,
        icon: icon as 'instagram',
      })),
      stats: settings.stats.map(({ value, label }) => ({ value, label })),
      values: settings.values.map(({ title, body }) => ({ title, body })),
      formats: settings.formats.map(({ title, note }) => ({ title, note })),
    },
    req,
    context,
  });

  await payload.updateGlobal({
    slug: 'founder',
    data: {
      name: founder.name,
      role: founder.role,
      photo: await upload(founder.photo, 'Palesa Lebona, founder of Watchdog Media, on a festival red carpet.'),
      short: founder.short,
      bio: founder.bio.map((paragraph) => ({ paragraph })),
      socials: founder.socials.map(({ label, href }) => ({ label, href })),
    },
    req,
    context,
  });

  for (const s of seed.services) {
    await payload.create({
      collection: 'services',
      data: {
        title: s.title,
        slug: s.slug,
        summary: s.summary,
        icon: s.icon as 'clapperboard',
        deliverables: s.deliverables.map((item) => ({ item })),
      },
      req,
      context,
    });
  }

  for (const p of seed.productions) {
    await payload.create({
      collection: 'productions',
      data: {
        title: p.title,
        slug: p.slug,
        category: p.category,
        year: p.year,
        logline: p.logline,
        credit: p.credit,
        role: p.role,
        meta: p.meta,
        accent: p.accent,
        poster: await upload(p.poster, POSTER_ALT[p.slug] ?? `Key art for ${p.title}.`),
      },
      req,
      context,
    });
  }

  for (const f of seed.films) {
    await payload.create({
      collection: 'films',
      data: {
        title: f.title,
        kind: f.kind,
        year: f.year,
        duration: f.duration,
        url: f.url,
        uploadDate: new Date(`${f.uploadDate}T12:00:00Z`).toISOString(),
        thumbnail: await upload(f.thumb, `Still from ${f.title}.`),
      },
      req,
      context,
    });
  }

  for (const person of seed.people) {
    await payload.create({
      collection: 'people',
      data: { name: person.name, role: person.role, focus: person.focus, bio: person.bio },
      req,
      context,
    });
  }

  for (const a of seed.awards) {
    await payload.create({
      collection: 'awards',
      data: {
        title: a.title,
        event: a.event,
        year: a.year,
        project: a.project,
        result: a.result as 'Winner',
      },
      req,
      context,
    });
  }

  for (const item of seed.press) {
    await payload.create({
      collection: 'press',
      data: {
        title: item.title,
        publication: item.publication,
        date: item.date,
        type: item.type,
        href: item.href || undefined,
      },
      req,
      context,
    });
  }
}

export async function down({ payload }: MigrateDownArgs): Promise<void> {
  // Deliberately a no-op: rolling back must never delete the owner's content.
  payload.logger.info('Seed migration rollback is a no-op; content is left in place.');
}

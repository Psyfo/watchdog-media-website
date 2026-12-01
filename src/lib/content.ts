/**
 * Site content, read from the Payload CMS.
 *
 * Pages call `getContent()` and receive plain, display-ready objects (image
 * URLs as strings, derived fields filled in), so components never deal with
 * CMS document shapes. Pages are statically generated; an edit in the admin
 * triggers revalidation (see `src/cms/revalidate.ts`).
 */
import config from '@payload-config';
import { getPayload } from 'payload';
import { cache } from 'react';

import type { Media } from '@/payload-types';
import { site, telHref } from '@/lib/site';

export type SocialIcon = 'instagram' | 'vimeo' | 'linkedin' | 'x' | 'youtube' | 'facebook' | 'tiktok' | 'imdb';

export interface SiteContent {
  name: string;
  legalName: string;
  url: string;
  tagline: string;
  description: string;
  founded: number;
  email: string;
  phone: string;
  phoneHref: string;
  address: { line1: string; line2: string; line3: string };
  region: string;
  socials: { label: string; handle: string; href: string; icon: SocialIcon }[];
}

export interface Stat { value: string; label: string }
export interface Value { title: string; body: string }
export interface Format { title: string; note: string }

export interface Service {
  slug: string;
  index: string;
  title: string;
  icon: string;
  summary: string;
  deliverables: string[];
}

export interface Production {
  slug: string;
  title: string;
  category: string;
  year: string;
  logline: string;
  credit: string;
  role: string;
  poster: string;
  posterAlt: string;
  accent: string;
  meta: string;
}

export interface Film {
  title: string;
  kind: string;
  year: string;
  duration: string;
  durationISO: string;
  uploadDate: string;
  url: string;
  thumb: string;
}

export interface FounderContent {
  name: string;
  role: string;
  initials: string;
  photo: string | null;
  photoAlt: string;
  short: string;
  bio: string[];
  socials: { label: string; href: string }[];
}

export interface Person {
  name: string;
  role: string;
  focus: string;
  bio: string;
  initials: string;
  photo: string | null;
}

export interface Award { title: string; event: string; year: string; project: string; result: string }
export interface PressItem { title: string; publication: string; date: string; type: string; href: string | null }

export interface Content {
  site: SiteContent;
  stats: Stat[];
  values: Value[];
  formats: Format[];
  services: Service[];
  productions: Production[];
  films: Film[];
  founder: FounderContent;
  people: Person[];
  awards: Award[];
  press: PressItem[];
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

/** "4:13" -> "PT4M13S", "1:02:30" -> "PT1H2M30S" (schema.org duration). */
export function isoDuration(duration: string): string {
  const parts = duration.split(':').map(Number);
  const [h, m, s] = parts.length === 3 ? parts : [0, parts[0], parts[1]];
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s || !(h || m) ? `${s}S` : ''}`;
}

function media(value: number | Media | null | undefined): { url: string | null; alt: string } {
  if (!value || typeof value === 'number') return { url: null, alt: '' };
  return { url: value.url ?? null, alt: value.alt };
}

/** Loads every piece of site content in one round of parallel queries, once per request. */
export const getContent = cache(async (): Promise<Content> => {
  const payload = await getPayload({ config });
  const list = { depth: 1, limit: 200, pagination: false, sort: '_order' } as const;

  const [settings, founder, services, productions, films, people, awards, press] = await Promise.all([
    payload.findGlobal({ slug: 'settings', depth: 0 }),
    payload.findGlobal({ slug: 'founder', depth: 1 }),
    payload.find({ collection: 'services', ...list }),
    payload.find({ collection: 'productions', ...list }),
    payload.find({ collection: 'films', ...list }),
    payload.find({ collection: 'people', ...list }),
    payload.find({ collection: 'awards', ...list }),
    payload.find({ collection: 'press', ...list }),
  ]);

  const founderPhoto = media(founder.photo);

  return {
    site: {
      ...site,
      tagline: settings.tagline ?? '',
      description: settings.description ?? '',
      founded: settings.founded ?? 2016,
      email: settings.email ?? '',
      phone: settings.phone ?? '',
      phoneHref: telHref(settings.phone ?? ''),
      address: {
        line1: settings.address?.line1 ?? '',
        line2: settings.address?.line2 ?? '',
        line3: settings.address?.line3 ?? '',
      },
      region: settings.region ?? '',
      socials: (settings.socials ?? []).map((s) => ({
        label: s.label,
        handle: s.handle ?? '',
        href: s.href,
        icon: s.icon,
      })),
    },
    stats: (settings.stats ?? []).map(({ value, label }) => ({ value, label })),
    values: (settings.values ?? []).map(({ title, body }) => ({ title, body })),
    formats: (settings.formats ?? []).map(({ title, note }) => ({ title, note })),
    services: services.docs.map((s, i) => ({
      slug: s.slug,
      index: String(i + 1).padStart(2, '0'),
      title: s.title,
      icon: s.icon,
      summary: s.summary,
      deliverables: (s.deliverables ?? []).map((d) => d.item),
    })),
    productions: productions.docs.map((p) => {
      const poster = media(p.poster);
      return {
        slug: p.slug,
        title: p.title,
        category: p.category,
        year: p.year,
        logline: p.logline,
        credit: p.credit,
        role: p.role,
        poster: poster.url ?? '/images/hero-set.jpg',
        posterAlt: poster.alt || `${p.title} poster`,
        accent: p.accent,
        meta: p.meta ?? '',
      };
    }),
    films: films.docs.map((f) => ({
      title: f.title,
      kind: f.kind,
      year: f.year,
      duration: f.duration,
      durationISO: isoDuration(f.duration),
      uploadDate: f.uploadDate.slice(0, 10),
      url: f.url,
      thumb: media(f.thumbnail).url ?? '/images/hero-set.jpg',
    })),
    founder: {
      name: founder.name ?? '',
      role: founder.role ?? '',
      initials: initials(founder.name ?? ''),
      photo: founderPhoto.url,
      photoAlt: founderPhoto.alt || `${founder.name}, ${founder.role}`,
      short: founder.short ?? '',
      bio: (founder.bio ?? []).map((b) => b.paragraph),
      socials: (founder.socials ?? []).map(({ label, href }) => ({ label, href })),
    },
    people: people.docs.map((person) => ({
      name: person.name,
      role: person.role,
      focus: person.focus ?? '',
      bio: person.bio,
      initials: initials(person.name),
      photo: media(person.photo).url,
    })),
    awards: awards.docs.map(({ title, event, year, project, result }) => ({ title, event, year, project, result })),
    press: press.docs.map(({ title, publication, date, type, href }) => ({
      title,
      publication,
      date,
      type,
      href: href || null,
    })),
  };
});

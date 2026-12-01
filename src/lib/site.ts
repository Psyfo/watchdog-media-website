/**
 * Watchdog Media: fixed brand facts and site structure.
 *
 * Everything the owner can change (contact details, productions, people,
 * films, awards, press, the founder) lives in the Payload CMS and is read
 * through `@/lib/content`. This file only holds what is part of the build
 * itself: the brand name, the canonical URL and the page structure.
 */

/**
 * Base URL for canonicals, sitemap, OG/Twitter images and JSON-LD.
 * Priority: explicit override (NEXT_PUBLIC_SITE_URL), then the Vercel
 * production domain (so previews and *.vercel.app resolve OG images), then
 * the intended domain as a fallback.
 */
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://watchdogmedia.co.za');

export const site = {
  name: 'Watchdog Media',
  legalName: 'Watchdog Media (Pty) Limited',
  url: SITE_URL,
} as const;

export const nav = [
  { label: 'Work', href: '/productions' },
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'People', href: '/people' },
  { label: 'Awards & Press', href: '/awards' },
  { label: 'Contact', href: '/contact' },
] as const;

export const companyLinks = [
  { label: 'About', href: '/about' },
  { label: 'People', href: '/people' },
  { label: 'Awards & Press', href: '/awards' },
  { label: 'Contact', href: '/contact' },
] as const;

export const legalLinks = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
  { label: 'Accessibility', href: '/accessibility' },
] as const;

/** "+27 (0)31 123 4567" -> "+27311234567", for tel: links. */
export function telHref(phone: string): string {
  return phone.replace(/\(0\)/g, '').replace(/[^\d+]/g, '');
}

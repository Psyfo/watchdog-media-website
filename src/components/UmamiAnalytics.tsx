import Script from 'next/script';

/**
 * Self-hosted Umami page-view analytics.
 *
 * Cookieless and PII-free: only the standard page-view beacon is sent. The
 * website id is public (it ships in the HTML), so it lives in an env var for
 * convenience rather than secrecy. When NEXT_PUBLIC_UMAMI_WEBSITE_ID is unset
 * this renders nothing, which keeps local dev, CI and preview builds clean.
 */
export default function UmamiAnalytics() {
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  if (!websiteId) return null;

  const src =
    process.env.NEXT_PUBLIC_UMAMI_SRC ??
    'https://analytics.lab.mahlangu.dev/script.js';

  return (
    <Script src={src} data-website-id={websiteId} strategy='afterInteractive' />
  );
}

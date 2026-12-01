import { notFound } from 'next/navigation';

/**
 * The public site and the Payload admin each have their own root layout, so
 * there is no shared layout for a global 404. Any URL that matches nothing
 * lands here and renders the branded not-found page inside the site chrome.
 */
export default function Missing() {
  notFound();
}

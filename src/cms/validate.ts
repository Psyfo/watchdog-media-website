/** Field validators shared across collections. Each returns true or a message. */

export const hexColour = (value: unknown) =>
  typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)
    ? true
    : 'Use a six-digit hex colour, for example #ec008c.';

export const slugFormat = (value: unknown) =>
  typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
    ? true
    : 'Lowercase letters, numbers and single hyphens only, for example taste-buds.';

export const durationFormat = (value: unknown) =>
  typeof value === 'string' && /^(\d+:)?\d{1,2}:\d{2}$/.test(value)
    ? true
    : 'Use minutes and seconds, for example 4:13 (or 1:02:30 for longer films).';

export const optionalUrl = (value: unknown) => {
  if (value === null || value === undefined || value === '') return true;
  try {
    const u = new URL(String(value));
    return u.protocol === 'https:' || u.protocol === 'http:' ? true : 'Links must start with https://';
  } catch {
    return 'Enter a full link, starting with https://';
  }
};

export const requiredUrl = (value: unknown) =>
  value ? optionalUrl(value) : 'A link is required.';

/** Turns a title into a URL-safe slug: "Taste Buds" -> "taste-buds". */
export const slugify = (input: string) =>
  input
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

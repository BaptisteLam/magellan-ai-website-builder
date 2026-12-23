/**
 * Turn a project title into a hostname-safe subdomain label.
 *
 * This used to be reimplemented in several places with different rules — the
 * dashboard only replaced spaces, so a title like "Blooming Canvas: Artisan
 * Florist" was displayed as `blooming-canvas:-artisan-florist`, which is not a
 * legal DNS label and never matched what publishing actually produced.
 *
 * A label must be 1-63 chars of [a-z0-9-] and may not start or end with a
 * hyphen, so trimming after truncation matters: cutting at a fixed length can
 * otherwise leave a trailing hyphen.
 */
export function toSubdomain(title: string | null | undefined, fallback = 'projet'): string {
  const slug = (title || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 50)
    .replace(/^-+|-+$/g, '');

  return slug || fallback;
}

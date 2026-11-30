import type { Product, RawProduct } from '../types';

export const PRICE_UNAVAILABLE_LABEL = 'Price unavailable';

/**
 * Normalizes raw API product records before they reach UI code:
 * - Deduplicates by `id`, keeping the first occurrence for stable pagination order.
 * - Preserves `null` price and coerces invalid/non-finite/negative prices to `null`.
 * - Normalizes missing or blank images to `null` with `hasImage: false` so the UI can
 *   render an offline-safe placeholder instead of relying on a remote fallback URL.
 */
export function normalize(raw: readonly RawProduct[]): Product[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const seenIds = new Set<string>();
  const normalized: Product[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') {
      continue;
    }

    const id = typeof item.id === 'string' ? item.id.trim() : '';
    if (!id || seenIds.has(id)) {
      continue;
    }
    seenIds.add(id);

    const name =
      typeof item.name === 'string' && item.name.trim().length > 0
        ? item.name.trim()
        : 'Unnamed Product';

    const price =
      typeof item.price === 'number' && Number.isFinite(item.price) && item.price >= 0
        ? item.price
        : null;

    const rawImage = typeof item.image === 'string' ? item.image.trim() : '';
    const image = rawImage.length > 0 ? rawImage : null;

    normalized.push({
      id,
      name,
      price,
      image,
      hasImage: image !== null,
    });
  }

  return normalized;
}

/**
 * Formats a product price for display, returning "Price unavailable" when null or invalid.
 */
export function formatPrice(price: number | null | undefined): string {
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
    return PRICE_UNAVAILABLE_LABEL;
  }

  return `$${price.toFixed(2)}`;
}

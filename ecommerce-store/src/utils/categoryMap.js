/**
 * Maps exact FakeStoreAPI category slugs to user-friendly editorial labels.
 * Note the upstream API spelling "jewelery" is intentionally preserved as the key.
 */
export const ALL_CATEGORY_KEY = 'all';

export const CATEGORY_LABELS = Object.freeze({
  [ALL_CATEGORY_KEY]: 'All Products',
  electronics: 'Electronics',
  jewelery: 'Jewelry',
  "men's clothing": "Men's Clothing",
  "women's clothing": "Women's Clothing",
});

export const CATEGORY_DESCRIPTIONS = Object.freeze({
  [ALL_CATEGORY_KEY]:
    'A considered selection of apparel, fine pieces, and everyday instruments.',
  electronics:
    'Precision storage, displays, and modern instruments built for clarity.',
  jewelery:
    'Sculptural rings, bracelets, and enduring metallic accents.',
  "men's clothing":
    'Tailored essentials, outerwear, and enduring utility pieces.',
  "women's clothing":
    'Refined silhouettes, soft knits, and versatile seasonal layers.',
});

export const CATEGORY_ORDER = Object.freeze([
  'electronics',
  'jewelery',
  "men's clothing",
  "women's clothing",
]);

export const NAV_CATEGORIES = Object.freeze([
  ALL_CATEGORY_KEY,
  ...CATEGORY_ORDER,
]);

export function getCategoryLabel(rawCategory) {
  if (!rawCategory) return 'Uncategorized';
  const normalized = String(rawCategory).trim().toLowerCase();
  if (CATEGORY_LABELS[normalized]) {
    return CATEGORY_LABELS[normalized];
  }
  return String(rawCategory)
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getCategoryDescription(rawCategory) {
  const normalized = String(rawCategory ?? ALL_CATEGORY_KEY).trim().toLowerCase();
  return CATEGORY_DESCRIPTIONS[normalized] ?? CATEGORY_DESCRIPTIONS[ALL_CATEGORY_KEY];
}

import { Product, ProductsPage, RawProduct } from '../types';
import { normalize } from './normalize';

export const PAGE_SIZE = 20;
const TOTAL_PRODUCTS = 200;
const MIN_DELAY_MS = 300;
const MAX_DELAY_MS = 1500;
const FAILURE_RATE = 0.15;

const BASE_GROCERIES: readonly string[] = [
  'Whole Milk',
  'Almond Milk',
  'Oat Milk',
  'Greek Yogurt',
  'Cheddar Cheese',
  'Free Range Eggs',
  'Salted Butter',
  'Sourdough Bread',
  'Multigrain Bagels',
  'Rolled Oats',
  'Honeycrisp Apples',
  'Cavendish Bananas',
  'Hass Avocados',
  'Fresh Strawberries',
  'Wild Blueberries',
  'Navel Oranges',
  'Seedless Grapes',
  'Baby Spinach',
  'Romaine Lettuce',
  'Cherry Tomatoes',
  'Red Onions',
  'Russet Potatoes',
  'Organic Carrots',
  'Broccoli Florets',
  'Sweet Corn',
  'Chicken Breast',
  'Atlantic Salmon',
  'Lean Ground Beef',
  'Firm Tofu',
  'Black Beans',
  'Basmati Rice',
  'Penne Pasta',
  'Marinara Sauce',
  'Extra Virgin Olive Oil',
  'Creamy Peanut Butter',
  'Roasted Almond Butter',
  'Raw Clover Honey',
  'Arabica Ground Coffee',
  'Jasmine Green Tea',
  'Sparkling Mineral Water',
];

const PRODUCT_VARIANTS: ReadonlyArray<(name: string) => string> = [
  (name) => `Organic ${name}`,
  (name) => `Fresh ${name}`,
  (name) => `${name} (500g)`,
  (name) => `${name} (1kg)`,
  (name) => `${name} Family Pack`,
];

const NULL_IMAGE_INDICES = new Set([2, 23, 54, 107, 162]);
const NULL_PRICE_INDICES = new Set([4, 28, 67, 118, 175]);
const DUPLICATE_ID_PAIRS: ReadonlyArray<readonly [number, number]> = [
  [1, 14],
  [18, 25],
  [42, 48],
  [88, 110],
  [145, 185],
];

function buildCatalog(): RawProduct[] {
  const products: RawProduct[] = [];

  for (let i = 0; i < TOTAL_PRODUCTS; i++) {
    const baseName = BASE_GROCERIES[i % BASE_GROCERIES.length];
    const formatVariant =
      PRODUCT_VARIANTS[Math.floor(i / BASE_GROCERIES.length) % PRODUCT_VARIANTS.length];

    const price = NULL_PRICE_INDICES.has(i)
      ? null
      : Number((1.49 + ((i * 1.37) % 18)).toFixed(2));

    const image = NULL_IMAGE_INDICES.has(i)
      ? null
      : `https://picsum.photos/seed/grocery-${i + 1}/200/200`;

    products.push({
      id: `prod-${i + 1}`,
      name: formatVariant(baseName),
      price,
      image,
    });
  }

  for (const [sourceIndex, duplicateIndex] of DUPLICATE_ID_PAIRS) {
    products[duplicateIndex].id = products[sourceIndex].id;
  }

  return products;
}

const RAW_PRODUCTS: readonly RawProduct[] = buildCatalog();

function randomDelayMs(): number {
  return Math.floor(Math.random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1)) + MIN_DELAY_MS;
}

/**
 * Waits for `ms` milliseconds, defaulting to a random 300-1500 ms latency window.
 */
export function delay(ms: number = randomDelayMs()): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}

/**
 * Simulates transient API failures (~15% chance).
 */
export function maybeFail(): void {
  if (Math.random() < FAILURE_RATE) {
    throw new Error('Simulated network error');
  }
}

export async function getProducts(page: number = 1): Promise<ProductsPage> {
  await delay();
  maybeFail();

  if (!Number.isFinite(page) || page < 1) {
    return { items: [], hasMore: false };
  }

  const normalized = normalize(RAW_PRODUCTS);
  const safePage = Math.floor(page);
  const start = (safePage - 1) * PAGE_SIZE;
  const end = start + PAGE_SIZE;

  return {
    items: normalized.slice(start, end),
    hasMore: end < normalized.length,
  };
}

export async function searchProducts(query: string): Promise<Product[]> {
  const trimmed = query.trim();
  const searchDelayMs = Math.max(MIN_DELAY_MS, MAX_DELAY_MS - trimmed.length * 250);
  await delay(searchDelayMs);
  maybeFail();

  if (!trimmed) {
    return [];
  }

  const lowerQuery = trimmed.toLowerCase();
  return normalize(RAW_PRODUCTS).filter((product) =>
    product.name.toLowerCase().includes(lowerQuery),
  );
}

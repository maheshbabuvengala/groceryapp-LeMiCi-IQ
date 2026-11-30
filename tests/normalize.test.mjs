import test from 'node:test';
import assert from 'node:assert/strict';
import { formatPrice, normalize } from '../src/api/normalize.ts';

test('normalize deduplicates by id and keeps the first occurrence', () => {
  const result = normalize([
    { id: 'prod-1', name: 'First Apple', price: 2.5, image: 'https://example.com/1.png' },
    { id: 'prod-2', name: 'Banana', price: 1.2, image: 'https://example.com/2.png' },
    { id: 'prod-1', name: 'Duplicate Apple', price: 9.99, image: 'https://example.com/dup.png' },
  ]);

  assert.equal(result.length, 2);
  assert.deepEqual(
    result.map((p) => p.id),
    ['prod-1', 'prod-2'],
  );
  assert.equal(result[0].name, 'First Apple');
  assert.equal(result[0].price, 2.5);
});

test('normalize keeps null price as null and formatPrice never returns NaN', () => {
  const result = normalize([
    { id: 'prod-null', name: 'Priceless Oats', price: null, image: 'https://example.com/oats.png' },
    { id: 'prod-nan', name: 'Broken Price', price: Number.NaN, image: 'https://example.com/nan.png' },
    { id: 'prod-ok', name: 'Valid Milk', price: 3.5, image: 'https://example.com/milk.png' },
  ]);

  assert.equal(result[0].price, null);
  assert.equal(result[1].price, null);
  assert.equal(result[2].price, 3.5);

  assert.equal(formatPrice(result[0].price), 'Price unavailable');
  assert.equal(formatPrice(Number.NaN), 'Price unavailable');
  assert.equal(formatPrice(undefined), 'Price unavailable');
  assert.equal(formatPrice(result[2].price), '$3.50');
});

test('normalize flags missing or blank images for placeholder rendering', () => {
  const result = normalize([
    { id: 'prod-no-img', name: 'Spinach', price: 2.99, image: null },
    { id: 'prod-blank-img', name: 'Kale', price: 3.49, image: '   ' },
    { id: 'prod-with-img', name: 'Carrots', price: 1.99, image: ' https://example.com/carrots.png ' },
  ]);

  assert.equal(result[0].image, null);
  assert.equal(result[0].hasImage, false);

  assert.equal(result[1].image, null);
  assert.equal(result[1].hasImage, false);

  assert.equal(result[2].image, 'https://example.com/carrots.png');
  assert.equal(result[2].hasImage, true);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { restaurantConfig } from '../src/config/restaurant.js';
import { categories } from '../src/data/categories.js';
import { isRestaurantOpen } from '../src/utils/openingHours.js';

test('Sunday Coffee opens at 7 AM and closes at 10 PM in Beirut, in winter and summer', () => {
  for (const [date, open, close] of [['2027-01-10', '05:00', '20:00'], ['2027-07-11', '04:00', '19:00']]) {
    for (const [time, expected] of [[open, true], [close, false]]) {
      assert.equal(isRestaurantOpen(new Date(date + 'T' + time + ':00Z'), restaurantConfig.openingHours, 'Asia/Beirut'), expected);
    }
  }
});

test('Sunday Coffee catalog, photos and demo destinations are ready', async () => {
  assert.equal(restaurantConfig.id, 'sunday-coffee');
  assert.equal(restaurantConfig.isDemo, true);
  assert.ok(Object.values(restaurantConfig.contact).every(value => value === ''));
  assert.ok(existsSync(new URL(restaurantConfig.heroImage)));
  const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' });
  try {
    const { menuItems } = await vite.ssrLoadModule('/src/data/menu.js');
    assert.equal(categories.length, 5);
    assert.equal(menuItems.length, 20);
    assert.equal(menuItems.filter(item => item.isPopular).length, 4);
    assert.equal(new Set(menuItems.map(item => item.image)).size, menuItems.length);
    for (const item of menuItems) {
      assert.match(item.image, /\.webp$/);
      assert.ok(existsSync(new URL(item.image)), item.id);
      assert.match(item.name.ar, /[\u0600-\u06ff]/);
    }
    assert.deepEqual(menuItems.filter(item => item.isSpecialOffer).map(item => item.id), ['strawberry-matcha']);
    const latte = menuItems.find(item => item.id === 'iced-latte');
    assert.deepEqual(latte.portions.map(option => option.priceCents), [450, 550]);
    assert.deepEqual(latte.extras.map(option => option.id), ['extra-shot', 'oat-milk', 'almond-milk', 'vanilla', 'caramel']);
    const { default: App } = await vite.ssrLoadModule('/src/App.jsx');
    const html = renderToString(createElement(App));
    for (const text of ['Sunday Coffee', 'Good coffee. Better days.', 'Strawberry Matcha', 'Beirut, Lebanon']) {
      assert.ok(html.includes(text), text);
    }
  } finally {
    await vite.close();
  }
});

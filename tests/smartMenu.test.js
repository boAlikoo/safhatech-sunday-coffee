import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSubtotalCents,
  calculateLineTotalCents,
  calculateUnitPriceCents,
  convertCentsToLbp,
  formatPrice,
} from '../src/utils/currency.js';
import { getOpeningHoursRows, isRestaurantOpen } from '../src/utils/openingHours.js';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  sanitizePlainText,
} from '../src/utils/whatsapp.js';
import {
  buildCartEntry,
  createCartItemSignature,
  validateRestoredCart,
} from '../src/utils/cart.js';
import {
  getStorageKeys,
  readRestaurantStorage,
  readStorageJson,
  writeStorageJson,
} from '../src/utils/storage.js';
import { resolveFeatures } from '../src/config/features.js';
import { restaurantConfig } from '../src/config/restaurant.js';
import { translations } from '../src/data/translations.js';

const SAMPLE_MIXED_GRILL = {
  id: 'mixed-grill',
  name: { en: 'Mixed Grill', ar: 'مشاوي مشكلة' },
  image: null,
  portions: [
    { id: 'regular', label: { en: 'Regular', ar: 'حجم عادي' }, priceCents: 1600 },
    { id: 'large', label: { en: 'Large', ar: 'حجم كبير' }, priceCents: 2200 },
  ],
  extras: [
    { id: 'extra-garlic', label: { en: 'Extra garlic sauce', ar: 'ثوم إضافي' }, priceCents: 50 },
    { id: 'extra-fries', label: { en: 'Extra fries', ar: 'بطاطا مقلية إضافية' }, priceCents: 200 },
    { id: 'extra-bread', label: { en: 'Extra Lebanese bread', ar: 'خبز لبناني إضافي' }, priceCents: 100 },
  ],
};

const SAMPLE_HUMMUS = {
  id: 'hummus',
  name: { en: 'Hummus', ar: 'حمص' },
  priceCents: 400,
  image: null,
};

test('integer-cents pricing and LBP currency conversion stay exact', () => {
  const unitRegularWithGarlic = calculateUnitPriceCents(
    SAMPLE_MIXED_GRILL,
    'regular',
    ['extra-garlic']
  );
  assert.equal(unitRegularWithGarlic, 1650);

  const unitLargeWithAllExtras = calculateUnitPriceCents(
    SAMPLE_MIXED_GRILL,
    'large',
    ['extra-garlic', 'extra-fries', 'extra-bread']
  );
  assert.equal(unitLargeWithAllExtras, 2550);

  assert.equal(calculateLineTotalCents(1650, 2), 3300);
  assert.equal(convertCentsToLbp(1650, 90000), 1485000);
  assert.equal(formatPrice(1650, 'USD', 'en', 90000), '$16.50');
  assert.equal(formatPrice(1650, 'LBP', 'en', 90000), '1,485,000 LBP');

  const subtotal = calculateCartSubtotalCents([
    { unitPriceCents: 1650, quantity: 1 },
    { unitPriceCents: 400, quantity: 2 },
  ]);
  assert.equal(subtotal, 2450);
});

test('cart signatures keep differing customizations and instructions separate', () => {
  const sigA = createCartItemSignature('mixed-grill', 'regular', ['extra-garlic'], 'No onion');
  const sigB = createCartItemSignature('mixed-grill', 'large', ['extra-garlic'], 'No onion');
  const sigC = createCartItemSignature('mixed-grill', 'regular', ['extra-garlic'], 'Extra crispy');
  const sigD = createCartItemSignature('mixed-grill', 'regular', ['extra-fries', 'extra-garlic'], '');
  const sigE = createCartItemSignature('mixed-grill', 'regular', ['extra-garlic', 'extra-fries'], '');

  assert.notEqual(sigA, sigB);
  assert.notEqual(sigA, sigC);
  assert.equal(sigD, sigE);
});

test('restored cart validation handles corrupted JSON and outdated catalog data', () => {
  const mockStorage = {
    getItem(key) {
      return key === 'corrupt' ? '{not valid json' : null;
    },
  };
  assert.deepEqual(readStorageJson('corrupt', [], mockStorage), []);

  const restored = validateRestoredCart(
    [
      {
        itemId: 'mixed-grill',
        portionId: 'large',
        extraIds: ['extra-bread', 'deleted-extra'],
        specialInstructions: 'Well done\nplease',
        quantity: 2,
      },
      {
        itemId: 'removed-dish',
        quantity: 1,
      },
      {
        itemId: 'hummus',
        quantity: -5,
      },
    ],
    [SAMPLE_MIXED_GRILL, SAMPLE_HUMMUS]
  );

  assert.equal(restored.length, 1);
  assert.equal(restored[0].unitPriceCents, 2300);
  assert.deepEqual(restored[0].extraIds, ['extra-bread']);
  assert.equal(restored[0].specialInstructions, 'Well done please');
});

test('adding and restoring a customized item use the same normalized cart entry', () => {
  const selections = {
    itemId: SAMPLE_MIXED_GRILL.id,
    portionId: 'unknown-size',
    extraIds: ['extra-garlic', 'extra-garlic', 'unknown-extra'],
    specialInstructions: '  No\nonion  ',
    quantity: 2,
  };
  const entry = buildCartEntry(SAMPLE_MIXED_GRILL, selections);
  assert.equal(entry.portionId, 'regular');
  assert.equal(entry.unitPriceCents, 1650);
  assert.equal(entry.specialInstructions, 'No onion');
  assert.deepEqual(entry.extraIds, ['extra-garlic']);
  assert.deepEqual(validateRestoredCart([selections], [SAMPLE_MIXED_GRILL]), [entry]);
  assert.equal(validateRestoredCart([{ ...selections, quantity: 70 }, { ...selections, quantity: 50 }], [SAMPLE_MIXED_GRILL])[0].quantity, 99);
  assert.equal(buildCartEntry(SAMPLE_MIXED_GRILL, { quantity: 0 }), null);
  assert.equal(calculateUnitPriceCents(SAMPLE_MIXED_GRILL), buildCartEntry(SAMPLE_MIXED_GRILL).unitPriceCents);
});

test('Dar Al Arz storage migration preserves the old cart without sharing it with other restaurants', () => {
  const oldCart = [{ itemId: 'hummus', quantity: 2 }];
  const values = new Map([
    ['dar_al_arz_cart_v1', JSON.stringify(oldCart)],
    ['dar_al_arz_language', '"ar"'],
    ['dar_al_arz_currency', '"LBP"'],
  ]);
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };

  assert.deepEqual(readRestaurantStorage('dar-al-arz', 'cart', [], storage), oldCart);
  assert.equal(readRestaurantStorage('dar-al-arz', 'language', 'en', storage), 'ar');
  assert.equal(readRestaurantStorage('dar-al-arz', 'currency', 'USD', storage), 'LBP');
  assert.deepEqual(readRestaurantStorage('other-restaurant', 'cart', [], storage), []);
  assert.equal(writeStorageJson(getStorageKeys('dar-al-arz').cart, [], storage), true);
  assert.deepEqual(readRestaurantStorage('dar-al-arz', 'cart', oldCart, storage), []);
  assert.equal(writeStorageJson(getStorageKeys('other-restaurant').cart, oldCart, storage), true);
  assert.deepEqual(readRestaurantStorage('dar-al-arz', 'cart', oldCart, storage), []);
});

test('displayed hours group consecutive days and use the same rules as opening status', () => {
  const openingHours = {
    rulesByDay: {
      1: { openHour: 8, openMinute: 15, closeHour: 15 },
      2: { openHour: 8, openMinute: 15, closeHour: 15 },
      5: { openHour: 19, closeHour: 1, closeMinute: 30 },
    },
  };
  const rows = getOpeningHoursRows(openingHours, 'en', 'Closed');
  assert.deepEqual(rows.map((row) => row.daysLabel), [
    'Monday – Tuesday', 'Wednesday – Thursday', 'Friday', 'Saturday – Sunday',
  ]);
  assert.deepEqual(rows.map((row) => row.hoursLabel.replace(/\s+/g, ' ')), [
    '8:15 AM – 3:00 PM', 'Closed', '7:00 PM – 1:30 AM', 'Closed',
  ]);
  assert.equal(isRestaurantOpen(new Date('2026-12-07T08:14:00Z'), openingHours, 'UTC'), false);
  assert.equal(isRestaurantOpen(new Date('2026-12-07T08:15:00Z'), openingHours, 'UTC'), true);
  assert.equal(isRestaurantOpen(new Date('2026-12-12T01:29:00Z'), openingHours, 'UTC'), true);
  assert.equal(isRestaurantOpen(new Date('2026-12-12T01:30:00Z'), openingHours, 'UTC'), false);
  assert.match(getOpeningHoursRows(openingHours, 'ar', 'مغلق')[0].hoursLabel, /٨:١٥/);
});

test('Beirut hours honor summer time and overnight service from the previous day', () => {
  const timeZone = 'Asia/Beirut';
  const schedule = {
    rulesByDay: {
      5: { openHour: 12, closeHour: 1, closeMinute: 30 },
      6: { openHour: 16, closeHour: 22 },
    },
  };
  const isOpenAt = (utc) => isRestaurantOpen(new Date(utc), schedule, timeZone);

  assert.equal(isOpenAt('2026-07-10T08:59:00Z'), false); // Friday, 11:59 AM
  assert.equal(isOpenAt('2026-07-10T09:00:00Z'), true); // Friday, noon
  assert.equal(isOpenAt('2026-07-10T22:29:00Z'), true); // Saturday, 1:29 AM
  assert.equal(isOpenAt('2026-07-10T22:30:00Z'), false); // Saturday, 1:30 AM
  assert.equal(isOpenAt('2026-07-11T13:00:00Z'), true); // Saturday, 4 PM
  assert.equal(isOpenAt('2026-07-11T21:00:00Z'), false); // Sunday, midnight
});

test('WhatsApp ordering safely handles unconfigured demo number and formats EN/AR', () => {
  assert.equal(buildWhatsAppUrl('', 'hello'), null);
  assert.equal(buildWhatsAppUrl('000-12', 'hello'), null);
  const orderText = 'طلب & 2\nملاحظات';
  const orderUrl = new URL(buildWhatsAppUrl('+961 70 000 000', orderText));
  assert.equal(orderUrl.searchParams.get('text'), orderText);
  assert.match(
    buildWhatsAppUrl('+961 70 000 000', 'Test Order'),
    /^https:\/\/wa\.me\/96170000000\?text=Test%20Order$/
  );

  const messageAr = buildWhatsAppOrderMessage({
    cartItems: [
      {
        name: { en: 'Hummus', ar: 'حمص' },
        quantity: 2,
        unitPriceCents: 400,
        portionLabel: null,
        extrasLabels: [],
        specialInstructions: '',
      },
    ],
    language: 'ar',
    currency: 'LBP',
    customerName: 'كريم',
  });

  assert.match(messageAr, /حمص/);
  assert.match(messageAr, /720,000 ل\.ل\./);
  assert.match(messageAr, /كريم/);
  assert.equal(sanitizePlainText('hello\n\tworld'), 'hello world');
});

test('Basic and Smart package presets toggle features cleanly', () => {
  const basic = resolveFeatures('basic');
  assert.equal(basic.enableSearch, false);
  assert.equal(basic.enablePopularAndOffers, false);
  assert.equal(basic.enableCustomization, false);
  assert.equal(basic.enableCart, false);
  assert.equal(basic.enableWhatsAppOrdering, false);

  const smart = resolveFeatures('smart');
  assert.equal(smart.enableSearch, true);
  assert.equal(smart.enablePopularAndOffers, true);
  assert.equal(smart.enableCustomization, true);
  assert.equal(smart.enableCart, true);
  assert.equal(smart.enableWhatsAppOrdering, true);
});

test('interface translation keys match in English and Arabic', () => {
  assert.deepEqual(Object.keys(translations.en).sort(), Object.keys(translations.ar).sort());
  for (const section of Object.keys(translations.en)) {
    assert.deepEqual(Object.keys(translations.en[section]).sort(), Object.keys(translations.ar[section]).sort(), section);
  }
});

function assertBilingual(value, label) {
  for (const language of ['en', 'ar']) {
    assert.ok(typeof value?.[language] === 'string' && value[language].trim(), `${label}.${language}`);
  }
}

function assertUniqueIds(items, label) {
  assert.ok(Array.isArray(items), `${label} must be an array`);
  for (const item of items) {
    assert.ok(typeof item.id === 'string' && item.id.trim(), `Missing ID in ${label}`);
  }
  assert.equal(new Set(items.map((item) => item.id)).size, items.length, `Duplicate ID in ${label}`);
}

function assertPrice(priceCents, label) {
  assert.ok(Number.isSafeInteger(priceCents) && priceCents >= 0, `Invalid price in ${label}`);
}

test('configured restaurant and catalog are valid and render without demo-specific assumptions', async () => {
  const { createServer } = await import('vite');
  const { createElement } = await import('react');
  const { renderToString } = await import('react-dom/server');
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'silent',
  });

  try {
    const { menuItems } = await vite.ssrLoadModule('/src/data/menu.js');
    const { categories } = await vite.ssrLoadModule('/src/data/categories.js');
    const { currencyConfig } = await vite.ssrLoadModule('/src/config/currency.js');
    assert.match(restaurantConfig.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assertBilingual(restaurantConfig.name, 'Restaurant name');
    assert.doesNotThrow(() => new Intl.DateTimeFormat('en', { timeZone: restaurantConfig.timezone }));
    assert.ok(currencyConfig.supportedCurrencies.includes(currencyConfig.defaultCurrency));
    assert.ok(Number.isFinite(currencyConfig.lbpRate) && currencyConfig.lbpRate > 0);

    for (const [day, rule] of Object.entries(restaurantConfig.openingHours.rulesByDay)) {
      assert.match(day, /^[0-6]$/);
      const { openHour, openMinute = 0, closeHour, closeMinute = 0 } = rule;
      for (const [value, maximum] of [[openHour, 23], [closeHour, 24], [openMinute, 59], [closeMinute, 59]]) {
        assert.ok(Number.isInteger(value) && value >= 0 && value <= maximum, `Invalid opening hours on day ${day}`);
      }
      assert.ok(closeHour !== 24 || closeMinute === 0, 'Midnight closing uses 24:00');
      assert.notEqual(openHour * 60 + openMinute, closeHour * 60 + closeMinute);
    }

    assertUniqueIds(categories, 'categories');
    assertUniqueIds(menuItems, 'dishes');
    const categoryIds = new Set(categories.map(({ id }) => id));
    for (const category of categories) assertBilingual(category.name, category.id);

    for (const item of menuItems) {
      assert.ok(categoryIds.has(item.categoryId), `Invalid category on ${item.id}`);
      assertBilingual(item.name, `${item.id} name`);
      assertBilingual(item.description, `${item.id} description`);
      if (item.image) assertBilingual(item.imageAlt, `${item.id} image alt`);
      for (const [group, options] of Object.entries({ portions: item.portions ?? [], extras: item.extras ?? [] })) {
        assertUniqueIds(options, `${item.id} ${group}`);
        for (const option of options) {
          assertBilingual(option.label, option.id);
          assertPrice(option.priceCents, option.id);
        }
      }
      if (!item.portions?.length || item.priceCents !== undefined) {
        assertPrice(item.priceCents, item.id);
      }

      for (const flag of ['isPopular', 'isFeatured', 'isSpecialOffer']) {
        if (item[flag] !== undefined) assert.equal(typeof item[flag], 'boolean', `${item.id}.${flag}`);
      }
    }
    assert.ok(menuItems.filter((item) => item.isSpecialOffer).length <= 1, 'Only one featured offer is supported');

    const { default: App } = await vite.ssrLoadModule('/src/App.jsx');
    const html = renderToString(createElement(App));
    assert.match(html, /id="menu"/);
    assert.match(html, /id="menu-results"/);
    const { restaurantConfig: renderedRestaurant } = await vite.ssrLoadModule('/src/config/restaurant.js');
    assert.ok(html.includes(renderedRestaurant.logo));
    assert.ok(html.includes(renderedRestaurant.heroImage));
  } finally {
    await vite.close();
  }
});

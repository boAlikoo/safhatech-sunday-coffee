# Customize Sunday Coffee

Duplicate this standalone `Source-Code` directory for a café, excluding dependencies and build output. The master is a separate product.

| File | Editable content |
| --- | --- |
| `src/config/restaurant.js` | Unique restaurant ID, translated name, tagline, description, highlights, location, logo and hero paths, timezone, hours, contact, demo mode and credit |
| `src/config/theme.js` | Brand and utility color tokens and font families. Keep the inherited token names |
| `src/config/features.js` | Select `smart` or `basic` using `activePackage` |
| `src/config/currency.js` | USD-to-LBP exchange rate |
| `src/data/categories.js` | Stable IDs, supported Lucide icon names, and bilingual names |
| `src/data/menu.js` | Catalog, integer-cent prices, images, translations, sizes, extras and merchandising |
| `src/data/translations.js` | English and Arabic interface text |
| `src/sunday.css` | Sunday Coffee layout and local font declarations |
| `src/assets/images/`, `public/fonts/` | Product and hero WebP, mark and licensed font files |
| `index.html`, `public/favicon.svg` | Page metadata and favicon |

Set a fresh `restaurantConfig.id` before client use. Cart, language, and currency preferences are scoped to that ID. Weekday index `0` is Sunday. A rule such as `{ openHour: 7, openMinute: 0, closeHour: 22, closeMinute: 0 }` opens at 7 AM and closes at 10 PM in the configured timezone. Displayed hours and the status indicator use the same schedule.

A menu item needs a unique `id`, valid `categoryId`, bilingual `name` and `description`, a local image URL and bilingual `imageAlt`. `priceCents: 450` is USD 4.50. A portion’s `priceCents` is its full price. An extra’s `priceCents` is its surcharge. For example, a large size of 550 plus a shot of 75 is USD 6.25 per drink. The checkout reuses the same pricing functions as the menu. For milk alternatives, keep the existing IDs `oat-milk` and `almond-milk` to preserve the one-milk selection behavior. Each item can also carry free-text preparation notes through the order preview.

Use `isPopular` for the popular strip and `isSpecialOffer` for the featured offer. Use a single special offer at a time. Place new optimized photos under `src/assets/images/` and reference them with a static `new URL('../assets/images/item.webp', import.meta.url).href` expression.

Basic keeps browsing, categories, language, currency and café information. Smart adds search, popular items and offers, item customization, a persistent cart and WhatsApp order review. Keep `isDemo: true` and every contact field blank for public demo copies. For a live café, verify each destination, enter the approved international WhatsApp number and set `isDemo: false`. The order preview is local until the guest explicitly continues to WhatsApp. Any new number or URL is public in the built client.

Shared utility and cart files should usually stay intact. Run the general and demo tests, lint and build after changes. Adapt demo-specific assertions for customer data. Check phone and desktop layouts in both languages and verify the checkout preview with the selected currency.

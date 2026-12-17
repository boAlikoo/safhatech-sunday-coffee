import { currencyConfig } from '../config/currency.js';

/**
 * Converts integer USD cents to Lebanese Pounds using the configured rate.
 * Integer multiplication avoids IEEE-754 floating-point drift.
 */
export function convertCentsToLbp(cents, lbpRate = currencyConfig.lbpRate) {
  const safeCents = Number.isFinite(cents) ? Math.round(cents) : 0;
  return Math.round((safeCents * lbpRate) / 100);
}

/**
 * Formats integer USD cents for display in either USD or LBP.
 */
export function formatPrice(
  cents,
  currency = currencyConfig.defaultCurrency,
  language = 'en',
  lbpRate = currencyConfig.lbpRate
) {
  const safeCents = Number.isFinite(cents) ? Math.round(cents) : 0;

  if (currency === 'LBP') {
    const lbpAmount = convertCentsToLbp(safeCents, lbpRate);
    const formattedNumber = new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 0,
    }).format(lbpAmount);
    return language === 'ar' ? `${formattedNumber} ل.ل.` : `${formattedNumber} LBP`;
  }

  const usdAmount = safeCents / 100;
  return `$${usdAmount.toFixed(2)}`;
}

/**
 * Calculates unit price in integer cents for a menu item + selected portion + selected extras.
 */
export function calculateUnitPriceCents(item, selectedPortionId = null, selectedExtraIds = []) {
  if (!item) return 0;

  let baseCents = item.priceCents;
  if (Array.isArray(item.portions) && item.portions.length > 0) {
    const matchedPortion =
      item.portions.find((portion) => portion.id === selectedPortionId) || item.portions[0];
    baseCents = matchedPortion.priceCents;
  }

  const extrasMap = new Map(
    (item.extras || []).map((extra) => [extra.id, extra.priceCents])
  );

  let extrasCents = 0;
  if (Array.isArray(selectedExtraIds)) {
    for (const extraId of selectedExtraIds) {
      extrasCents += extrasMap.get(extraId) || 0;
    }
  }

  return baseCents + extrasCents;
}

/**
 * Calculates line item total in integer cents.
 */
export function calculateLineTotalCents(unitPriceCents, quantity) {
  const safeQty = Math.max(1, Math.floor(Number(quantity) || 1));
  return Math.round(unitPriceCents) * safeQty;
}

/**
 * Calculates cart subtotal in integer cents.
 */
export function calculateCartSubtotalCents(cartItems) {
  if (!Array.isArray(cartItems)) return 0;
  return cartItems.reduce(
    (sum, entry) => sum + calculateLineTotalCents(entry.unitPriceCents, entry.quantity),
    0
  );
}

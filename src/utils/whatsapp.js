import { calculateCartSubtotalCents, calculateLineTotalCents, formatPrice } from './currency.js';
import { restaurantConfig } from '../config/restaurant.js';
import { currencyConfig } from '../config/currency.js';

/**
 * Sanitizes customer-entered text so control characters cannot break formatting.
 */
export function sanitizePlainText(value, maxLength = 240) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLength);
}

/**
 * Builds a clean, human-readable WhatsApp order request message in EN or AR.
 */
export function buildWhatsAppOrderMessage({
  cartItems = [],
  language = 'en',
  currency = currencyConfig.defaultCurrency,
  customerName = '',
  orderNotes = '',
  restaurantName = restaurantConfig.name,
  lbpRate = currencyConfig.lbpRate,
}) {
  const isArabic = language === 'ar';
  const cleanName = sanitizePlainText(customerName, 80);
  const cleanNotes = sanitizePlainText(orderNotes, 300);
  const subtotalCents = calculateCartSubtotalCents(cartItems);

  const lines = [];

  if (isArabic) {
    lines.push(`مرحباً ${restaurantName.ar}، أود إرسال طلب جديد:`);
    if (cleanName) {
      lines.push(`الاسم: ${cleanName}`);
    }
    lines.push('');
    lines.push('تفاصيل الطلب:');
  } else {
    lines.push(`Hello ${restaurantName.en}, I would like to request a new order:`);
    if (cleanName) {
      lines.push(`Customer Name: ${cleanName}`);
    }
    lines.push('');
    lines.push('Order Items:');
  }

  cartItems.forEach((entry, index) => {
    const itemName = isArabic ? entry.name.ar : entry.name.en;
    const lineTotal = formatPrice(
      calculateLineTotalCents(entry.unitPriceCents, entry.quantity),
      currency,
      language,
      lbpRate
    );
    lines.push(`${index + 1}. ${entry.quantity}x ${itemName} — ${lineTotal}`);

    if (entry.portionLabel) {
      const portionText = isArabic ? entry.portionLabel.ar : entry.portionLabel.en;
      lines.push(isArabic ? `   • الحجم: ${portionText}` : `   • Portion: ${portionText}`);
    }

    if (Array.isArray(entry.extrasLabels) && entry.extrasLabels.length > 0) {
      const extrasJoined = entry.extrasLabels
        .map((extra) => (isArabic ? extra.ar : extra.en))
        .join(isArabic ? '، ' : ', ');
      lines.push(isArabic ? `   • إضافات: ${extrasJoined}` : `   • Extras: ${extrasJoined}`);
    }

    const instructions = sanitizePlainText(entry.specialInstructions, 200);
    if (instructions) {
      lines.push(
        isArabic
          ? `   • ملاحظات: ${instructions}`
          : `   • Notes: ${instructions}`
      );
    }
  });

  const formattedTotal = formatPrice(subtotalCents, currency, language, lbpRate);
  lines.push('');
  lines.push(isArabic ? `الإجمالي التقديري: ${formattedTotal}` : `Estimated Total: ${formattedTotal}`);

  if (currency === 'LBP') {
    const usdReference = formatPrice(subtotalCents, 'USD', language, lbpRate);
    lines.push(isArabic ? `(ما يعادل: ${usdReference})` : `(USD equivalent: ${usdReference})`);
  }

  if (cleanNotes) {
    lines.push('');
    lines.push(isArabic ? `ملاحظات عامة: ${cleanNotes}` : `Order Notes: ${cleanNotes}`);
  }

  lines.push('');
  lines.push(
    isArabic
      ? 'يرجى تأكيد توفر الأصناف والتفاصيل النهائية. شكراً لكم.'
      : 'Please confirm item availability and final details. Thank you.'
  );

  return lines.join('\n');
}

/**
 * Generates a URL-encoded WhatsApp click-to-chat link when a phone number is configured.
 * Returns null if whatsappNumber is blank/unconfigured (demo mode).
 */
export function buildWhatsAppUrl(whatsappNumber, message = '') {
  const digitsOnly = typeof whatsappNumber === 'string' ? whatsappNumber.replace(/\D/g, '') : '';
  if (!/^[1-9]\d{6,14}$/.test(digitsOnly)) return null;
  const baseUrl = `https://wa.me/${digitsOnly}`;
  return message ? `${baseUrl}?text=${encodeURIComponent(message.replace(/[\uD800-\uDFFF]/gu, '\uFFFD'))}` : baseUrl;
}

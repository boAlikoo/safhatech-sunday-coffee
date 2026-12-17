import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  MessageCircle,
  X,
} from 'lucide-react';
import { useAccessibleModal } from '../hooks/useAccessibleModal.js';
import {
  calculateCartSubtotalCents,
  calculateLineTotalCents,
  formatPrice,
} from '../utils/currency.js';
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from '../utils/whatsapp.js';

/**
 * Order review & WhatsApp submission interface.
 * Shows a copyable order preview in demo mode or when ordering is unavailable.
 */
export function WhatsAppOrderModal({
  isOpen,
  cartItems,
  language,
  currency,
  lbpRate,
  restaurant,
  onBackToCart,
  onClose,
  t,
}) {
  const modalRef = useRef(null);
  const [customerName, setCustomerName] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [copied, setCopied] = useState(null);

  useAccessibleModal(isOpen, modalRef, onClose);

  if (!isOpen) return null;

  const subtotalCents = calculateCartSubtotalCents(cartItems);
  const message = buildWhatsAppOrderMessage({
    cartItems,
    language,
    currency,
    customerName,
    orderNotes,
    restaurantName: restaurant.name,
    lbpRate,
  });

  const whatsappUrl = restaurant.isDemo
    ? null
    : buildWhatsAppUrl(restaurant.contact.whatsappNumber, message);
  const BackIcon = language === 'ar' ? ArrowRight : ArrowLeft;

  async function handleCopyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(message);
    } catch {
      setCopied('error');
    }
  }

  const wasCopied = copied === message;
  const CopyIcon = wasCopied ? Check : Copy;
  const copyButton = (
    <button
      type="button"
      onClick={handleCopyMessage}
      className={whatsappUrl
        ? 'inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-input-border bg-white text-xs font-semibold text-forest cursor-pointer'
        : 'flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-forest text-ivory text-sm font-semibold cursor-pointer'}
    >
      <CopyIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{wasCopied ? t.checkout.copied : t.checkout.copyMessage}</span>
    </button>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="whatsapp-modal-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="w-full sm:max-w-xl max-h-[94dvh] bg-surface rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-outline"
      >
        {/* Header */}
        <div className="bg-forest text-white px-5 py-4 flex items-center justify-between gap-3 border-b border-gold/30">
          <div>
            <h2 id="whatsapp-modal-title" className="text-lg font-bold">
              {t.checkout.title}
            </h2>
            <p className="text-xs text-ivory/80 mt-0.5">{t.checkout.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.checkout.closeCheckout}
            className="p-1.5 rounded-lg text-ivory hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-5">
          {/* Itemized Summary */}
          <div className="bg-white border border-border rounded-xl p-4 space-y-2.5">
            <h3 className="text-sm font-bold text-forest border-b border-divider pb-2">
              {t.checkout.itemsSummary}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              {cartItems.map((entry) => (
                <li key={entry.signature} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-semibold text-forest">
                      {entry.quantity}× {language === 'ar' ? entry.name.ar : entry.name.en}
                    </span>
                    {(entry.portionLabel || entry.extrasLabels?.length > 0) && (
                      <p className="text-xs text-body-muted">
                        {entry.portionLabel &&
                          (language === 'ar' ? entry.portionLabel.ar : entry.portionLabel.en)}
                        {entry.portionLabel && entry.extrasLabels?.length > 0 ? ' • ' : ''}
                        {entry.extrasLabels
                          ?.map((extra) => (language === 'ar' ? extra.ar : extra.en))
                          .join(language === 'ar' ? '، ' : ', ')}
                      </p>
                    )}
                    {entry.specialInstructions && (
                      <p className="text-xs text-note break-words">
                        {t.cart.noteLabel}: {entry.specialInstructions}
                      </p>
                    )}
                  </div>
                  <span className="font-semibold text-forest shrink-0">
                    {formatPrice(
                      calculateLineTotalCents(entry.unitPriceCents, entry.quantity),
                      currency,
                      language,
                      lbpRate
                    )}
                  </span>
                </li>
              ))}
            </ul>
            <div className="pt-2.5 border-t border-divider flex items-center justify-between text-base font-bold text-forest">
              <span>{t.cart.total}</span>
              <span>{formatPrice(subtotalCents, currency, language, lbpRate)}</span>
            </div>
          </div>

          {!whatsappUrl && (
            <p className="text-xs text-body-muted leading-relaxed">{restaurant.isDemo ? t.checkout.fictionalRestaurantNotice : t.checkout.orderingUnavailable}</p>
          )}

          {/* Optional Customer Name & Notes */}
          <div className="grid grid-cols-1 gap-3.5">
            <div>
              <label
                htmlFor="checkout-customer-name"
                className="block text-xs font-semibold text-forest mb-1"
              >
                {t.checkout.customerNameLabel}
              </label>
              <input
                id="checkout-customer-name"
                type="text"
                maxLength={80}
                value={customerName}
                onChange={(event) => { setCustomerName(event.target.value); setCopied(null); }}
                placeholder={t.checkout.customerNamePlaceholder}
                className="w-full rounded-xl border border-input-border bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-placeholder focus:border-forest focus:outline-none focus:ring-2 focus:ring-gold/50"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-order-notes"
                className="block text-xs font-semibold text-forest mb-1"
              >
                {t.checkout.orderNotesLabel}
              </label>
              <textarea
                id="checkout-order-notes"
                rows={2}
                maxLength={300}
                value={orderNotes}
                onChange={(event) => { setOrderNotes(event.target.value); setCopied(null); }}
                placeholder={t.checkout.orderNotesPlaceholder}
                className="w-full rounded-xl border border-input-border bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-placeholder focus:border-forest focus:outline-none focus:ring-2 focus:ring-gold/50 resize-none"
              />
            </div>
          </div>

          {/* Message Preview + Copy */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-forest">
                {t.checkout.messagePreviewLabel}
              </span>
              {whatsappUrl && copyButton}
            </div>
            <pre className="bg-white border border-border rounded-xl p-3.5 text-xs text-charcoal whitespace-pre-wrap [font-family:inherit] leading-relaxed wrap-anywhere">
              {message}
            </pre>
          </div>

          {whatsappUrl && (
            <p className="text-xs text-body-muted leading-relaxed">{t.checkout.disclaimer}</p>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-3 sm:p-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white border-t border-border">
          <p role="status" className={copied === 'error' ? 'mb-2 text-xs text-rose-800' : 'sr-only'}>
            {wasCopied && t.checkout.copied}
            {copied === 'error' && t.checkout.copyError}
          </p>
          <div className="flex flex-wrap items-stretch gap-2">
            {!whatsappUrl && copyButton}
            <button
              type="button"
              onClick={onBackToCart}
              className="grow inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-input-border text-sm font-semibold text-forest hover:bg-surface cursor-pointer"
            >
              <BackIcon className="w-4 h-4" aria-hidden="true" />
              <span>{t.checkout.backToCart}</span>
            </button>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-whatsapp hover:bg-whatsapp-hover text-white text-sm font-semibold transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{t.checkout.sendWhatsApp}</span>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

import { useRef, useState } from 'react';
import {
  Edit3,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { DishImage } from './DishImage.jsx';
import { useAccessibleModal } from '../hooks/useAccessibleModal.js';
import {
  calculateCartSubtotalCents,
  calculateLineTotalCents,
  formatPrice,
} from '../utils/currency.js';

/**
 * Slide-over shopping cart drawer supporting quantity adjustments, editing customizations,
 * removing entries, and clearing the cart with explicit confirmation.
 */
export function CartDrawer({
  cartItems,
  language,
  currency,
  lbpRate,
  enableWhatsAppOrdering,
  onUpdateQuantity,
  onEditItem,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  onClose,
  t,
}) {
  const drawerRef = useRef(null);
  const [confirmingClear, setConfirmingClear] = useState(false);

  useAccessibleModal(true, drawerRef, onClose);

  const totalCount = cartItems.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotalCents = calculateCartSubtotalCents(cartItems);

  function handleConfirmClear() {
    onClearCart();
    setConfirmingClear(false);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-md h-dvh bg-surface shadow-2xl flex flex-col border-s border-outline"
      >
        {/* Header */}
        <div className="bg-forest text-white px-5 py-4 flex items-center justify-between gap-3 border-b border-gold/30">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-gold" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="text-lg font-bold">
              {t.cart.title} ({totalCount})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {cartItems.length > 0 && !confirmingClear && (
              <button
                type="button"
                onClick={() => setConfirmingClear(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-rose-200 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.cart.clearCart}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              data-initial-focus
              aria-label={t.cart.closeCart}
              className="p-1.5 rounded-lg text-ivory hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Clear Cart Confirmation Banner */}
        {confirmingClear && (
          <div className="bg-rose-50 border-b border-rose-200 px-5 py-3 flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-rose-900">
              {t.cart.clearConfirmTitle}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="px-2.5 py-1 rounded-lg border border-rose-300 text-xs font-medium text-rose-900 bg-white cursor-pointer"
              >
                {t.cart.clearConfirmNo}
              </button>
              <button
                type="button"
                onClick={handleConfirmClear}
                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                {t.cart.clearConfirmYes}
              </button>
            </div>
          </div>
        )}

        {/* Body */}
        {cartItems.length === 0 ? (
          <div className="flex-1 overflow-y-auto flex flex-col items-center justify-center-safe text-center p-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-white border border-border flex items-center justify-center">
              <ShoppingBag className="w-7 h-7 text-gold" aria-hidden="true" />
            </div>
            <div className="space-y-1.5 max-w-xs">
              <h3 className="text-xl font-bold text-forest">{t.cart.emptyTitle}</h3>
              <p className="text-sm text-body-muted">{t.cart.emptyDescription}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-ivory text-sm font-semibold cursor-pointer"
            >
              {t.cart.browseMenu}
            </button>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-3">
              {cartItems.map((entry) => {
                const title = language === 'ar' ? entry.name.ar : entry.name.en;
                const secondaryTitle = language === 'ar' ? entry.name.en : entry.name.ar;
                const lineTotalCents = calculateLineTotalCents(
                  entry.unitPriceCents,
                  entry.quantity
                );

                return (
                  <article
                    key={entry.signature}
                    className="bg-white border border-border rounded-xl p-3.5 shadow-xs space-y-2.5"
                  >
                    <div className="flex gap-3">
                      <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-border">
                        <DishImage
                          src={entry.image}
                          alt={entry.imageAlt?.[language] || title}
                          dishName={title}
                          compact
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-semibold text-sm text-forest wrap-anywhere">
                              {title}
                            </h3>
                            <p className="text-xs text-secondary wrap-anywhere">{secondaryTitle}</p>
                          </div>
                          <span className="font-bold text-sm text-forest shrink-0">
                            {formatPrice(lineTotalCents, currency, language, lbpRate)}
                          </span>
                        </div>

                        {(entry.portionLabel ||
                          (entry.extrasLabels && entry.extrasLabels.length > 0)) && (
                          <p className="text-xs text-body-muted mt-1">
                            {entry.portionLabel &&
                              (language === 'ar'
                                ? entry.portionLabel.ar
                                : entry.portionLabel.en)}
                            {entry.portionLabel && entry.extrasLabels?.length > 0 ? ' • ' : ''}
                            {entry.extrasLabels
                              ?.map((extra) => (language === 'ar' ? extra.ar : extra.en))
                              .join(language === 'ar' ? '، ' : ', ')}
                          </p>
                        )}

                        {entry.specialInstructions && (
                          <p className="text-xs text-note bg-surface rounded-md px-2 py-1 mt-1.5 break-words">
                            <span className="font-semibold">{t.cart.noteLabel}: </span>
                            {entry.specialInstructions}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-divider">
                      <div className="inline-flex items-center border border-input-border rounded-lg bg-surface">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(entry.signature, entry.quantity - 1)
                          }
                          aria-label={`${t.product.decreaseQuantity}: ${title}`}
                          className="p-1.5 text-forest hover:bg-white rounded-s-lg cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-forest">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(entry.signature, entry.quantity + 1)
                          }
                          aria-label={`${t.product.increaseQuantity}: ${title}`}
                          className="p-1.5 text-forest hover:bg-white rounded-e-lg cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditItem(entry)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-forest hover:bg-ivory cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-gold-ink" aria-hidden="true" />
                          <span>{t.cart.edit}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(entry.signature)}
                          aria-label={`${t.cart.remove} ${title}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.cart.remove}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Totals & Checkout CTA */}
            <div className="shrink-0 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] bg-white border-t border-border space-y-3">
              <div className="flex items-center justify-between text-sm text-body-muted">
                <span>{t.cart.subtotal}</span>
                <span>{formatPrice(subtotalCents, currency, language, lbpRate)}</span>
              </div>
              <div className="flex items-center justify-between text-lg font-bold text-forest pt-2 border-t border-divider">
                <span>{t.cart.total}</span>
                <span>{formatPrice(subtotalCents, currency, language, lbpRate)}</span>
              </div>
              {currency === 'LBP' && (
                <p className="text-[11px] text-muted">
                  {t.cart.currencyNote} ({formatPrice(subtotalCents, 'USD', language, lbpRate)})
                </p>
              )}

              {enableWhatsAppOrdering && (
                <button
                  type="button"
                  onClick={onProceedToCheckout}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-whatsapp hover:bg-whatsapp-hover text-white font-semibold text-sm transition-colors cursor-pointer shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{t.cart.orderViaWhatsApp}</span>
                </button>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

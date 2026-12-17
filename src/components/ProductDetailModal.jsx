import { useRef, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { DishImage } from './DishImage.jsx';
import { useAccessibleModal } from '../hooks/useAccessibleModal.js';
import {
  calculateLineTotalCents,
  calculateUnitPriceCents,
  formatPrice,
} from '../utils/currency.js';
import { sanitizePlainText } from '../utils/whatsapp.js';

/**
 * Product detail & customization modal (bottom sheet on mobile, centered dialog on desktop).
 * Only displays portion/extras controls when configured for the selected dish.
 */
export function ProductDetailModal({
  item,
  editingCartEntry,
  language,
  currency,
  lbpRate,
  enableCart,
  onSaveToCart,
  onClose,
  t,
}) {
  const modalRef = useRef(null);
  useAccessibleModal(Boolean(item), modalRef, onClose);

  const initialPortionId =
    editingCartEntry?.portionId ||
    (Array.isArray(item?.portions) && item.portions.length > 0 ? item.portions[0].id : null);

  const [selectedPortionId, setSelectedPortionId] = useState(initialPortionId);
  const [selectedExtraIds, setSelectedExtraIds] = useState(
    () => editingCartEntry?.extraIds || []
  );
  const [specialInstructions, setSpecialInstructions] = useState(
    () => editingCartEntry?.specialInstructions || ''
  );
  const [quantity, setQuantity] = useState(() => editingCartEntry?.quantity || 1);

  if (!item) return null;

  const hasPortions = Array.isArray(item.portions) && item.portions.length > 0;
  const hasExtras = Array.isArray(item.extras) && item.extras.length > 0;

  const unitPriceCents = calculateUnitPriceCents(item, selectedPortionId, selectedExtraIds);
  const totalPriceCents = calculateLineTotalCents(unitPriceCents, quantity);

  const title = language === 'ar' ? item.name.ar : item.name.en;
  const secondaryTitle = language === 'ar' ? item.name.en : item.name.ar;
  const description = language === 'ar' ? item.description.ar : item.description.en;

  function toggleExtra(extraId) {
    // Milk alternatives replace each other. Other extras remain independent.
    const milkAlternatives = ['oat-milk', 'almond-milk'];
    setSelectedExtraIds((previous) => {
      if (previous.includes(extraId)) return previous.filter((id) => id !== extraId);
      const remaining = milkAlternatives.includes(extraId)
        ? previous.filter((id) => !milkAlternatives.includes(id))
        : previous;
      return [...remaining, extraId];
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSaveToCart({
      item,
      portionId: selectedPortionId,
      extraIds: selectedExtraIds,
      specialInstructions: sanitizePlainText(specialInstructions, 200),
      quantity,
      replacingSignature: editingCartEntry?.signature || null,
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="relative w-full sm:max-w-lg max-h-[94dvh] bg-surface rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-outline"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.product.closeDetails}
          className="absolute z-10 top-3 end-3 w-9 h-9 rounded-full bg-forest/85 hover:bg-forest text-white flex items-center justify-center shadow-md cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Scrollable Body */}
        <form onSubmit={handleSubmit} className="min-h-0 flex flex-col">
          <div className="min-h-0 overflow-y-auto overscroll-contain">
            <div className="h-[min(28dvh,13rem)] sm:h-56 w-full bg-forest">
              <DishImage
                src={item.image}
                alt={item.imageAlt?.[language] || title}
                categoryId={item.categoryId}
                dishName={title}
                fallbackLabel={t.emptyStates.imageUnavailable}
              />
            </div>
            <div className="p-4 sm:p-6 space-y-4">
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div>
                  <h2
                    id="product-modal-title"
                    className={`text-2xl font-bold text-forest ${
                      language === 'ar' ? 'font-heading-ar' : 'font-heading-en'
                    }`}
                  >
                    {title}
                  </h2>
                  <p className="text-sm text-muted">{secondaryTitle}</p>
                </div>
                <span className="text-lg font-bold text-forest shrink-0">
                  {formatPrice(unitPriceCents, currency, language, lbpRate)}
                </span>
              </div>

              <p className="text-sm text-body-ink leading-relaxed">{description}</p>

              {/* Portion Selection (only rendered when configured) */}
              {hasPortions && (
                <fieldset className="space-y-2.5">
                  <legend className="text-sm font-semibold text-forest">
                    {t.product.portionTitle}
                    <span className="ms-2 px-2 py-0.5 rounded bg-forest/10 text-forest text-[11px] font-semibold">
                      {t.product.required}
                    </span>
                  </legend>

                  <div className="grid grid-cols-2 gap-2.5">
                    {item.portions.map((portion) => {
                      const isSelected = selectedPortionId === portion.id;
                      return (
                        <button
                          key={portion.id}
                          type="button"
                          onClick={() => setSelectedPortionId(portion.id)}
                          aria-pressed={isSelected}
                          className={`p-3 rounded-xl border text-start transition-all cursor-pointer flex items-center justify-between gap-2 ${
                            isSelected
                              ? 'bg-forest text-white border-forest shadow-xs'
                              : 'bg-white text-charcoal border-input-border hover:border-gold'
                          }`}
                        >
                          <div>
                            <div className="text-sm font-semibold">
                              {language === 'ar' ? portion.label.ar : portion.label.en}
                            </div>
                            <div
                              className={`text-xs mt-0.5 ${
                                isSelected ? 'text-gold' : 'text-body-muted'
                              }`}
                            >
                              {formatPrice(portion.priceCents, currency, language, lbpRate)}
                            </div>
                          </div>
                          {isSelected && (
                            <Check className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {/* Optional Extras (only rendered when configured) */}
              {hasExtras && (
                <fieldset className="space-y-2.5">
                  <legend className="text-sm font-semibold text-forest">
                    {t.product.extrasTitle}
                  </legend>

                  <div className="space-y-2">
                    {item.extras.map((extra) => {
                      const isChecked = selectedExtraIds.includes(extra.id);
                      return (
                        <label
                          key={extra.id}
                          className={`flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                            isChecked
                              ? 'bg-white border-forest ring-1 ring-forest'
                              : 'bg-white border-input-border hover:border-gold'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleExtra(extra.id)}
                              className="w-4 h-4 accent-forest rounded"
                            />
                            <span className="text-sm font-medium text-charcoal">
                              {language === 'ar' ? extra.label.ar : extra.label.en}
                            </span>
                          </span>
                          <span className="text-xs font-semibold text-forest">
                            +{formatPrice(extra.priceCents, currency, language, lbpRate)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              {/* Special Instructions */}
              {enableCart && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="special-instructions"
                    className="block text-sm font-semibold text-forest"
                  >
                    {t.product.instructionsTitle}
                  </label>
                  <textarea
                    id="special-instructions"
                    rows={2}
                    maxLength={200}
                    value={specialInstructions}
                    onChange={(event) => setSpecialInstructions(event.target.value)}
                    placeholder={t.product.instructionsPlaceholder}
                    className="w-full rounded-xl border border-input-border bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-placeholder focus:border-forest focus:outline-none focus:ring-2 focus:ring-gold/50 resize-none"
                  />
                </div>
              )}
            </div>

            {/* Sticky Bottom Footer */}
          </div>
          {enableCart && (
            <div className="shrink-0 p-3 sm:p-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white border-t border-border flex items-center gap-3">
              <div
                className="inline-flex items-center border border-input-border rounded-xl bg-surface"
                aria-label={t.product.quantity}
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label={t.product.decreaseQuantity}
                  className="p-2.5 text-forest disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="w-8 text-center text-sm font-bold text-forest">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label={t.product.increaseQuantity}
                  className="p-2.5 text-forest cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="submit"
                className="flex-1 inline-flex flex-wrap items-center justify-between gap-1 px-3 py-3 rounded-xl bg-forest hover:bg-forest-hover text-ivory text-sm font-semibold transition-colors cursor-pointer shadow-sm"
              >
                <span>
                  {editingCartEntry ? t.product.updateItem : t.product.addToCart}
                </span>
                <span className="text-gold font-bold">
                  {formatPrice(totalPriceCents, currency, language, lbpRate)}
                </span>
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

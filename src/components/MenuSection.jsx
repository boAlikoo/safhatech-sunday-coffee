import { SearchX } from 'lucide-react';
import { MenuItemCard } from './MenuItemCard.jsx';

/**
 * Renders filtered or category-grouped menu items plus an empty search state.
 */
export function MenuSection({
  categories,
  filteredItems,
  selectedCategoryId,
  language,
  currency,
  lbpRate,
  features,
  onSelectDish,
  onQuickAdd,
  onResetFilters,
  t,
}) {
  if (filteredItems.length === 0) {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white border border-border rounded-2xl p-8 sm:p-12 text-center max-w-lg mx-auto space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-full bg-ivory text-forest flex items-center justify-center mx-auto">
            <SearchX className="w-6 h-6 text-gold-ink" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-forest" role="status">{t.emptyStates.noResultsTitle}</h2>
          <p className="text-sm text-body-muted">{t.emptyStates.noResultsDescription}</p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-forest hover:bg-forest-hover text-ivory text-sm font-semibold transition-colors cursor-pointer"
          >
            {t.emptyStates.resetFilters}
          </button>
        </div>
      </section>
    );
  }

  const category = categories.find((item) => item.id === selectedCategoryId);

  return (
    <section
      id="menu-grid"
      className="coffee-shell py-4 sm:py-6 space-y-5 sm:space-y-7"
    >
      <div className="pb-3 sc-reveal">
        <h2
          className={`coffee-section-heading coffee-squiggle ${
            language === 'ar' ? 'font-heading-ar' : 'font-heading-en'
          }`}
        >
          {category?.name[language] ?? t.sections.menuHeading}
        </h2>
      </div>

      <div className="coffee-products-grid">
        {filteredItems.map((item, index) => (
          <MenuItemCard key={item.id} {...{ item, index, language, currency, lbpRate, features, onSelectDish, onQuickAdd, t }} />
        ))}
      </div>
    </section>
  );
}

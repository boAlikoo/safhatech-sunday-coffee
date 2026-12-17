import {
  Coffee,
  Croissant,
  CakeSlice,
  CupSoda,
  Flame,
  LayoutGrid,
  Leaf,
  Salad,
  Sandwich,
  Search,
  Utensils,
  UtensilsCrossed,
  X,
} from 'lucide-react';

const ICON_MAP = {
  Coffee,
  Croissant,
  Salad,
  Flame,
  Leaf,
  Utensils,
  UtensilsCrossed,
  Sandwich,
  CakeSlice,
  CupSoda,
};

/**
 * Search bar (Smart package only) and responsive category navigation pills.
 */
export function MenuControls({
  categories,
  selectedCategoryId,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  enableSearch,
  language,
  t,
}) {
  return (
    <section
      id="menu"
      className="menu-controls coffee-controls sticky z-30 border-b border-border"
      aria-label={t.sections.menuHeading}
    >
      <div className="coffee-shell coffee-control-row">
        {/* Search Input (Smart Package Only) */}
        {enableSearch && (
          <div className="coffee-search relative">
            <label htmlFor="menu-search" className="sr-only">
              {t.controls.searchPlaceholder}
            </label>
            <Search
              className="w-4 h-4 text-muted absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="menu-search"
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={t.controls.searchPlaceholder}
              className="w-full bg-white border border-input-border focus:border-forest focus:outline-none focus:ring-2 focus:ring-gold/50 rounded-xl py-2.5 ps-10 pe-10 text-sm text-charcoal placeholder:text-placeholder shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label={t.controls.clearSearch}
                className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 rounded-full text-muted hover:text-forest hover:bg-ivory"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {/* Horizontally Scrollable Category Strip on Mobile, Wrapping on Desktop */}
        <div
          className="coffee-category-strip p-0.5"
          role="group"
          aria-label={t.sections.menuHeading}
        >
          <button
            type="button"
            aria-pressed={selectedCategoryId === 'all'}
            onClick={() => onSelectCategory('all')}
            className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors cursor-pointer shrink-0 ${
              selectedCategoryId === 'all'
                ? 'bg-forest text-white border-forest shadow-xs'
                : 'bg-white text-charcoal border-input-border hover:border-gold'
            }`}
          >
            <LayoutGrid
              className={`w-4 h-4 ${
                selectedCategoryId === 'all' ? 'text-gold' : 'text-forest'
              }`}
              aria-hidden="true"
            />
            <span>{t.controls.allCategories}</span>
          </button>

          {categories.map((category) => {
            const Icon = ICON_MAP[category.icon] || UtensilsCrossed;
            const isSelected = selectedCategoryId === category.id;

            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectCategory(category.id)}
                className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-forest text-white border-forest shadow-xs'
                    : 'bg-white text-charcoal border-input-border hover:border-gold'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${isSelected ? 'text-gold' : 'text-forest'}`}
                  aria-hidden="true"
                />
                <span>{language === 'ar' ? category.name.ar : category.name.en}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

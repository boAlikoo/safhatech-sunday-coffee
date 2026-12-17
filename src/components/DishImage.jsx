import { useState } from 'react';
import {
  CakeSlice,
  Coffee,
  Croissant,
  CupSoda,
  Flame,
  Leaf,
  Salad,
  Sandwich,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import { BrandMark } from './BrandLogo.jsx';

const CATEGORY_ICON_MAP = {
  espresso: Coffee,
  'iced-coffee': CupSoda,
  tea: Leaf,
  bakery: Croissant,
  breakfast: Utensils,
  'cold-mezze': Salad,
  'hot-mezze': Flame,
  salads: Leaf,
  grills: Utensils,
  'main-courses': UtensilsCrossed,
  sandwiches: Sandwich,
  desserts: CakeSlice,
  beverages: CupSoda,
};

/**
 * Renders dish photography with lazy loading and an editorial fallback card
 * whenever an image asset is missing or fails to load.
 */
export function DishImage({
  src,
  alt,
  categoryId,
  dishName,
  fallbackLabel,
  className = 'w-full h-full object-cover',
  compact = false,
}) {
  const [hasError, setHasError] = useState(false);
  const Icon = CATEGORY_ICON_MAP[categoryId] || UtensilsCrossed;

  if (!src || hasError) {
    return (
      <div
        className="w-full h-full bg-forest flex flex-col items-center justify-center text-center p-3 select-none relative overflow-hidden"
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-2 border border-gold/25 rounded-lg pointer-events-none"
          aria-hidden="true"
        />
        {compact ? (
          <Icon className="w-5 h-5 text-gold" aria-hidden="true" />
        ) : (
          <>
            <div className="flex items-center gap-1.5 mb-1.5 text-gold">
              <BrandMark className="w-5 h-5 opacity-80" />
              <Icon className="w-4 h-4 opacity-90" aria-hidden="true" />
            </div>
            <span className="text-ivory text-xs sm:text-sm font-medium line-clamp-1 px-2">
              {dishName}
            </span>
            {fallbackLabel && (
              <span className="text-gold/75 text-[10px] mt-0.5 tracking-wide">
                {fallbackLabel}
              </span>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}

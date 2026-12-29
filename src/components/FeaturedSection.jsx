import { Plus } from 'lucide-react';
import { DishImage } from './DishImage.jsx';
import { calculateUnitPriceCents, formatPrice } from '../utils/currency.js';

export function FeaturedSection({ popularItems, specialOfferItem, language, currency, lbpRate,
  features, onSelectDish, onQuickAdd, t }) {
  const item = specialOfferItem;
  const price = (dish) => formatPrice(calculateUnitPriceCents(dish), currency, language, lbpRate);
  const photo = (dish, className) => <DishImage src={dish.image} alt={dish.imageAlt?.[language] || dish.name[language]}
    categoryId={dish.categoryId} dishName={dish.name[language]} fallbackLabel={t.emptyStates.imageUnavailable} className={className} />;
  return <section className="coffee-shell coffee-featured">
    {popularItems.length > 0 && <div className="coffee-popular">
      <h2 className="coffee-section-heading coffee-squiggle">{t.sections.popularDishes}</h2>
      <div className="coffee-popular-items">{popularItems.map((dish, index) => {
        const content = <>{photo(dish, 'coffee-popular-photo')}
          <span><strong>{dish.name[language]}</strong><bdi>{price(dish)}</bdi></span></>;
        return features.enableCustomization
          ? <button type="button" key={dish.id} className="sc-reveal" style={{ '--i': index }} onClick={() => onSelectDish(dish)}>{content}</button>
          : <div key={dish.id} className="sc-reveal" style={{ '--i': index }}>{content}</div>;
      })}</div>
    </div>}
    {item && <article className="coffee-offer sc-reveal">
      <div className="coffee-offer-copy"><p>{t.sections.specialOfferBadge}</p>
        <h2>{item.name[language]}</h2><div>{item.description[language]}</div></div>
      <div className="coffee-offer-photo">{photo(item, 'h-full w-full object-cover')}</div>
      <div className="coffee-offer-action"><bdi>{price(item)}</bdi>
        {features.enableCart && <button type="button" className="coffee-cta"
          onClick={() => features.enableCustomization ? onSelectDish(item) : onQuickAdd(item)}>
          {t.product.addToCart}<Plus size={18} aria-hidden="true" />
        </button>}
      </div>
    </article>}
  </section>;
}

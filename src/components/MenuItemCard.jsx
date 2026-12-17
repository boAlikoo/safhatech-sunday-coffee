import { Plus } from 'lucide-react';
import { DishImage } from './DishImage.jsx';
import { calculateUnitPriceCents, formatPrice } from '../utils/currency.js';

export function MenuItemCard({ item, language, currency, lbpRate, features, onSelectDish, onQuickAdd, t }) {
  const title = item.name[language];
  const hasOptions = features.enableCustomization && Boolean(item.portions?.length || item.extras?.length);
  const image = <DishImage src={item.image} alt={item.imageAlt?.[language] || title} categoryId={item.categoryId}
    dishName={title} fallbackLabel={t.emptyStates.imageUnavailable} className="coffee-product-photo" />;
  return <article className="coffee-product">
    {features.enableCustomization
      ? <button type="button" className="coffee-product-open" onClick={() => onSelectDish(item)}>{image}<span>{title}</span></button>
      : <div className="coffee-product-open">{image}<h3>{title}</h3><p>{item.description[language]}</p></div>}
    <div className="coffee-product-meta">
      <bdi>{formatPrice(calculateUnitPriceCents(item), currency, language, lbpRate)}</bdi>
      {features.enableCart && <button type="button" className="coffee-product-add"
        onClick={() => hasOptions ? onSelectDish(item) : onQuickAdd(item)}
        aria-label={`${hasOptions ? t.product.customize : t.product.add} ${title}`}><Plus size={18} aria-hidden="true" /></button>}
    </div>
  </article>;
}

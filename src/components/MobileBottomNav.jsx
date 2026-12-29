import { ShoppingCart } from 'lucide-react';
import { formatPrice } from '../utils/currency.js';

export function MobileBottomNav({ features, cartCount, totalCents, currency, lbpRate, language, onOpenCart, t }) {
  if (!features.enableCart) return null;
  return <div className="coffee-cart-dock sm:hidden">
    <button type="button" className="coffee-cta" onClick={onOpenCart}>
      <ShoppingCart size={21} aria-hidden="true" />
      <span>{t.nav.openCart} (<span key={cartCount} className="coffee-count">{cartCount}</span>)</span>
      <bdi>{formatPrice(totalCents, currency, language, lbpRate)}</bdi>
    </button>
  </div>;
}

import { Menu, ShoppingCart } from 'lucide-react';
import { BrandLogo } from './BrandLogo.jsx';

export function Header({ restaurant, language, onLanguageChange, currency, onCurrencyChange,
  features, cartCount, onOpenCart, t }) {
  const links = [['#menu', t.nav.menu], ['#contact', t.nav.info], ['#about', t.nav.about]];
  return <header className="site-header coffee-header sticky top-0 z-40">
    <div className="coffee-shell coffee-header-inner">
      <a href="#top" aria-label={restaurant.name[language]}><BrandLogo restaurantName={restaurant.name} language={language} /></a>
      <nav className="coffee-desktop-links" aria-label={t.nav.menu}>
        {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <div className="coffee-header-tools">
        <select aria-label={t.controls.languageLabel} value={language} onChange={event => onLanguageChange(event.target.value)}>
          <option value="en">EN</option><option value="ar">عربي</option>
        </select>
        <select aria-label={t.controls.currencyLabel} value={currency} onChange={event => onCurrencyChange(event.target.value)}>
          <option value="USD">USD</option><option value="LBP">LBP</option>
        </select>
        {features.enableCart && <button type="button" className="coffee-cta coffee-desktop-cart" onClick={onOpenCart}>
          <ShoppingCart size={18} aria-hidden="true" /><span>{t.nav.cart} (<span key={cartCount} className="coffee-count">{cartCount}</span>)</span>
        </button>}
        <details className="coffee-mobile-menu">
          <summary aria-label={t.nav.menu}><Menu aria-hidden="true" size={23} /></summary>
          <nav aria-label={t.nav.menu}>{links.map(([href, label]) => <a key={href} href={href}
            onClick={event => { event.currentTarget.closest('details').open = false; }}>{label}</a>)}</nav>
        </details>
      </div>
    </div>
  </header>;
}

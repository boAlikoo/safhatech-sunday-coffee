import { Clock, MapPin } from 'lucide-react';
import { BrandLogo } from './BrandLogo.jsx';

export function Footer({ restaurant, language, openingHoursRows, t }) {
  const studio = language === 'ar' ? restaurant.attribution.studioNameAr : restaurant.attribution.studioName;
  return <footer className="coffee-footer">
    <div className="coffee-shell">
      <BrandLogo restaurantName={restaurant.name} language={language} />
      <a href="#contact"><MapPin size={18} aria-hidden="true" />{restaurant.location[language]}</a>
      <a href="#info"><Clock size={18} aria-hidden="true" />{t.status.openingHours}{openingHoursRows.length === 1 && <> · <bdi>{openingHoursRows[0].hoursLabel}</bdi></>}</a>
      {restaurant.isDemo && <p>{t.brand.designedBy} {studio}</p>}
    </div>
  </footer>;
}

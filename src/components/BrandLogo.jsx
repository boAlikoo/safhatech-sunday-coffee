import { restaurantConfig } from '../config/restaurant.js';

export function BrandMark({ className = 'w-8 h-8' }) {
  return <img src={restaurantConfig.logo} alt="" className={`object-contain ${className}`} />;
}

export function BrandLogo({ restaurantName, language = 'en' }) {
  return <span className="coffee-brand">
    <BrandMark className="coffee-mark" />
    <span>{restaurantName[language]}</span>
  </span>;
}

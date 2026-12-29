import { ArrowLeft, ArrowRight } from 'lucide-react';

export function HeroBanner({ restaurant, language, isOpen, todayHours, t }) {
  const Arrow = language === 'ar' ? ArrowLeft : ArrowRight;
  return <section id="top" className="coffee-hero">
    <img src={restaurant.heroImage} alt="" className="coffee-hero-photo" fetchPriority="high" />
    <div className="coffee-hero-pane">
      <div className="coffee-hero-copy">
        <h1 aria-label={restaurant.tagline[language]}>{/* Each sentence of the tagline rises on its own line */}
          {restaurant.tagline[language].split(/(?<=[.!؟?])\s+/).map((line, index) => (
            <span key={index} className="coffee-line" style={{ '--i': index }} aria-hidden="true">{index > 0 && ' '}<span>{line}</span></span>
          ))}
        </h1>
        <div className="coffee-hours">
          <span className={isOpen ? 'coffee-status open' : 'coffee-status'}>{isOpen ? t.status.openNow : t.status.closedNow}</span>
          <span>{t.status.today} <bdi>{todayHours}</bdi></span>
        </div>
        <a href="#menu" className="coffee-cta">{t.cart.browseMenu}<Arrow size={19} aria-hidden="true" /></a>
      </div>
    </div>
    <span className="coffee-orange-slice" aria-hidden="true" />
  </section>;
}

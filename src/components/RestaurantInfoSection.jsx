import {
  Clock,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../utils/whatsapp.js';

/**
 * Restaurant Information, Opening Hours (Asia/Beirut), Location, and Contact cards.
 * Intentionally avoids fake addresses, pins, or phone numbers in demo mode.
 */
export function RestaurantInfoSection({ restaurant, language, isOpen, localTimeLabel, openingHoursRows, t }) {
  const description = language === 'ar' ? restaurant.description.ar : restaurant.description.en;
  const location = language === 'ar' ? restaurant.location.ar : restaurant.location.en;

  const { whatsappNumber, phoneNumber, instagramUrl, googleMapsUrl } = restaurant.contact;

  const contactItems = [
    {
      id: 'whatsapp',
      label: t.status.whatsapp,
      actionLabel: t.info.openWhatsApp,
      icon: MessageCircle,
      href: buildWhatsAppUrl(whatsappNumber),
      external: true,
    },
    {
      id: 'phone',
      label: t.status.callUs,
      actionLabel: t.info.callNow,
      icon: Phone,
      href: phoneNumber ? `tel:${phoneNumber}` : null,
      external: false,
    },
    {
      id: 'instagram',
      label: t.status.instagram,
      actionLabel: t.info.followInstagram,
      icon: Instagram,
      href: instagramUrl || null,
      external: true,
    },
    {
      id: 'directions',
      label: t.status.directions,
      actionLabel: t.info.getDirections,
      icon: Navigation,
      href: googleMapsUrl || null,
      external: true,
    },
  ].filter((contact) => contact.href);

  return (
    <section
      id="info"
      className="bg-white/75 border-t border-border py-10 sm:py-14"
      aria-labelledby="about-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10">
        {/* About + Opening Hours */}
        <div id="about" className="lg:col-span-6 space-y-6">
          <div className="space-y-2.5">
            <h2
              id="about-title"
              className={`text-2xl sm:text-3xl font-bold text-forest ${
                language === 'ar' ? 'font-heading-ar' : 'font-heading-en'
              }`}
            >
              {t.sections.aboutHeading} {restaurant.name[language]}
            </h2>
            <p className="text-sm sm:text-base text-body-ink leading-relaxed">{description}</p>
          </div>

          <div className="bg-surface border border-border rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-forest font-bold text-base">
                <Clock className="w-5 h-5 text-gold-ink" aria-hidden="true" />
                <h3>{t.sections.hoursHeading}</h3>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                  isOpen
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                    : 'bg-rose-100 text-rose-900 border border-rose-200'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOpen ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}
                  aria-hidden="true"
                />
                {isOpen ? t.status.openNow : t.status.closedNow}
              </span>
            </div>

            <div className="space-y-2.5 text-sm">
              {openingHoursRows.map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-4 py-1.5 border-b border-border/70 last:border-b-0"
                >
                  <span className="text-body-ink">
                    {row.daysLabel}
                  </span>
                  <span className="font-semibold text-forest">
                    {row.hoursLabel}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs text-muted">
              {language === 'ar'
                ? restaurant.openingHours.timezoneLabel.ar
                : restaurant.openingHours.timezoneLabel.en}{' '}
              • {localTimeLabel}
            </p>
          </div>
        </div>

        {/* Location + Contact Shortcuts */}
        <div id="contact" className="lg:col-span-6 space-y-6">
          <div className="bg-surface border border-border rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-2 text-forest font-bold text-base">
              <MapPin className="w-5 h-5 text-gold-ink" aria-hidden="true" />
              <h3>{t.info.visitUs}</h3>
            </div>
            <p className="text-base font-semibold text-forest">{location}</p>
          </div>

          {contactItems.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-bold text-forest">{t.sections.contactHeading}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {contactItems.map((contact) => {
                  const Icon = contact.icon;

                  return (
                      <a
                        key={contact.id}
                        href={contact.href}
                        target={contact.external ? '_blank' : undefined}
                        rel={contact.external ? 'noreferrer' : undefined}
                        className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white border border-input-border hover:border-forest transition-colors shadow-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-forest text-gold flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs text-muted">{contact.label}</div>
                            <div className="text-sm font-semibold text-forest wrap-anywhere">
                              {contact.actionLabel}
                            </div>
                          </div>
                        </div>
                        {contact.external && (
                        <ExternalLink className="w-4 h-4 text-gold-ink shrink-0" aria-hidden="true" />
                      )}
                      </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Centralized package & feature configuration.
 *
 * Supported packages:
 * - "basic": Digital menu, categories, images, descriptions, prices, language, currency, restaurant info.
 * - "smart": Everything in Basic + search, popular dishes, special offers, customization, cart, WhatsApp ordering.
 */
export const PACKAGE_PRESETS = {
  basic: {
    enableSearch: false,
    enablePopularAndOffers: false,
    enableCustomization: false,
    enableCart: false,
    enableWhatsAppOrdering: false,
  },
  smart: {
    enableSearch: true,
    enablePopularAndOffers: true,
    enableCustomization: true,
    enableCart: true,
    enableWhatsAppOrdering: true,
  },
};

export const activePackage = 'smart';

/**
 * Resolves active feature flags for a given package tier and optional overrides.
 * Disabling cart automatically disables WhatsApp ordering so no orphan controls appear.
 */
export function resolveFeatures(packageTier = activePackage, overrides = {}) {
  const preset = PACKAGE_PRESETS[packageTier] || PACKAGE_PRESETS.smart;
  const merged = {
    packageTier: PACKAGE_PRESETS[packageTier] ? packageTier : 'smart',
    ...preset,
    ...overrides,
  };

  if (!merged.enableCart) {
    merged.enableWhatsAppOrdering = false;
  }

  return merged;
}

export const featuresConfig = resolveFeatures(activePackage);

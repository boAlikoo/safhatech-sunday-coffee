/**
 * Centralized currency settings.
 * USD is always stored as the canonical price source (in integer cents).
 * LBP amounts are computed from the configured exchange rate below.
 */
export const currencyConfig = {
  defaultCurrency: 'USD',
  supportedCurrencies: ['USD', 'LBP'],
  lbpRate: 90000, // 1 USD = 90,000 LBP (configurable, static demonstration rate)
};

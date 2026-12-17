const LEGACY_DAR_AL_ARZ_KEYS = {
  language: 'dar_al_arz_language',
  currency: 'dar_al_arz_currency',
  cart: 'dar_al_arz_cart_v1',
};

export function getStorageKeys(restaurantId) {
  const prefix = `safhatech:${restaurantId}`;
  return {
    language: `${prefix}:language`,
    currency: `${prefix}:currency`,
    cart: `${prefix}:cart:v1`,
  };
}

/**
 * The app saves loaded state under the new keys. Only the original restaurant
 * may read its old keys, and an existing new value (including an empty cart) wins.
 */
export function readRestaurantStorage(restaurantId, field, fallback, storage) {
  const saved = readStorageJson(getStorageKeys(restaurantId)[field], undefined, storage);
  if (saved !== undefined) return saved;
  if (restaurantId !== 'dar-al-arz') return fallback;
  return readStorageJson(LEGACY_DAR_AL_ARZ_KEYS[field], fallback, storage);
}

/**
 * Reads a JSON value safely from Local Storage without throwing on corrupted data.
 */
export function readStorageJson(key, fallbackValue, storage) {
  try {
    const raw = (storage ?? globalThis.localStorage)?.getItem(key);
    if (!raw) return fallbackValue;
    return JSON.parse(raw);
  } catch {
    return fallbackValue;
  }
}

/**
 * Writes a JSON value safely to Local Storage.
 */
export function writeStorageJson(key, value, storage) {
  try {
    const target = storage ?? globalThis.localStorage;
    if (!target) return false;
    target.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

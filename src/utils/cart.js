import { calculateUnitPriceCents } from './currency.js';
import { sanitizePlainText } from './whatsapp.js';

export function createCartItemSignature(itemId, portionId = null, extraIds = [], instructions = '') {
  const sortedExtras = [...(extraIds || [])].sort().join(',');
  const cleanNotes = sanitizePlainText(instructions, 200);
  return `${itemId}::${portionId || 'default'}::${sortedExtras}::${cleanNotes}`;
}

export function buildCartEntry(item, {
  portionId = null,
  extraIds = [],
  specialInstructions = '',
  quantity = 1,
} = {}) {
  const count = Math.floor(Number(quantity));
  if (!item || !Number.isFinite(count) || count < 1 || count > 99) return null;

  const portion = item.portions?.find((option) => option.id === portionId) ?? item.portions?.[0];
  const extrasById = new Map((item.extras ?? []).map((extra) => [extra.id, extra]));
  const validExtraIds = Array.isArray(extraIds)
    ? [...new Set(extraIds)].filter((id) => extrasById.has(id))
    : [];
  const notes = sanitizePlainText(specialInstructions, 200);
  const selectedPortionId = portion?.id ?? null;

  return {
    signature: createCartItemSignature(item.id, selectedPortionId, validExtraIds, notes),
    itemId: item.id,
    name: item.name,
    image: item.image,
    imageAlt: item.imageAlt,
    portionId: selectedPortionId,
    portionLabel: portion?.label ?? null,
    extraIds: validExtraIds,
    extrasLabels: validExtraIds.map((id) => extrasById.get(id).label),
    specialInstructions: notes,
    quantity: count,
    unitPriceCents: calculateUnitPriceCents(item, selectedPortionId, validExtraIds),
  };
}

export function validateRestoredCart(rawItems, menuItems) {
  if (!Array.isArray(rawItems) || !Array.isArray(menuItems)) return [];

  const menuById = new Map(menuItems.map((item) => [item.id, item]));
  const entriesBySignature = new Map();

  for (const raw of rawItems) {
    if (!raw || typeof raw !== 'object' || raw.quantity == null) continue;
    const entry = buildCartEntry(menuById.get(raw.itemId), raw);
    if (!entry) continue;

    const existing = entriesBySignature.get(entry.signature);
    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + entry.quantity);
    } else {
      entriesBySignature.set(entry.signature, entry);
    }
  }

  return [...entriesBySignature.values()];
}

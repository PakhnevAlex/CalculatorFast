import { PriceTier } from '../types/common';

/**
 * Выбирает подходящую цену из массива priceTiers по объёму.
 * Пороги сортируются по возрастанию minVolume.
 * Берётся последний порог, где minVolume <= quantity.
 */
export function lookupPriceByTiers(tiers: PriceTier[] | undefined | null, quantity: number): number | null {
  if (!tiers || tiers.length === 0) return null;

  const sorted = [...tiers].sort((a, b) => a.minVolume - b.minVolume);
  let matched: number | null = null;

  for (const tier of sorted) {
    if (tier.minVolume <= quantity) {
      matched = tier.price;
    } else {
      break;
    }
  }

  return matched;
}

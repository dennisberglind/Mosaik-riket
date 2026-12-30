(function () {
  'use strict';

  const DAMAGE_TYPES = ['physical', 'fire', 'lightning', 'cold', 'crystal', 'dark', 'light'];
  const ELEMENTAL_TYPES = ['fire', 'lightning', 'cold', 'crystal', 'dark', 'light'];

  function createStatMap(initialValue = 0) {
    const map = {};
    for (const type of DAMAGE_TYPES) map[type] = initialValue;
    return map;
  }

  // Resistances are stored as percentages, e.g. 25 = 25% reduction, -20 = 20% weakness.
  // Clamp max resistance at 85% (or 75%) so entities stay mortal.
  function calcResistanceMultiplier(resistancePct, capPct = 85) {
    const clamped = Math.min(capPct, resistancePct);
    return Math.max(0, 1 - clamped / 100);
  }

  // packet: { physical: 12, fire: 8, ... }
  // resistances: { physical: 0, fire: 25, ... }
  function computeDamageBreakdown(packet, resistances = {}, options = {}) {
    const capPct = options.capPct ?? 85;
    const breakdown = createStatMap(0);
    let total = 0;

    for (const type of DAMAGE_TYPES) {
      const raw = Math.max(0, packet[type] || 0);
      if (!raw) continue;
      const res = resistances[type] || 0;
      const mitigated = raw * calcResistanceMultiplier(res, capPct);
      breakdown[type] = mitigated;
      total += mitigated;
    }

    return { total, breakdown };
  }
// Append inside your existing window.MosaikElements IIFE
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickDistinct(list, count, rng) {
  const pool = list.slice();
  const out = [];
  while (out.length < count && pool.length) {
    const idx = Math.floor(rng() * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

function rollGearAffixes({ slot, tier = 1, seed = null, biasElement = null }) {
  const rng = seed == null ? Math.random : mulberry32(seed);
  const clampedTier = Math.max(1, Math.min(5, tier));
  const damage = createStatMap(0);
  const resistances = createStatMap(0);
  const affixes = [];

  const slotCount = slot === 'armor' ? (clampedTier >= 3 ? 3 : 2) : (clampedTier >= 4 ? 2 : 1);
  const pool = biasElement
    ? [biasElement, biasElement, ...ELEMENTAL_TYPES] // soft bias toward a school
    : ELEMENTAL_TYPES;
  const chosen = pickDistinct(pool, slotCount, rng);

  for (const el of chosen) {
    if (slot === 'blade') {
      const min = 3 * clampedTier;
      const max = 7 * clampedTier;
      const val = Math.round(min + rng() * (max - min));
      damage[el] += val;
      affixes.push({ type: 'damage', element: el, value: val });
    } else if (slot === 'magic') {
      const min = 5 * clampedTier;
      const max = 11 * clampedTier;
      const val = Math.round(min + rng() * (max - min));
      damage[el] += val;
      affixes.push({ type: 'damage', element: el, value: val });
    } else if (slot === 'armor') {
      const min = 4 + clampedTier * 2;
      const max = 10 + clampedTier * 4;
      const val = Math.round(min + rng() * (max - min));
      resistances[el] += val;
      affixes.push({ type: 'resistance', element: el, value: val });
    }
  }

  return { slot, tier: clampedTier, damage, resistances, affixes };
}
  window.MosaikElements = {
    DAMAGE_TYPES,
    ELEMENTAL_TYPES,
    createStatMap,
    calcResistanceMultiplier,
    computeDamageBreakdown,
    rollGearAffixes
  };
})();

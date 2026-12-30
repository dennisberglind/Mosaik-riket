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

  window.MosaikElements = {
    DAMAGE_TYPES,
    ELEMENTAL_TYPES,
    createStatMap,
    calcResistanceMultiplier,
    computeDamageBreakdown
  };
})();

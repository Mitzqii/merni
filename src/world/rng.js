// Gerador de números aleatórios com semente (mulberry32): mesma semente = mesma fase.
export function makeRng(seed) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),   // inclusivo
    chance: p => next() < p,
    pick: arr => arr[Math.floor(next() * arr.length)],
    weighted(entries) {                                          // [[item, peso], ...]
      const total = entries.reduce((s, [, w]) => s + w, 0);
      let r = next() * total;
      for (const [item, w] of entries) if ((r -= w) < 0) return item;
      return entries[entries.length - 1][0];
    },
  };
}

export const randomSeed = () => (Math.random() * 1e9) >>> 0;

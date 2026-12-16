// Regras do banner: chance, pity e entrega dos prêmios. Sem DOM: testável no Node.
import { save, DEV_SPINS } from '../core/save.js';
import { DEV } from '../config.js';
import { BANNER, PRIZE_TABLE, RARITY, PLUSH_IDS, THEMED_IDS, COMMON_IDS } from '../data/banner.js';
import { randomLockedSpell } from '../entities/equipment.js';

const G = () => save.data.gacha;

// chance do personagem no PRÓXIMO giro
export function featuredChance(pity = G().pity) {
  const n = pity + 1;                     // número deste giro desde o último destaque
  if (n >= BANNER.hardAt) return 1;
  return n > BANNER.softAt ? BANNER.rateHigh : BANNER.rateLow;
}
export const untilGuaranteed = (pity = G().pity) => BANNER.hardAt - pity;

function weighted(rng) {
  const total = PRIZE_TABLE.reduce((s, [, w]) => s + w, 0);
  let r = rng() * total;
  for (const [k, w] of PRIZE_TABLE) if ((r -= w) < 0) return k;
  return PRIZE_TABLE[0][0];
}
const pick = (arr, rng) => arr[Math.floor(rng() * arr.length)];

function addStock(id) { const st = save.data.house.stock; st[id] = (st[id] || 0) + 1; }

// Um giro. Devolve o prêmio já entregue no save.
export function pullOnce(rng = Math.random) {
  const g = G();
  if (g.spins < 1) return null;
  g.spins--; g.pulls++;
  let res;
  if (rng() < featuredChance(g.pity)) {
    g.pity = 0;
    if (save.hasChar(BANNER.featured)) { save.data.coins += BANNER.dupeCoins; res = { kind: 'dupe', amount: BANNER.dupeCoins }; }
    else { g.chars.push(BANNER.featured); res = { kind: 'char', id: BANNER.featured }; }
  } else {
    g.pity++;
    const k = weighted(rng);
    if (k === 'coins') { save.data.coins += 10; res = { kind: 'coins', amount: 10 }; }
    else if (k === 'spell') {
      const sp = randomLockedSpell(save.data.spells, rng);
      if (sp) { save.data.spells.push(sp); res = { kind: 'spell', id: sp }; }
      else { save.data.coins += 30; res = { kind: 'coins', amount: 30 }; }
    } else {
      const id = k === 'plush' ? pick(PLUSH_IDS, rng) : k === 'themed' ? pick(THEMED_IDS, rng) : pick(COMMON_IDS(), rng);
      addStock(id);
      res = { kind: k, id };
    }
  }
  res.rarity = RARITY[res.kind];
  g.got[res.kind] = (g.got[res.kind] || 0) + 1;
  if (DEV) g.spins = DEV_SPINS;    // versão de teste: giros nunca acabam
  save.write();
  return res;
}

export function pullMany(n, rng = Math.random) {
  if (G().spins < n) return null;
  return Array.from({ length: n }, () => pullOnce(rng));
}

// Souvenirs: cada inimigo, na PRIMEIRA derrota, deixa uma lembrança exclusiva
// que vira decoração da casinha (entra no estoque de móveis).
import { BOSSES, SPECIALS, RARE } from './bosses.js';
import { FURNITURE } from './catalog.js';

export const ENEMY_NAMES = { slime: 'GOSMINHA', flyer: 'MORCEGUINHO', hopper: 'PULA-PULA', turret: 'OLHO-TORRE', spiky: 'OURIÇO', ghost: 'FANTASMINHA', cloud: 'NUVEM CHUVOSA' };

export const SOUVENIRS = [
  ...Object.entries(ENEMY_NAMES).map(([type, n]) => ({ id: 'souv_' + type, type, kind: 'mini', name: `MINI ${n}`, from: n })),
  ...BOSSES.map(b => ({ id: 'souv_' + b.id, type: 'boss_' + b.id, kind: 'trophy', name: `TROFÉU ${b.name}`, from: b.name, bossId: b.id })),
  ...SPECIALS.map(b => ({ id: 'souv_' + b.id, type: 'boss_' + b.id, kind: 'plush', name: `PELÚCIA ${b.name}`, from: b.name, bossId: b.id })),
  { id: 'souv_' + RARE.id, type: 'boss_' + RARE.id, kind: 'star', name: `ESTRELA DO ${RARE.name}`, from: RARE.name, bossId: RARE.id },
];
export const SOUVENIR_BY_TYPE = Object.fromEntries(SOUVENIRS.map(s => [s.type, s]));

// registra cada souvenir como "móvel" de 1 espaço (decorável, não vendido no mercado)
for (const s of SOUVENIRS) {
  FURNITURE[s.id] = { name: s.name.length > 18 ? s.name.slice(0, 18) : s.name, fullName: s.name, layer: 'floor', w: 1, price: 0, use: 'souvenir', cat: 'souvenir', desc: `LEMBRANÇA: ${s.from}.` };
}

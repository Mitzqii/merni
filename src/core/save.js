// Progresso permanente, salvo localmente. Funciona também sem localStorage (Node/testes).
import { STARTER_HOUSE, STARTER_PANTRY } from '../data/catalog.js';

const KEY = 'merni.save.v1';

const fresh = () => ({
  version: 1,
  coins: 30,           // presentinho inicial para o mercado
  spells: [],          // feitiços desbloqueados
  equipped: [],        // até 5
  defeated: {},        // tipo de inimigo -> quantidade (base dos souvenirs da Etapa 5)
  stats: { runs: 0, wins: 0 },
  house: structuredClone(STARTER_HOUSE),
  ingredients: { ...STARTER_PANTRY.ingredients },
  foods: { ...STARTER_PANTRY.foods },
  lastChar: 'mage',
  souvenirs: [],
  // banner (gacha): giros ganhos derrotando chefes; pity conta giros desde o último destaque
  gacha: { spins: 0, pity: 0, pulls: 0, chars: [], got: {} },
});

function storage() {
  try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; }
}

export const save = {
  data: fresh(),

  load() {
    const s = storage();
    try {
      const raw = s && JSON.parse(s.getItem(KEY) || 'null');
      if (raw) {
        const f = fresh();
        this.data = { ...f, ...raw, stats: { ...f.stats, ...raw.stats }, house: { ...f.house, ...raw.house }, gacha: { ...f.gacha, ...raw.gacha } };
      }
    } catch { this.data = fresh(); }
    return this;
  },
  write() {
    const s = storage();
    try { s?.setItem(KEY, JSON.stringify(this.data)); } catch { /* cheio ou bloqueado: segue sem salvar */ }
  },
  reset() { this.data = fresh(); this.write(); },

  addCoins(n) { this.data.coins += n; this.write(); },
  spend(n) { if (this.data.coins < n) return false; this.data.coins -= n; this.write(); return true; },
  hasSpell(id) { return this.data.spells.includes(id); },
  unlock(id) { if (!this.hasSpell(id)) { this.data.spells.push(id); this.write(); return true; } return false; },
  isEquipped(id) { return this.data.equipped.includes(id); },
  // liga/desliga; devolve false se não couber
  toggleEquip(id, maxSlots) {
    const eq = this.data.equipped;
    if (eq.includes(id)) eq.splice(eq.indexOf(id), 1);
    else { if (!this.hasSpell(id) || eq.length >= maxSlots) return false; eq.push(id); }
    this.write();
    return true;
  },
  hasChar(id) { return id === 'mage' || id === 'brawler' || this.data.gacha.chars.includes(id); },
  ownedChars() { return ['mage', 'brawler', 'banani'].filter(id => this.hasChar(id)); },
  addSpins(n) { this.data.gacha.spins += n; this.write(); },
  recordKill(type) { this.data.defeated[type] = (this.data.defeated[type] || 0) + 1; this.write(); },
  firstKill(type) { return !this.data.defeated[type]; },
  // souvenir novo vai para a coleção E para o estoque de decoração
  unlockSouvenir(id) {
    if (this.data.souvenirs.includes(id)) return false;
    this.data.souvenirs.push(id);
    this.data.house.stock[id] = (this.data.house.stock[id] || 0) + 1;
    this.write();
    return true;
  },
};

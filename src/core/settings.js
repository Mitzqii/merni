// Configurações do jogador (volumes, controles de toque, presets de controle).
// Ficam salvas separadas do progresso, para "começar de novo" não apagar as preferências.
const KEY = 'merni.settings.v1';

export const VOLUME_KEYS = [
  { id: 'master', name: 'VOLUME GERAL' },
  { id: 'music', name: 'MÚSICA' },
  { id: 'combat', name: 'GOLPES E TIROS' },
  { id: 'pickup', name: 'MOEDAS E ITENS' },
  { id: 'ui', name: 'MENUS' },
  { id: 'house', name: 'CASINHA' },
];

const fresh = () => ({
  volume: { master: 8, music: 6, combat: 8, pickup: 8, ui: 7, house: 8 },
  touch: { size: 1, alpha: 6 },     // size: 0 pequeno, 1 médio, 2 grande; alpha 2..10
  presets: [null, null, null],      // cada um: { keys, pad }
});

function storage() { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch { return null; } }

export const settings = {
  data: fresh(),
  listeners: new Set(),
  load() {
    try {
      const raw = JSON.parse(storage()?.getItem(KEY) || 'null');
      if (raw) {
        const f = fresh();
        this.data = { ...f, ...raw, volume: { ...f.volume, ...raw.volume }, touch: { ...f.touch, ...raw.touch } };
      }
    } catch { this.data = fresh(); }
    return this;
  },
  save() {
    try { storage()?.setItem(KEY, JSON.stringify(this.data)); } catch {}
    for (const fn of this.listeners) fn(this.data);
  },
  onChange(fn) { this.listeners.add(fn); },
  setVolume(id, v) { this.data.volume[id] = Math.max(0, Math.min(10, v)); this.save(); },
};

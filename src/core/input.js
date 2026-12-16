// Sistema ÚNICO de comandos. Teclado, controle e touch só "apertam ações";
// o jogo nunca sabe de onde veio o comando.
import { ACTIONS, DEFAULT_KEYS, DEFAULT_PAD } from '../config.js';

const STORAGE_KEY = 'gvm.bindings.v1';

export const PAD_NAMES = { 0: 'A', 1: 'B', 2: 'X', 3: 'Y', 4: 'LB', 5: 'RB', 6: 'LT', 7: 'RT', 8: 'SELECT', 9: 'START', 10: 'L3', 11: 'R3', 12: 'CIMA', 13: 'BAIXO', 14: 'ESQ', 15: 'DIR' };
export const padName = b => (b === undefined ? '-' : PAD_NAMES[b] ?? `B${b}`);
export const keyName = code => (code ? code.replace('Key', '').replace('Digit', '').replace('Arrow', '').replace('Escape', 'ESC').replace('ShiftLeft', 'SHIFT').replace('ShiftRight', 'SHIFT D').replace('ControlLeft', 'CTRL').replace('Space', 'ESPAÇO').replace('Enter', 'ENTER').replace('Backspace', 'APAGAR').toUpperCase() : '-');

function loadBindings() {
  const keys = structuredClone(DEFAULT_KEYS);
  const pad = structuredClone(DEFAULT_PAD);
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved?.keys) Object.assign(keys, saved.keys);
    if (saved?.pad) Object.assign(pad, saved.pad);
  } catch { /* sem storage: usa padrão */ }
  return { keys, pad };
}

export const input = {
  bindings: loadBindings(),
  device: 'keyboard',          // 'keyboard' | 'gamepad' | 'touch'
  listeners: new Set(),

  // estado por ação
  down: Object.fromEntries(ACTIONS.map(a => [a, false])),
  pressed: Object.fromEntries(ACTIONS.map(a => [a, false])),
  released: Object.fromEntries(ACTIONS.map(a => [a, false])),
  held: Object.fromEntries(ACTIONS.map(a => [a, 0])), // frames segurando (para carga)

  // fontes cruas
  _keys: new Set(),
  _latch: new Set(),       // garante que toques ultra-rápidos não se percam
  _touch: new Set(),
  _pad: new Set(),
  _padPrev: '',
  tap: null,               // {x,y} em coordenadas internas (menus por toque/clique)

  capture: null,           // função que recebe a próxima tecla/botão (tela de mapear controles)
  _padHeld: new Set(),

  resetBindings() { this.bindings = { keys: structuredClone(DEFAULT_KEYS), pad: structuredClone(DEFAULT_PAD) }; this.saveBindings(); },
  setBindings(b) {
    this.bindings = { keys: { ...structuredClone(DEFAULT_KEYS), ...structuredClone(b.keys) }, pad: { ...structuredClone(DEFAULT_PAD), ...structuredClone(b.pad) } };
    this.saveBindings();
  },
  // troca a tecla/botão principal de uma ação (mantém um atalho secundário, se houver)
  bind(device, action, value) {
    const list = this.bindings[device][action] || [];
    this.bindings[device][action] = [value, ...list.filter(v => v !== value).slice(0, 1)];
    this.saveBindings();
  },
  saveBindings() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.bindings)); } catch {}
  },

  setDevice(d) {
    if (this.device === d) return;
    this.device = d;
    for (const fn of this.listeners) fn(d);
  },
  onDeviceChange(fn) { this.listeners.add(fn); },

  // ---- fontes ----
  keyDown(code) {
    if (this.capture) { const fn = this.capture; this.capture = null; fn('keys', code); return; }
    this._keys.add(code);
    for (const a of ACTIONS) if (this.bindings.keys[a].includes(code)) this._latch.add(a);
    this.setDevice('keyboard');
  },
  keyUp(code) { this._keys.delete(code); },
  touchSet(action, isDown) {
    if (isDown) { this._touch.add(action); this._latch.add(action); }
    else this._touch.delete(action);
    this.setDevice('touch');
  },
  clearAll() { this._keys.clear(); this._touch.clear(); this._latch.clear(); },

  pollGamepad() {
    this._pad.clear();
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp) continue;
      if (this.capture) {          // mapeando: o primeiro botão apertado vira o novo botão da ação
        const b = gp.buttons.findIndex((bt, i) => bt.pressed && !this._padHeld.has(i));
        gp.buttons.forEach((bt, i) => (bt.pressed ? this._padHeld.add(i) : this._padHeld.delete(i)));
        if (b >= 0) { const fn = this.capture; this.capture = null; fn('pad', b); }
        return;
      }
      gp.buttons.forEach((bt, i) => (bt.pressed ? this._padHeld.add(i) : this._padHeld.delete(i)));
      for (const a of ACTIONS) {
        for (const b of this.bindings.pad[a]) if (gp.buttons[b]?.pressed) this._pad.add(a);
      }
      const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
      if (ax < -0.4) this._pad.add('left');
      if (ax > 0.4) this._pad.add('right');
      if (ay < -0.5) this._pad.add('up');
      if (ay > 0.5) this._pad.add('down');
    }
    const sig = [...this._pad].join();
    if (sig && sig !== this._padPrev) this.setDevice('gamepad');
    this._padPrev = sig;
  },

  // chamado 1x por passo de simulação
  update() {
    this.pollGamepad();
    for (const a of ACTIONS) {
      const raw = this._touch.has(a) || this._pad.has(a) || this._latch.has(a) ||
        this.bindings.keys[a].some(k => this._keys.has(k));
      const was = this.down[a];
      this.down[a] = raw;
      this.pressed[a] = raw && !was;
      this.released[a] = !raw && was;
      this.held[a] = raw ? this.held[a] + 1 : 0;
    }
    this._latch.clear();
  },

  consumeTap() { const t = this.tap; this.tap = null; return t; },

  // Rótulo do botão para mostrar na tela conforme o dispositivo
  label(action) {
    if (this.device === 'gamepad') return padName(this.bindings.pad[action]?.[0]);
    if (this.device === 'touch') return 'TOQUE';
    return keyName(this.bindings.keys[action]?.[0]);
  },
};

export function attachKeyboard(target = window) {
  target.addEventListener('keydown', e => {
    if (input.capture || Object.values(input.bindings.keys).some(l => l.includes(e.code))) e.preventDefault();
    if (!e.repeat) input.keyDown(e.code);
  });
  target.addEventListener('keyup', e => input.keyUp(e.code));
  target.addEventListener('blur', () => input.clearAll());
}

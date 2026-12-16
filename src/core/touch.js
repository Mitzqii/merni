// Controles virtuais. Cada dedo (pointerId) é rastreado separadamente,
// então segurar "direita" e apertar "pular" ao mesmo tempo funciona.
import { input } from './input.js';
import { display } from './renderer.js';
import { settings } from './settings.js';

let root, gameplayVisible = false;

export function setupTouch(container) {
  root = document.createElement('div');
  root.id = 'touch';
  root.innerHTML = `
    <div class="dpad" data-dpad>
      <span class="arrow up">▲</span><span class="arrow down">▼</span>
      <span class="arrow left">◀</span><span class="arrow right">▶</span>
    </div>
    <div class="btns">
      <button data-action="special" class="b sp" title="Magia">✦</button>
      <button data-action="charge" class="b ch" title="Ataque carregado">CARGA</button>
      <button data-action="dash" class="b da" title="Dash">DASH</button>
      <button data-action="item" class="b it" title="Comer">COMER</button>
      <button data-action="attack" class="b atk">ATK</button>
      <button data-action="jump" class="b big">PULO</button>
    </div>
    <button data-action="pause" class="b pause">II</button>`;
  container.appendChild(root);

  // Botões de ação: conjunto de ponteiros por botão
  for (const el of root.querySelectorAll('[data-action]')) {
    const action = el.dataset.action;
    const ptrs = new Set();
    const sync = () => { input.touchSet(action, ptrs.size > 0); el.classList.toggle('on', ptrs.size > 0); };
    el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); ptrs.add(e.pointerId); sync(); });
    const up = e => { ptrs.delete(e.pointerId); sync(); };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
  }

  // D-pad analógico: direção pelo ângulo do dedo em relação ao centro
  const pad = root.querySelector('[data-dpad]');
  const ptrs = new Map();
  const dirs = ['left', 'right', 'up', 'down'];
  const syncPad = () => {
    const on = new Set();
    for (const { x, y } of ptrs.values()) {
      const r = pad.getBoundingClientRect();
      let dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
      if (display.rotated) [dx, dy] = [dy, -dx];   // jogo girado 90°: converte para o eixo do jogo
      const dead = r.width * 0.12;
      if (dx < -dead) on.add('left');
      if (dx > dead) on.add('right');
      if (dy < -r.height * 0.28) on.add('up');
      if (dy > r.height * 0.28) on.add('down');
    }
    for (const d of dirs) input.touchSet(d, on.has(d));
    pad.dataset.on = [...on].join(' ');
  };
  pad.addEventListener('pointerdown', e => { e.preventDefault(); pad.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); syncPad(); });
  pad.addEventListener('pointermove', e => { if (ptrs.has(e.pointerId)) { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); syncPad(); } });
  const end = e => { ptrs.delete(e.pointerId); syncPad(); };
  pad.addEventListener('pointerup', end);
  pad.addEventListener('pointercancel', end);
  pad.addEventListener('lostpointercapture', end);

  root.addEventListener('contextmenu', e => e.preventDefault());
  applyTouchStyle();
  input.onDeviceChange(refresh);
  if (matchMedia('(pointer: coarse)').matches) input.setDevice('touch');
  refresh();
}

function refresh() {
  if (!root) return;
  root.classList.toggle('show', input.device === 'touch' && gameplayVisible);
}

// A cena de missão liga; menus desligam (nos menus o toque vai direto no canvas).
export function setTouchGameplay(on) {
  gameplayVisible = on;
  if (!on) for (const a of ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'pause', 'dash', 'charge', 'item']) input._touch.delete(a);
  refresh();
}

// tamanho e opacidade dos botões (Configurações > Tela)
export function applyTouchStyle() {
  if (!root) return;
  const t = settings.data.touch;
  root.style.setProperty('--ts', [0.8, 1, 1.2][t.size] ?? 1);
  root.style.setProperty('--ta', (t.alpha / 10).toFixed(2));
}

// O botão de dash só aparece com o feitiço equipado.
export function setTouchDash(on) { root?.classList.toggle('has-dash', on); }

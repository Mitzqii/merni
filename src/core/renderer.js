// Canvas em resolução interna fixa, escalado sem suavização.
// Também cuida do MODO DEITADO: tela cheia, jogo deitado no celular em pé
// (girado por CSS quando o aparelho não gira sozinho) e controles translúcidos.
import { VIEW_W, VIEW_H } from '../config.js';
import { input } from './input.js';

const LS_KEY = 'merni.landscape.v1';
const load = () => { try { return localStorage.getItem(LS_KEY) === '1'; } catch { return false; } };

export const display = {
  landscape: load(),   // modo deitado ligado?
  rotated: false,      // girando o jogo 90° por CSS agora?
  relayout: () => {},
};
export const isTouchDevice = () => (navigator.maxTouchPoints || 0) > 0 || matchMedia('(pointer: coarse)').matches;

// Precisa ser chamado DENTRO de um toque/clique (o navegador só libera tela cheia assim).
export function setLandscapeMode(on) {
  display.landscape = on;
  try { localStorage.setItem(LS_KEY, on ? '1' : '0'); } catch {}
  const de = document.documentElement;
  if (on) {
    try {
      const p = de.requestFullscreen ? de.requestFullscreen({ navigationUI: 'hide' }) : null;
      p?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}).finally(() => display.relayout());
    } catch { /* sem tela cheia aqui: o giro por CSS resolve */ }
  } else {
    try { screen.orientation?.unlock?.(); } catch {}
    try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch {}
  }
  display.relayout();
}

export function createRenderer(container) {
  const canvas = document.createElement('canvas');
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  canvas.id = 'screen';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;

  function layout() {
    const portrait = innerHeight > innerWidth;
    display.rotated = display.landscape && portrait;
    document.body.classList.toggle('land', display.landscape);
    document.body.classList.toggle('rot90', display.rotated);
    const W = display.rotated ? innerHeight : innerWidth;
    const H = display.rotated ? innerWidth : innerHeight;
    const st = container.style;
    if (display.rotated) {
      Object.assign(st, { top: '0px', left: `${innerWidth}px`, right: 'auto', bottom: 'auto', width: `${W}px`, height: `${H}px`, transformOrigin: 'top left', transform: 'rotate(90deg)' });
    } else {
      Object.assign(st, { top: '', left: '', right: '', bottom: '', width: '', height: '', transformOrigin: '', transform: '' });
    }
    const s = Math.min(W / VIEW_W, H / VIEW_H);
    // Normal: escala inteira quando sobra pouca borda (pixels perfeitos).
    // Modo deitado: ocupa o máximo da tela.
    const scale = display.landscape ? s : s >= 3 || Math.floor(s) / s > 0.85 ? Math.max(1, Math.floor(s)) : s;
    canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
    canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
  }
  display.relayout = layout;
  addEventListener('resize', layout);
  addEventListener('orientationchange', () => setTimeout(layout, 150));
  document.addEventListener('fullscreenchange', layout);
  layout();

  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect();
    // com o jogo girado 90°, o eixo X do jogo corre para baixo na tela
    const tap = display.rotated
      ? { x: (e.clientY - r.top) * VIEW_W / r.height, y: (r.right - e.clientX) * VIEW_H / r.width }
      : { x: (e.clientX - r.left) * VIEW_W / r.width, y: (e.clientY - r.top) * VIEW_H / r.height };
    if (e.pointerType === 'touch') input.setDevice('touch');
    input.pointerHeld = true;
    // botões que precisam agir dentro do próprio toque (ex.: tela cheia)
    if (input.immediateTap?.(tap.x, tap.y)) return;
    input.tap = tap;
  });

  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { input.pointerHeld = false; });
  return { canvas, ctx };
}

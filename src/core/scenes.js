// Gerenciador de cenas com transição em fade. Cada cena: enter/update/draw/exit.
import { VIEW_W, VIEW_H } from '../config.js';
import { input } from './input.js';

export const scenes = {
  current: null,
  next: null,
  fade: 0,        // 0 = visível, 1 = coberto
  fadeDir: 0,

  set(scene) { this.current?.exit?.(); this.current = scene; input.tap = null; scene.enter?.(); },

  go(factory) {
    if (this.fadeDir) return; // já trocando
    this.next = factory;
    this.fadeDir = 1;
  },

  update() {
    if (this.fadeDir === 1) {
      this.fade = Math.min(1, this.fade + 0.08);
      if (this.fade >= 1) { this.set(this.next()); this.next = null; this.fadeDir = -1; }
      return; // congela entrada durante o fade
    }
    if (this.fadeDir === -1) {
      this.fade = Math.max(0, this.fade - 0.08);
      if (this.fade <= 0) this.fadeDir = 0;
    }
    this.current?.update();
  },

  draw(ctx) {
    this.current?.draw(ctx);
    if (this.fade > 0) {
      ctx.globalAlpha = this.fade;
      ctx.fillStyle = '#2a2140';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.globalAlpha = 1;
    }
  },
};

export function startLoop(update, draw, step) {
  let acc = 0, last = performance.now();
  function frame(now) {
    acc += Math.min(0.1, (now - last) / 1000);
    last = now;
    let n = 0;
    while (acc >= step && n < 5) { update(); acc -= step; n++; }
    if (n === 5) acc = 0;
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

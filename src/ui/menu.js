// Lista de opções navegável por direcional, botão de confirmar ou toque/clique.
import { drawText, textWidth } from '../gfx/font.js';
import { S } from '../gfx/sprites.js';
import { sfx } from '../core/audio.js';

export class Menu {
  constructor(items, { x, y, spacing = 16, minW = 90, sel = 0, instant = false, maxVisible = 99 } = {}) {
    this.items = items; this.x = x; this.y = y; this.spacing = spacing; this.minW = minW; this.instant = instant;
    this.maxVisible = maxVisible; this.top = 0;     // rolagem para listas compridas
    this.sel = sel; this.t = 0; this.blink = 0;
  }
  rect(i) {
    const it = this.items[i];
    const s = it.big ? 2 : 1;
    const w = Math.max(this.minW, textWidth(it.label, s) + 20);
    const h = it.big ? 22 : 12;
    let y = this.y;
    for (let j = this.top; j < i; j++) y += (this.items[j].big ? 22 : 12) + (this.spacing - 12);
    return { x: this.x - w / 2, y, w, h, s };
  }
  move(d) {
    const n = this.items.length;
    for (let k = 0; k < n; k++) { this.sel = (this.sel + d + n) % n; if (!this.items[this.sel].disabled) break; }
    this.scrollToSel();
    sfx('move');
  }
  scrollToSel() {
    if (this.sel < this.top) this.top = this.sel;
    if (this.sel >= this.top + this.maxVisible) this.top = this.sel - this.maxVisible + 1;
  }
  visible(i) { return i >= this.top && i < this.top + this.maxVisible; }
  // devolve o item escolhido (ou null)
  update(input) {
    this.t++;
    if (this.blink > 0) { if (--this.blink === 0) return this.items[this.sel]; return null; }
    if (input.pressed.up) this.move(-1);
    if (input.pressed.down) this.move(1);
    let choose = input.pressed.confirm;
    const tap = input.consumeTap();
    this.scrollToSel();
    if (tap) this.items.forEach((it, i) => {
      if (!this.visible(i)) return;
      const r = this.rect(i);
      if (!it.disabled && tap.x >= r.x && tap.x <= r.x + r.w && tap.y >= r.y && tap.y <= r.y + r.h) { this.sel = i; choose = true; }
    });
    if (choose && !this.items[this.sel].disabled) {
      sfx('confirm');
      if (this.instant) return this.items[this.sel];
      this.blink = 8;   // piscadinha antes de confirmar
    }
    return null;
  }
  draw(ctx) {
    if (this.items.length > this.maxVisible) {      // setinhas de rolagem
      const r0 = this.rect(this.top), rl = this.rect(Math.min(this.items.length, this.top + this.maxVisible) - 1);
      ctx.fillStyle = '#ffe28a';
      if (this.top > 0) { ctx.fillRect(this.x - 1, r0.y - 5, 3, 1); ctx.fillRect(this.x, r0.y - 6, 1, 1); }
      if (this.top + this.maxVisible < this.items.length) { ctx.fillRect(this.x - 1, rl.y + rl.h + 3, 3, 1); ctx.fillRect(this.x, rl.y + rl.h + 4, 1, 1); }
    }
    this.items.forEach((it, i) => {
      if (!this.visible(i)) return;
      const r = this.rect(i);
      const on = i === this.sel;
      const flicker = on && this.blink && (this.blink >> 1) & 1;
      ctx.fillStyle = it.disabled ? '#5a4f75' : on ? (flicker ? '#ffffff' : '#ffb3c7') : it.dim ? '#5a4f75' : '#7b6aa8';
      ctx.fillRect(r.x + 1, r.y, r.w - 2, r.h);
      ctx.fillRect(r.x, r.y + 1, r.w, r.h - 2);
      ctx.fillStyle = it.disabled ? '#4a4060' : on ? '#ff8fae' : '#6a5a96';
      ctx.fillRect(r.x + 1, r.y + r.h - 2, r.w - 2, 2);
      const col = it.disabled || (it.dim && !on) ? '#8f84a8' : on ? '#2a2140' : '#f7f3ff';
      if (it.icon) ctx.drawImage(it.icon, Math.round(r.x + 2), Math.round(r.y));
      drawText(ctx, it.label, r.x + r.w / 2, r.y + (r.h - 5 * r.s) / 2 - (it.big ? 1 : 0), { color: col, scale: r.s, align: 'center', shadow: on ? null : '#2a2140' });
      if (it.tag) drawText(ctx, it.tag, r.x + r.w + 4, r.y + (r.h - 5) / 2, { color: '#d6cdee' });
      if (on && !it.disabled) {
        const bob = (this.t >> 4) & 1;
        ctx.drawImage(S.heart, Math.round(r.x - 13 - bob), Math.round(r.y + r.h / 2 - 4));
      }
    });
  }
}

export function panel(ctx, x, y, w, h) {
  ctx.fillStyle = '#2a2140'; ctx.fillRect(x + 1, y - 1, w - 2, h + 2); ctx.fillRect(x - 1, y + 1, w + 2, h - 2);
  ctx.fillStyle = '#4a3f6b'; ctx.fillRect(x + 1, y, w - 2, h); ctx.fillRect(x, y + 1, w, h - 2);
  ctx.fillStyle = '#5c4f82'; ctx.fillRect(x + 2, y + 2, w - 4, 1);
}

// Botão "< VOLTAR" sempre visível (toque/clique). Teclado/controle continuam usando ESC/B.
export class BackButton {
  constructor(x = 4, y = 4, label = '< VOLTAR') { this.x = x; this.y = y; this.label = label; this.w = textWidth(label) + 10; this.h = 13; }
  // true se o toque caiu no botão (área de toque um pouco maior que o desenho)
  hit(input) {
    const t = input.tap;
    if (!t || t.x < this.x - 6 || t.x > this.x + this.w + 6 || t.y < this.y - 6 || t.y > this.y + this.h + 6) return false;
    input.tap = null;
    sfx('back');
    return true;
  }
  draw(ctx) {
    const { x, y, w, h } = this;
    ctx.fillStyle = '#2a2140'; ctx.fillRect(x, y + 1, w, h - 2); ctx.fillRect(x + 1, y, w - 2, h);
    ctx.fillStyle = '#6a5a96'; ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    ctx.fillStyle = '#7b6aa8'; ctx.fillRect(x + 1, y + 1, w - 2, 1);
    drawText(ctx, this.label, x + w / 2, y + 4, { align: 'center', color: '#fff6d6', shadow: null });
  }
}

// BANNER: giros com pity, animação de cápsula e revelação especial dourada/roxa.
import { VIEW_W, VIEW_H } from '../config.js';
import { input } from '../core/input.js';
import { scenes } from '../core/scenes.js';
import { save } from '../core/save.js';
import { sfx, playMusic } from '../core/audio.js';
import { setTouchGameplay } from '../core/touch.js';
import { drawText } from '../gfx/font.js';
import { S, CAT_AX } from '../gfx/sprites.js';
import { drawSprite, flashOf } from '../gfx/pixel.js';
import { Menu, panel, BackButton } from '../ui/menu.js';
import { BANNER, PRIZE_TABLE } from '../data/banner.js';
import { FURNITURE } from '../data/catalog.js';
import { SPELL_BY_ID } from '../entities/equipment.js';
import { pullMany, featuredChance, untilGuaranteed } from '../gacha/gacha.js';
import { previewSprite } from './house.js';
import { SCN } from './registry.js';
import { DEV } from '../config.js';

const COLORS = { blue: ['#9fd0ff', '#4a6fd6'], purple: ['#d9a8ff', '#7a3fb8'], gold: ['#ffd75e', '#b8860b'] };
const RANK = { blue: 0, purple: 1, gold: 2 };

export function resultLabel(r) {
  switch (r.kind) {
    case 'char': return 'BANANI!';
    case 'dupe': return `+${r.amount} MOEDAS`;
    case 'coins': return `+${r.amount} MOEDAS`;
    case 'spell': return SPELL_BY_ID[r.id].name;
    default: return FURNITURE[r.id].name;
  }
}
function resultIcon(r) {
  if (r.kind === 'char') return S.banani.happy;
  if (r.kind === 'coins' || r.kind === 'dupe') return S.coin[0];
  if (r.kind === 'spell') return S.icons[r.id];
  return previewSprite(r.id);
}
// desenha um ícone cabendo numa caixa
function fitIcon(ctx, img, cx, cy, box) {
  const k = Math.min(box / img.width, box / img.height, 2);
  const w = Math.round(img.width * k), h = Math.round(img.height * k);
  ctx.drawImage(img, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h);
}

export class BannerScene {
  constructor() {
    this.t = 0; this.state = 'idle'; this.parts = [];
    this.results = null; this.animT = 0;
    this.buildMenu();
  }
  enter() { setTouchGameplay(false); this.back = new BackButton(); playMusic('banner'); }
  buildMenu() {
    const sp = save.data.gacha.spins;
    this.menu = new Menu([
      { label: 'GIRAR 1X', id: 'x1', tag: '1', dim: sp < 1 },
      { label: 'GIRAR 10X', id: 'x10', tag: '10', dim: sp < 10 },
      { label: 'PRÊMIOS E CHANCES', id: 'info' },
    ], { x: 232, y: 116, spacing: 15, minW: 120, instant: true, sel: this.menu?.sel ?? 0 });
  }
  say(m) { this.msg = m; this.msgT = 120; }

  pull(n) {
    const res = pullMany(n);
    if (!res) { sfx('fail'); this.say(`FALTAM GIROS! CADA CHEFE DÁ ${BANNER.spinsPerBoss}`); return; }
    this.results = res;
    this.best = res.reduce((b, r) => (RANK[r.rarity] > RANK[b] ? r.rarity : b), 'blue');
    this.state = 'anim'; this.animT = 0; this.parts = [];
    sfx('spin');
  }

  update() {
    this.t++;
    if (this.msgT > 0) this.msgT--;
    for (const p of this.parts) { p.x += p.vx; p.y += p.vy; p.vy += p.g || 0; p.life--; }
    this.parts = this.parts.filter(p => p.life > 0);
    const tap = input.tap;
    const go = input.pressed.confirm || input.pressed.attack || input.pressed.jump || !!tap;
    if (this.state === 'idle') {
      if (this.back.hit(input) || input.pressed.back) { scenes.go(SCN.mainMenu); return; }
      const it = this.menu.update(input);
      if (it?.id === 'x1') this.pull(1);
      if (it?.id === 'x10') this.pull(10);
      if (it?.id === 'info') { this.state = 'info'; input.tap = null; }
      if (this.t % 6 === 0) this.parts.push({ x: 20 + Math.random() * 110, y: 150, vx: 0, vy: -0.4 - Math.random() * 0.4, life: 120, c: Math.random() < 0.5 ? '#ffd75e' : '#d9a8ff' });
      return;
    }
    if (this.state === 'info') { if (go || input.pressed.back || this.back.hit(input)) { input.tap = null; this.state = 'idle'; sfx('back'); } return; }
    if (this.state === 'anim') {
      this.animT++;
      const gold = this.best === 'gold';
      const end = gold ? 200 : 75;
      if (this.animT === 40) sfx(gold ? 'pullGold' : this.best === 'purple' ? 'pullRare' : 'pull');
      if (this.animT === (gold ? 150 : 60)) this.burst(VIEW_W / 2, VIEW_H / 2, gold);
      if (gold && this.animT > 60 && this.animT % 3 === 0) {          // espiral dourada e roxa
        const a = this.animT * 0.2;
        this.parts.push({ x: VIEW_W / 2 + Math.cos(a) * 70, y: VIEW_H / 2 + Math.sin(a) * 50, vx: -Math.cos(a) * 1.2, vy: -Math.sin(a) * 0.9, life: 50, c: (this.animT >> 3) & 1 ? '#ffd75e' : '#b07ad9' });
      }
      if (go && this.animT > 20) { input.tap = null; this.animT = Math.max(this.animT, end); }
      if (this.animT >= end) { this.state = 'results'; this.revealT = 0; this.buildMenu(); if (gold) sfx('victory'); }
      return;
    }
    if (this.state === 'results') {
      this.revealT++;
      const n = this.results.length;
      if (n > 1 && this.revealT % 6 === 0 && this.revealT / 6 <= n) { const r = this.results[this.revealT / 6 - 1]; sfx(r.rarity === 'blue' ? 'coin' : 'spell'); }
      if (go && this.revealT > 15) { input.tap = null; this.state = 'idle'; this.results = null; }
    }
  }
  burst(x, y, gold) {
    for (let i = 0; i < (gold ? 60 : 30); i++) {
      const a = Math.random() * 6.28, s = 1 + Math.random() * 3;
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0.04, life: 40 + Math.random() * 30, c: gold ? (i % 2 ? '#ffd75e' : '#b07ad9') : COLORS[this.best][0] });
    }
  }

  // ---------------- desenho ----------------
  drawBg(ctx, t) {
    // listras diagonais douradas e roxas
    ctx.fillStyle = '#3a2a5a'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    for (let i = -10; i < 30; i++) {
      ctx.fillStyle = i % 2 ? '#4a3470' : '#5a3a80';
      const x = i * 20 + ((t * 0.3) % 40);
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 20, 0); ctx.lineTo(x - 70, VIEW_H); ctx.lineTo(x - 90, VIEW_H); ctx.fill();
    }
  }
  drawRays(ctx, cx, cy, t, cols, alpha = 0.35) {
    ctx.globalAlpha = alpha;
    for (let i = 0; i < 12; i++) {
      const a = t * 0.01 + i / 12 * Math.PI * 2;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 260, cy + Math.sin(a) * 260); ctx.lineTo(cx + Math.cos(a + 0.18) * 260, cy + Math.sin(a + 0.18) * 260); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  drawParts(ctx) { for (const p of this.parts) { ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); } }

  draw(ctx) {
    const g = save.data.gacha;
    this.drawBg(ctx, this.t);
    if (this.state === 'idle' || this.state === 'info') {
      this.drawRays(ctx, 72, 92, this.t, ['#ffd75e', '#d9a8ff'], 0.18);
      this.drawParts(ctx);
      // o Banani em destaque
      ctx.fillStyle = 'rgba(42,33,64,0.6)'; ctx.fillRect(22, 126, 100, 8);
      ctx.save(); ctx.translate(72, 128); ctx.scale(3, 3);
      drawSprite(ctx, S.banani[(this.t >> 5) & 1 ? 'idle1' : 'idle0'], 0, Math.round(Math.sin(this.t * 0.05)), 1, false, CAT_AX);
      ctx.restore();
      drawText(ctx, 'DESTAQUE', 72, 138, { align: 'center', color: '#ffd75e' });
      drawText(ctx, 'GOLPES FÍSICOS', 72, 148, { align: 'center', color: '#fff6d6' });
      drawText(ctx, 'INVESTIDA VELOZ', 72, 156, { align: 'center', color: '#d6cdee' });

      drawText(ctx, BANNER.title, 232, 8, { align: 'center', scale: 2, color: '#ffd75e', shadow: '#7a3fb8' });
      panel(ctx, 160, 28, 146, 78);
      ctx.drawImage(S.spellOrb[(this.t >> 4) & 1], 168, 34);
      drawText(ctx, DEV ? 'GIROS: INFINITOS (DEV)' : `GIROS: ${g.spins}`, 186, 38, { color: DEV ? '#7fcf9a' : '#fff6d6' });
      if (save.hasChar('banani')) {
        drawText(ctx, 'VOCÊ JÁ TEM O BANANI!', 233, 56, { align: 'center', color: '#a8e6b0' });
        drawText(ctx, `REPETIDO = ${BANNER.dupeCoins} MOEDAS`, 233, 66, { align: 'center', color: '#d6cdee' });
      } else {
        drawText(ctx, `GARANTIDO EM ${untilGuaranteed()} GIROS`, 233, 56, { align: 'center', color: '#ffd75e' });
        ctx.fillStyle = '#2a2140'; ctx.fillRect(170, 66, 126, 6);
        ctx.fillStyle = g.pity >= BANNER.softAt ? '#ffd75e' : '#d9a8ff'; ctx.fillRect(171, 67, Math.round(124 * g.pity / BANNER.hardAt), 4);
        ctx.fillStyle = '#fff6d6'; ctx.fillRect(171 + Math.round(124 * BANNER.softAt / BANNER.hardAt), 65, 1, 8);
      }
      drawText(ctx, `CHANCE AGORA: ${Math.round(featuredChance() * 100)}%`, 233, 82, { align: 'center', color: '#fff6d6' });
      drawText(ctx, `CADA CHEFE DÁ ${BANNER.spinsPerBoss} GIROS`, 233, 94, { align: 'center', color: '#a99cc9' });
      this.menu.draw(ctx);
      this.back.draw(ctx);
      if (this.msgT > 0) drawText(ctx, this.msg, 232, 168, { align: 'center', color: '#ffb3c7' });
      if (this.state === 'info') this.drawInfo(ctx);
      return;
    }
    if (this.state === 'anim') return this.drawAnim(ctx);
    this.drawResults(ctx);
  }

  drawInfo(ctx) {
    ctx.fillStyle = 'rgba(30,22,48,0.9)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(ctx, 20, 14, 280, 152);
    drawText(ctx, 'PRÊMIOS E CHANCES', VIEW_W / 2, 20, { align: 'center', color: '#ffd75e' });
    const total = PRIZE_TABLE.reduce((s, [, w]) => s + w, 0);
    const names = { coins: '10 MOEDAS', furniture: 'MÓVEL COMUM', plush: 'PELÚCIA EXCLUSIVA', spell: 'FEITIÇO (OU 30 MOEDAS)', themed: 'MÓVEL TEMÁTICO DO BANANI' };
    const lines = [
      ['BANANI (DESTAQUE)', '', '#ffd75e'],
      [`  GIROS 1 A ${BANNER.softAt}`, `${BANNER.rateLow * 100}%`, '#fff6d6'],
      [`  GIROS ${BANNER.softAt + 1} A ${BANNER.hardAt - 1}`, `${BANNER.rateHigh * 100}%`, '#fff6d6'],
      [`  GIRO ${BANNER.hardAt}`, 'GARANTIDO', '#ffd75e'],
      ['SE NÃO VIER O BANANI:', '', '#d9a8ff'],
      ...PRIZE_TABLE.map(([k, w]) => [`  ${names[k]}`, `${Math.round(w / total * 100)}%`, '#fff6d6']),
      ['O PITY ZERA QUANDO O BANANI VEM.', '', '#a99cc9'],
      ['GANHAR O BANANI LIBERA O QUARTO DELE.', '', '#a8e6b0'],
    ];
    lines.forEach(([l, r, c], i) => {
      drawText(ctx, l, 30, 34 + i * 10, { color: c });
      if (r) drawText(ctx, r, 290, 34 + i * 10, { align: 'right', color: c });
    });
    this.back.draw(ctx);
  }

  drawAnim(ctx) {
    const t = this.animT, gold = this.best === 'gold', [c1, c2] = COLORS[this.best];
    ctx.fillStyle = 'rgba(20,14,34,0.85)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    const cx = VIEW_W / 2;
    if (gold && t > 60) this.drawRays(ctx, cx, VIEW_H / 2, t * 4, ['#ffd75e', '#b07ad9'], Math.min(0.55, (t - 60) / 80));
    // cápsula-gatinho caindo e quicando
    const fall = Math.min(1, t / 30);
    let y = -20 + fall * (VIEW_H / 2 + 20);
    if (t > 30 && t < 45) y -= Math.sin((t - 30) / 15 * Math.PI) * 14;
    const wob = t > 45 ? Math.sin(t * 0.9) * Math.min(3, (t - 45) / 6) : 0;
    const popAt = gold ? 150 : 60;
    if (t < popAt) {
      const r = 16 + (gold && t > 60 ? Math.sin(t * 0.3) * 2 + (t - 60) / 20 : 0);
      ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(cx + wob, y, r + 2, 0, 6.28); ctx.fill();
      ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(cx + wob, y + 3, r, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx + wob, y, r - 3, Math.PI, 0); ctx.fill();
      ctx.fillStyle = c1;                                    // orelhinhas
      ctx.beginPath(); ctx.moveTo(cx + wob - r + 3, y - r + 6); ctx.lineTo(cx + wob - r + 6, y - r - 6); ctx.lineTo(cx + wob - 4, y - r + 1); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx + wob + r - 3, y - r + 6); ctx.lineTo(cx + wob + r - 6, y - r - 6); ctx.lineTo(cx + wob + 4, y - r + 1); ctx.fill();
      ctx.fillStyle = '#2a2140'; ctx.fillRect(Math.round(cx + wob - 6), Math.round(y - 4), 2, 2); ctx.fillRect(Math.round(cx + wob + 4), Math.round(y - 4), 2, 2);
    }
    if (gold && t > 70 && t < popAt) {
      drawText(ctx, '!!!', cx, 30, { align: 'center', scale: 2, color: (t >> 2) & 1 ? '#ffd75e' : '#d9a8ff' });
    }
    if (t >= popAt - 4 && t < popAt + 6) { ctx.fillStyle = `rgba(255,255,255,${1 - Math.abs(t - popAt) / 6})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
    this.drawParts(ctx);
    if (gold && t > popAt) {   // silhueta antes de mostrar
      const k = Math.min(1, (t - popAt) / 30);
      ctx.save(); ctx.translate(cx, 130); ctx.scale(2 + k * 2, 2 + k * 2);
      drawSprite(ctx, S.banani.happy, 0, 0, 1, true, CAT_AX);
      ctx.restore();
    }
    drawText(ctx, 'TOQUE PARA PULAR', cx, 168, { align: 'center', color: '#6a5a96', shadow: null });
  }

  drawResults(ctx) {
    const res = this.results, gold = this.best === 'gold';
    ctx.fillStyle = 'rgba(20,14,34,0.8)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (res.length === 1) {
      const r = res[0], [c1, c2] = COLORS[r.rarity];
      if (r.kind === 'char') {
        this.drawRays(ctx, VIEW_W / 2, 90, this.t * 2, ['#ffd75e', '#b07ad9'], 0.4);
        this.drawParts(ctx);
        ctx.save(); ctx.translate(VIEW_W / 2, 118); ctx.scale(4, 4);
        drawSprite(ctx, S.banani[(this.t >> 4) & 1 ? 'happy' : 'idle0'], 0, 0, 1, false, CAT_AX);
        ctx.restore();
        drawText(ctx, 'NOVO GATINHO: BANANI!', VIEW_W / 2, 14, { align: 'center', scale: 2, color: '#ffd75e', shadow: '#7a3fb8' });
        drawText(ctx, 'ELE GANHOU UM QUARTO NA CASINHA!', VIEW_W / 2, 134, { align: 'center', color: '#d9a8ff' });
        drawText(ctx, 'JÁ PODE JOGAR COM ELE NO RUN', VIEW_W / 2, 146, { align: 'center', color: '#fff6d6' });
        return;
      }
      panel(ctx, 100, 36, 120, 104);
      ctx.fillStyle = c2; ctx.fillRect(104, 40, 112, 70); ctx.fillStyle = c1; ctx.fillRect(106, 42, 108, 66);
      fitIcon(ctx, resultIcon(r), 160, 75, 56);
      drawText(ctx, resultLabel(r), 160, 116, { align: 'center', color: '#fff6d6' });
      drawText(ctx, r.kind === 'furniture' || r.kind === 'plush' || r.kind === 'themed' ? 'FOI PARA O ESTOQUE DA CASINHA' : r.kind === 'spell' ? 'FEITIÇO NOVO!' : '', 160, 128, { align: 'center', color: '#a99cc9' });
      this.drawParts(ctx);
      return;
    }
    // 10 giros: grade 5x2 revelando um por um
    if (gold) this.drawRays(ctx, VIEW_W / 2, 90, this.t, ['#ffd75e', '#b07ad9'], 0.2);
    drawText(ctx, 'RESULTADO DOS 10 GIROS', VIEW_W / 2, 8, { align: 'center', color: '#ffd75e' });
    res.forEach((r, i) => {
      if (this.revealT < (i + 1) * 6) return;
      const x = 22 + (i % 5) * 57, y = 24 + Math.floor(i / 5) * 72, [c1, c2] = COLORS[r.rarity];
      ctx.fillStyle = c2; ctx.fillRect(x, y, 52, 66); ctx.fillStyle = c1; ctx.fillRect(x + 2, y + 2, 48, 44);
      ctx.fillStyle = '#2a2140'; ctx.fillRect(x + 2, y + 46, 48, 18);
      fitIcon(ctx, resultIcon(r), x + 26, y + 24, 36);
      const label = resultLabel(r);
      const words = label.length > 11 ? [label.slice(0, label.lastIndexOf(' ', 11) > 0 ? label.lastIndexOf(' ', 11) : 11), label.slice((label.lastIndexOf(' ', 11) > 0 ? label.lastIndexOf(' ', 11) : 11)).trim()] : [label];
      words.slice(0, 2).forEach((w, k) => drawText(ctx, w.slice(0, 12), x + 26, y + 49 + k * 7, { align: 'center', color: r.rarity === 'gold' ? '#ffd75e' : '#fff6d6', shadow: null }));
    });
    this.drawParts(ctx);
    if (this.revealT > 66) drawText(ctx, 'TOQUE PARA CONTINUAR', VIEW_W / 2, 172, { align: 'center', color: '#d6cdee' });
    void flashOf;
  }
}

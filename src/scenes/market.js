// MERCADO: compra de móveis, decoração, papéis, pets/plantas e comida.
import { VIEW_W } from '../config.js';
import { input } from '../core/input.js';
import { scenes } from '../core/scenes.js';
import { save } from '../core/save.js';
import { setTouchGameplay } from '../core/touch.js';
import { drawText, textWidth } from '../gfx/font.js';
import { drawBackground } from '../gfx/tiles.js';
import { S } from '../gfx/sprites.js';
import { drawSprite } from '../gfx/pixel.js';
import { Menu, panel, BackButton } from '../ui/menu.js';
import { FURNITURE, WALLPAPERS, INGREDIENTS, FOODS, SNACKS, SUPPLIES, SHOP_TABS } from '../data/catalog.js';
import * as H from '../house/houseLogic.js';
import { previewSprite } from './house.js';
import { SCN } from './registry.js';
import { playMusic, sfx } from '../core/audio.js';

function tabEntries(tab) {
  switch (tab) {
    case 'moveis': case 'decor': case 'banho':
      return Object.entries(FURNITURE).filter(([, d]) => d.cat === tab).map(([id, d]) => ({ kind: 'furniture', id, name: d.name, desc: d.desc }));
    case 'vida':
      return [
        ...Object.entries(FURNITURE).filter(([, d]) => d.cat === 'vida').map(([id, d]) => ({ kind: 'furniture', id, name: d.name, desc: d.desc })),
        ...Object.entries(SUPPLIES).map(([id, d]) => ({ kind: 'supply', id, name: d.name, desc: d.desc })),
      ];
    case 'papel':
      return Object.entries(WALLPAPERS).filter(([, d]) => d.price > 0 && !d.hidden).map(([id, d]) => ({ kind: 'wallpaper', id, name: d.name, desc: 'TROQUE NA CASINHA.' }));
    case 'cozinha':
      return [
        ...Object.entries(INGREDIENTS).map(([id, d]) => ({ kind: 'ingredient', id, name: d.name, desc: 'INGREDIENTE PARA RECEITAS.' })),
        ...Object.keys(SNACKS).map(id => ({ kind: 'snack', id, name: FOODS[id].name, desc: `PRONTO! CURA ${FOODS[id].heal}.` })),
      ];
  }
  return [];
}
function iconOf(e) {
  if (e.kind === 'ingredient') return S.ing[e.id];
  if (e.kind === 'snack') return S.food[e.id];
  if (e.kind === 'supply') return S.ing.fishFood;
  return null;
}

export class MarketScene {
  constructor() { this.t = 0; this.tab = 0; this.msg = ''; this.msgT = 0; this.build(); }
  enter() { setTouchGameplay(false); this.back = new BackButton(4, 6); playMusic('house'); }
  build(sel = 0) {
    this.entries = tabEntries(SHOP_TABS[this.tab].id);
    this.menu = new Menu([
      ...this.entries.map(e => ({ label: e.name, icon: iconOf(e), entry: e, tag: String(H.priceOf(e.kind, e.id)), dim: !H.canBuy(e.kind, e.id) })),
      { label: 'VOLTAR', id: 'back' },
    ], { x: 66, y: 32, spacing: 14, minW: 104, instant: true, sel, maxVisible: 8 });
  }
  tabX(i) { return 50 + i * 45; }
  update() {
    this.t++;
    if (this.msgT > 0) this.msgT--;
    if (this.back.hit(input) || input.pressed.back || input.pressed.pause) { scenes.go(SCN.mainMenu); return; }
    if (input.pressed.left || input.pressed.right) {
      this.tab = (this.tab + (input.pressed.right ? 1 : SHOP_TABS.length - 1)) % SHOP_TABS.length;
      this.build(); return;
    }
    if (input.tap && input.tap.y < 22) {               // toque nas abas
      const tap = input.consumeTap();
      const i = SHOP_TABS.findIndex((_, k) => tap.x >= this.tabX(k) && tap.x < this.tabX(k) + 43);
      if (i >= 0) { this.tab = i; this.build(); }
      return;
    }
    const it = this.menu.update(input);
    if (!it) return;
    if (it.id === 'back') { scenes.go(SCN.mainMenu); return; }
    const e = it.entry;
    if (e.kind === 'wallpaper' && H.ownedCount('wallpaper', e.id)) { this.say('VOCÊ JÁ TEM ESSE'); return; }
    if (H.buy(e.kind, e.id)) {
      this.say(e.kind === 'furniture' ? `COMPRADO! ESTÁ GUARDADO PARA DECORAR` : 'COMPRADO!');
      this.build(this.menu.sel);
    } else this.say('MOEDAS INSUFICIENTES');
  }
  say(m) { this.msg = m; this.msgT = 100; }
  draw(ctx) {
    drawBackground(ctx, this.t * 0.2, 2);
    ctx.fillStyle = 'rgba(42,33,64,0.35)'; ctx.fillRect(0, 0, VIEW_W, 180);
    SHOP_TABS.forEach((tb, i) => {
      const on = i === this.tab, x = this.tabX(i);
      ctx.fillStyle = on ? '#ffb3c7' : '#4a3f6b'; ctx.fillRect(x, 6, 43, 13);
      drawText(ctx, tb.name, x + 21, 10, { align: 'center', color: on ? '#2a2140' : '#d6cdee', shadow: on ? null : '#2a2140' });
    });
    this.back.draw(ctx);
    this.menu.draw(ctx);
    const coinsTxt = String(save.data.coins);
    drawText(ctx, coinsTxt, VIEW_W - 8, 168, { align: 'right', color: '#ffe28a' });
    ctx.drawImage(S.coin[0], VIEW_W - 20 - textWidth(coinsTxt), 166);

    const cur = this.menu.items[this.menu.sel];
    panel(ctx, 140, 28, 174, 126);
    if (!cur.entry) { drawText(ctx, 'VOLTAR AO MENU', 227, 88, { align: 'center', color: '#d6cdee' }); }
    else {
      const e = cur.entry;
      // vitrine
      ctx.fillStyle = '#3a3058'; ctx.fillRect(148, 36, 158, 58);
      if (e.kind === 'furniture') drawSprite(ctx, previewSprite(e.id), 227, FURNITURE[e.id].layer === 'wall' ? 82 : 90);
      else if (e.kind === 'wallpaper') { ctx.fillStyle = ctx.createPattern(S.wall[e.id], 'repeat'); ctx.fillRect(196, 42, 62, 46); }
      else { ctx.save(); ctx.translate(215, 52); ctx.scale(2, 2); ctx.drawImage(iconOf(e), 0, 0); ctx.restore(); }
      drawText(ctx, e.name, 150, 100, { color: '#fff6d6' });
      drawText(ctx, e.desc, 150, 112, { color: '#d6cdee' });
      if (e.kind === 'furniture') drawText(ctx, `OCUPA ${FURNITURE[e.id].w} ESPAÇO${FURNITURE[e.id].w > 1 ? 'S' : ''}`, 150, 122, { color: '#a99cc9' });
      drawText(ctx, `PREÇO: ${H.priceOf(e.kind, e.id)}`, 150, 140, { color: '#ffe28a' });
      drawText(ctx, `TEM: ${H.ownedCount(e.kind, e.id)}`, 306, 140, { align: 'right', color: '#a8e6b0' });
    }
    const hint = this.msgT > 0 ? this.msg : input.device === 'touch' ? 'TOQUE NAS ABAS E 2X PARA COMPRAR' : '< > ABAS   CIMA/BAIXO ITENS   CONFIRMA: COMPRAR';
    drawText(ctx, hint, 8, 168, { color: this.msgT > 0 ? '#ffb3c7' : '#d6cdee' });
  }
}

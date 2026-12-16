// Tela de FEITIÇOS: ver o que já tem, equipar e desequipar (5 espaços).
import { VIEW_W } from '../config.js';
import { input } from '../core/input.js';
import { scenes } from '../core/scenes.js';
import { save } from '../core/save.js';
import { setTouchGameplay } from '../core/touch.js';
import { drawText } from '../gfx/font.js';
import { drawBackground } from '../gfx/tiles.js';
import { S } from '../gfx/sprites.js';
import { Menu, panel, BackButton } from '../ui/menu.js';
import { SPELLS, SLOT_COUNT } from '../entities/equipment.js';
import { SCN } from './registry.js';
import { playMusic, sfx } from '../core/audio.js';

export class SpellsScene {
  constructor() {
    this.t = 0; this.msg = ''; this.msgT = 0;
    this.menu = new Menu(this.items(), { x: 72, y: 46, spacing: 14, minW: 108, instant: true, maxVisible: 7 });
  }
  items() {
    return [
      ...SPELLS.map(sp => {
        const owned = save.hasSpell(sp.id);
        return { id: sp.id, label: owned ? sp.name : '???', dim: !owned, icon: owned ? S.icons[sp.id] : S.icons.locked, tag: save.isEquipped(sp.id) ? 'ON' : '' };
      }),
      { id: 'back', label: 'VOLTAR' },
    ];
  }
  enter() { setTouchGameplay(false); this.back = new BackButton(); playMusic('title'); }
  say(m) { this.msg = m; this.msgT = 90; }
  update() {
    this.t++;
    if (this.msgT > 0) this.msgT--;
    if (this.back.hit(input) || input.pressed.back) { scenes.go(SCN.mainMenu); return; }
    const it = this.menu.update(input);
    if (!it) return;
    if (it.id === 'back') { scenes.go(SCN.mainMenu); return; }
    if (!save.hasSpell(it.id)) { this.say('ENCONTRE EM BAÚS E CHEFES!'); return; }
    if (!save.toggleEquip(it.id, SLOT_COUNT)) this.say('OS 5 ESPAÇOS ESTÃO CHEIOS');
    const sel = this.menu.sel;
    this.menu.items = this.items();
    this.menu.sel = sel;
  }
  draw(ctx) {
    drawBackground(ctx, this.t * 0.2);
    this.back.draw(ctx);
    drawText(ctx, 'FEITIÇOS', VIEW_W / 2, 6, { align: 'center', scale: 2, color: '#fff6d6', shadow: '#6a5a96' });
    drawText(ctx, String(save.data.coins), VIEW_W - 8, 7, { align: 'right', color: '#ffe28a' });
    ctx.drawImage(S.coin[0], VIEW_W - 20 - String(save.data.coins).length * 4, 5);

    // os 5 espaços
    const eq = save.data.equipped;
    for (let i = 0; i < SLOT_COUNT; i++) {
      const x = VIEW_W / 2 - SLOT_COUNT * 10 + i * 20 + 2, y = 24;
      ctx.fillStyle = '#2a2140'; ctx.fillRect(x - 1, y - 1, 18, 18);
      ctx.fillStyle = eq[i] ? '#9d8cff' : '#4a3f6b'; ctx.fillRect(x, y, 16, 16);
      if (eq[i]) ctx.drawImage(S.icons[eq[i]], x + 2, y + 2);
    }

    this.menu.draw(ctx);

    // painel de descrição
    const cur = this.menu.items[this.menu.sel];
    panel(ctx, 158, 46, 156, 104);
    if (cur.id === 'back') {
      drawText(ctx, 'VOLTAR AO MENU', 236, 92, { align: 'center', color: '#d6cdee' });
    } else {
      const sp = SPELLS.find(s => s.id === cur.id);
      const owned = save.hasSpell(sp.id);
      ctx.drawImage(owned ? S.icons[sp.id] : S.icons.locked, 166, 52);
      drawText(ctx, owned ? sp.name : 'BLOQUEADO', 182, 55, { color: '#fff6d6' });
      if (owned) sp.desc.forEach((line, i) => drawText(ctx, line, 166, 72 + i * 9, { color: '#d6cdee' }));
      else ['AINDA NÃO ENCONTRADO.', 'PROCURE EM BAÚS', 'OU DERROTE CHEFES.'].forEach((line, i) => drawText(ctx, line, 166, 72 + i * 9, { color: '#a99cc9' }));
      const status = !owned ? '' : save.isEquipped(sp.id) ? 'EQUIPADO (CONFIRME P/ TIRAR)' : 'CONFIRME PARA EQUIPAR';
      drawText(ctx, status, 236, 138, { align: 'center', color: save.isEquipped(sp.id) ? '#a8e6b0' : '#ffe28a' });
    }
    if (this.msgT > 0) drawText(ctx, this.msg, VIEW_W / 2, 164, { align: 'center', color: '#ffb3c7' });
    else drawText(ctx, `EQUIPADOS ${eq.length}/${SLOT_COUNT}`, VIEW_W / 2, 164, { align: 'center', color: '#fff6d6' });
  }
}

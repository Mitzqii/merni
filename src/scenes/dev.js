// Painel de testes (só existe na versão DEV).
import { VIEW_W } from '../config.js';
import { input } from '../core/input.js';
import { scenes } from '../core/scenes.js';
import { save } from '../core/save.js';
import { playMusic, sfx } from '../core/audio.js';
import { setTouchGameplay } from '../core/touch.js';
import { drawText } from '../gfx/font.js';
import { drawBackground } from '../gfx/tiles.js';
import { Menu, BackButton } from '../ui/menu.js';
import { FURNITURE } from '../data/catalog.js';
import { SCN } from './registry.js';

export const devFlags = { startAtBoss: false };

export class DevScene {
  constructor() { this.t = 0; this.msg = ''; this.msgT = 0; this.build(); }
  enter() { setTouchGameplay(false); this.back = new BackButton(); playMusic('title'); }
  build() {
    const g = save.data.gacha, has = g.chars.includes('banani');
    const sel = this.menu?.sel ?? 0;
    this.menu = new Menu([
      { id: 'banani', label: `BANANI: ${has ? 'LIBERADO' : 'BLOQUEADO'}` },
      { id: 'pity49', label: 'PRÓXIMO GIRO = GARANTIDO' },
      { id: 'pity0', label: `ZERAR PITY (AGORA ${g.pity})` },
      { id: 'boss', label: `MISSÃO COMEÇA NO CHEFE: ${devFlags.startAtBoss ? 'SIM' : 'NÃO'}` },
      { id: 'coins', label: '+1000 MOEDAS' },
      { id: 'pantry', label: 'ENCHER DESPENSA' },
      { id: 'all', label: 'GANHAR 1 DE CADA MÓVEL' },
      { id: 'litter', label: 'SUJAR CAIXINHA DE AREIA' },
      { id: 'reset', label: 'RESETAR SAVE DE TESTE' },
    ], { x: VIEW_W / 2, y: 30, spacing: 14, minW: 200, instant: true, sel, maxVisible: 9 });
  }
  say(m) { this.msg = m; this.msgT = 120; }
  update() {
    this.t++;
    if (this.msgT > 0) this.msgT--;
    if (this.back.hit(input) || input.pressed.back) { scenes.go(SCN.mainMenu); return; }
    const it = this.menu.update(input);
    if (!it) return;
    const d = save.data, g = d.gacha;
    switch (it.id) {
      case 'banani':
        if (g.chars.includes('banani')) { g.chars = g.chars.filter(c => c !== 'banani'); if (d.lastChar === 'banani') d.lastChar = 'mage'; this.say('BANANI BLOQUEADO: GIRE O BANNER PARA VER A REVELAÇÃO'); }
        else { g.chars.push('banani'); this.say('BANANI E O QUARTO LIBERADOS'); }
        break;
      case 'pity49': g.pity = 49; this.say('O PRÓXIMO GIRO DÁ O DESTAQUE'); break;
      case 'pity0': g.pity = 0; this.say('PITY ZERADO'); break;
      case 'boss': devFlags.startAtBoss = !devFlags.startAtBoss; this.say(devFlags.startAtBoss ? 'AS MISSÕES COMEÇAM NA PORTA DA ARENA' : 'MISSÕES NORMAIS'); break;
      case 'coins': d.coins += 1000; this.say(`MOEDAS: ${d.coins}`); break;
      case 'pantry': for (const k of Object.keys(d.ingredients).concat(['rice', 'seaweed', 'egg', 'milk', 'fish', 'strawberry', 'flour', 'banana'])) d.ingredients[k] = 30; d.house.petFood = 99; this.say('DESPENSA CHEIA'); break;
      case 'all': for (const [id, f] of Object.entries(FURNITURE)) if (f.cat !== 'souvenir') d.house.stock[id] = (d.house.stock[id] || 0) + 1; this.say('1 DE CADA MÓVEL NO ESTOQUE (DECORAR)'); break;
      case 'litter': d.house.litter = 3; this.say('CAIXINHA SUJA'); break;
      case 'reset': save.reset(); this.say('SAVE DE TESTE RESETADO'); break;
    }
    save.write(); sfx('confirm');
    this.build();
  }
  draw(ctx) {
    drawBackground(ctx, this.t * 0.2, 1);
    ctx.fillStyle = 'rgba(20,40,30,0.5)'; ctx.fillRect(0, 0, VIEW_W, 180);
    drawText(ctx, 'PAINEL DEV', VIEW_W / 2 + 20, 8, { align: 'center', scale: 2, color: '#7fcf9a' });
    this.menu.draw(ctx);
    this.back.draw(ctx);
    drawText(ctx, this.msgT > 0 ? this.msg : 'SAVE SEPARADO: NÃO MEXE NO JOGO DE VERDADE', VIEW_W / 2, 168, { align: 'center', color: this.msgT > 0 ? '#ffe28a' : '#a8e6b0' });
  }
}

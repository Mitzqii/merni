// Cena da missão: roda o World, desenha HUD e cuida de pausa / derrota / vitória.
import { VIEW_W, VIEW_H, TILE, COMBAT } from '../config.js';
import { input } from '../core/input.js';
import { scenes } from '../core/scenes.js';
import { setTouchGameplay, setTouchDash } from '../core/touch.js';
import { save } from '../core/save.js';
import { buildMods, SPELL_BY_ID } from '../entities/equipment.js';
import { FOODS } from '../data/catalog.js';
import { foodCount } from '../house/houseLogic.js';
import { drawText } from '../gfx/font.js';
import { S } from '../gfx/sprites.js';
import { renderLevel, drawBackground, drawGate, THEMES } from '../gfx/tiles.js';
import { Menu, panel, BackButton } from '../ui/menu.js';
import { World } from '../world/world.js';
import { generateLevel } from '../world/generator.js';
import { randomSeed } from '../world/rng.js';
import { CHARACTERS } from '../entities/characters.js';
import { SCN } from './registry.js';
import { playMusic, sfx } from '../core/audio.js';
import { DEV } from '../config.js';
import { devFlags } from './dev.js';

export class MissionScene {
  constructor(charId, seed = randomSeed()) {
    this.charId = charId;
    this.seed = seed;
    this.level = generateLevel(seed, { wins: save.data.stats.wins });              // fase nova, já validada pelo robô
    this.theme = this.level.theme ?? 0;
    this.mods = buildMods(save.data.equipped);
    this.world = new World(this.level, CHARACTERS[charId], this.mods);
    save.data.stats.runs++; save.write();
    if (DEV && devFlags.startAtBoss) {   // teste: começa na porta da arena
      const p = this.world.player;
      p.x = (this.level.arena.left - 4) * TILE; p.y = 12 * TILE - p.h - 20;
    }
    this.levelImg = renderLevel(this.world.map, this.theme);   // pré-renderizado antes do portão fechar
    this.state = 'play';        // play | paused | confirm | defeat | victory
    this.menu = null;
    this.t = 0; this.endT = 0;
    this.back = new BackButton();
  }
  enter() { setTouchDash(this.mods.dash || this.mods.airDash); setTouchGameplay(true); playMusic('mission'); }
  exit() { setTouchGameplay(false); }

  // chamado quando a janela perde o foco
  onBlur() { if (this.state === 'play') this.pause(); }

  pause() {
    sfx('pause');
    this.state = 'paused';
    setTouchGameplay(false);
    input.tap = null;
    this.menu = new Menu([
      { label: 'CONTINUAR', id: 'resume' },
      { label: 'REINICIAR MISSÃO', id: 'restart' },
      { label: 'MENU PRINCIPAL', id: 'exit' },
    ], { x: VIEW_W / 2, y: 70, spacing: 16, minW: 120 });
  }
  resume() { this.state = 'play'; this.menu = null; setTouchGameplay(true); }
  restart() { scenes.go(() => SCN.mission(this.charId, this.seed)); }   // nova tentativa da MESMA fase
  newStage() { scenes.go(() => SCN.mission(this.charId)); }             // fase nova
  toMenu() { scenes.go(SCN.mainMenu); }

  endScreen(kind) {
    sfx(kind === 'victory' ? 'victory' : 'defeat');
    playMusic(kind === 'victory' ? 'title' : 'house');
    this.state = kind;
    setTouchGameplay(false);
    input.tap = null;
    this.menu = new Menu([
      kind === 'victory' ? { label: 'NOVA FASE', id: 'new' } : { label: 'TENTAR DE NOVO', id: 'restart' },
      { label: 'MENU PRINCIPAL', id: 'menu' },
    ], { x: VIEW_W / 2, y: 106, spacing: 16, minW: 120 });
  }

  update() {
    this.t++;
    const w = this.world;
    switch (this.state) {
      case 'play': {
        if (input.pressed.pause) { this.pause(); return; }
        w.update(input);
        if (w.player.dead && w.player.deadT > 80) this.endScreen('defeat');
        if (w.victory && ++this.endT > 40 && (!w.pickups.length || this.endT > 160)) { save.data.stats.wins++; save.write(); this.endScreen('victory'); }
        break;
      }
      case 'paused': {   // tudo congelado: só o menu roda
        if (this.back.hit(input)) { this.resume(); return; }
        if (input.pressed.back || input.pressed.pause) { this.resume(); return; }
        const it = this.menu.update(input);
        if (it?.id === 'resume') this.resume();
        if (it?.id === 'restart') this.restart();
        if (it?.id === 'exit') {
          this.state = 'confirm';
          this.menu = new Menu([{ label: 'NÃO', id: 'no' }, { label: 'SIM, SAIR', id: 'yes' }], { x: VIEW_W / 2, y: 92, spacing: 16, minW: 90 });
        }
        break;
      }
      case 'confirm': {
        if (input.pressed.back || this.back.hit(input)) { this.pause(); return; }
        const it = this.menu.update(input);
        if (it?.id === 'no') this.pause();
        if (it?.id === 'yes') this.toMenu();
        break;
      }
      case 'defeat': case 'victory': {
        const it = this.menu.update(input);
        if (it?.id === 'restart') this.restart();
        if (it?.id === 'new') this.newStage();
        if (it?.id === 'menu') this.toMenu();
        break;
      }
    }
  }

  draw(ctx) {
    const w = this.world, cam = w.cam;
    const sx = w.shake ? Math.round((Math.random() - 0.5) * w.shake) : 0;
    const sy = w.shake ? Math.round((Math.random() - 0.5) * w.shake) : 0;
    const view = { x: Math.round(cam.x) + sx, y: Math.round(cam.y) + sy };

    drawBackground(ctx, view.x, this.theme);
    ctx.drawImage(this.levelImg, view.x, view.y, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
    if (w.gateClosed) drawGate(ctx, w.level.arena.gateX * TILE - view.x, -view.y, (w.map.h - 2) * TILE - view.y);

    for (const c of w.props) c.draw(ctx, view);
    for (const f of w.effects) f.draw(ctx, view);
    for (const e of w.enemies) e.draw(ctx, view);
    for (const b of w.bosses) if (!b.alive) b.draw(ctx, view);       // explosão final
    for (const it of w.pickups) it.draw(ctx, view);
    w.player.draw(ctx, view);
    for (const sm of w.summons) sm.draw(ctx, view);
    for (const s of w.projectiles) s.draw(ctx, view);
    for (const q of w.particles) {
      ctx.fillStyle = q.color;
      ctx.fillRect(Math.round(q.x - view.x), Math.round(q.y - view.y), q.life > 8 ? 2 : 1, q.life > 8 ? 2 : 1);
    }
    this.drawHud(ctx);
    this.drawOverlay(ctx);
  }

  drawHud(ctx) {
    const w = this.world, p = w.player;
    for (let i = 0; i < p.maxHp; i++) ctx.drawImage(i < p.hp ? S.heart : S.heartEmpty, 6 + i * 10, 6);
    drawText(ctx, p.char.name, 7, 18, { color: '#ffffff' });

    // habilidade secundária: ícone com recarga "enchendo"
    const cdMax = p.char.specialCd, cd = p.specialCd;
    ctx.fillStyle = '#2a2140'; ctx.fillRect(5, 26, 16, 16);
    ctx.fillStyle = cd ? '#4a3f6b' : '#7b6aa8'; ctx.fillRect(6, 27, 14, 14);
    ctx.drawImage(S.icons[p.char.specialIcon], 7, 28);
    if (cd) {
      const h = Math.ceil(14 * cd / cdMax);
      ctx.fillStyle = 'rgba(42,33,64,0.7)'; ctx.fillRect(6, 27, 14, h);
      drawText(ctx, String(Math.ceil(cd / 60)), 24, 31, { color: '#d6cdee' });
    }
    if (p.mods.shield) {   // escudinho
      ctx.globalAlpha = p.shieldReady ? 1 : 0.35;
      ctx.drawImage(S.icons.shield, 36, 28);
      ctx.globalAlpha = 1;
    }
    // barra de carga
    if (p.charge > COMBAT.chargeShowAfter) {
      const k = Math.min(1, p.charge / p.chargeNeeded), full = k >= 1;
      ctx.fillStyle = '#2a2140'; ctx.fillRect(5, 45, 42, 5);
      ctx.fillStyle = full ? ((this.t >> 2) & 1 ? '#ffffff' : p.char.chargeColor) : '#9d8cff';
      ctx.fillRect(6, 46, Math.round(40 * k), 3);
      if (full) drawText(ctx, 'SOLTE!', 50, 45, { color: '#ffe28a' });
    }
    // lancheira: próxima comida, quantas restam e quanto cura
    const nf = w.nextFood();
    if (nf) {
      ctx.drawImage(S.food[nf], VIEW_W - 64, 44);
      drawText(ctx, `X${foodCount()}`, VIEW_W - 50, 47, { color: '#fff6d6' });
      drawText(ctx, `+${FOODS[nf].heal}`, VIEW_W - 32, 47, { color: '#ff9fb8' });
      ctx.drawImage(S.heart, VIEW_W - 22, 45);
    }
    // moedas e feitiços equipados (canto direito)
    drawText(ctx, String(save.data.coins), VIEW_W - 8, 7, { align: 'right', color: '#ffe28a' });
    ctx.drawImage(S.coin[0], VIEW_W - 12 - String(save.data.coins).length * 4 - 8, 5);
    save.data.equipped.forEach((id, i) => ctx.drawImage(S.icons[id], VIEW_W - 18 - i * 13, 17));

    // avisos (feitiço novo etc.)
    const tst = w.toasts[0];
    if (tst && this.state === 'play') {
      ctx.globalAlpha = Math.min(1, tst.t / 20);
      drawText(ctx, tst.text, VIEW_W / 2, 52, { align: 'center', color: '#ffe28a' });
      ctx.globalAlpha = 1;
    }

    if (w.bossActive && (w.bossAlive || w.bosses.some(b => b.state === 'dying' && b.t <= 100))) {
      const bw = 160, x = (VIEW_W - bw) / 2, y = VIEW_H - 14, k = w.bossShownHp / w.bossMaxHp;
      const enr = w.bossHp <= w.bossMaxHp / 2;
      drawText(ctx, w.bossDef.name, VIEW_W / 2, y - 9, { align: 'center', color: w.bossDef.rare ? '#9fd0ff' : w.bossDef.cat ? '#ffb3c7' : '#ffe28a' });
      ctx.fillStyle = '#2a2140'; ctx.fillRect(x - 2, y - 2, bw + 4, 8);
      ctx.fillStyle = '#4a3f6b'; ctx.fillRect(x, y, bw, 4);
      ctx.fillStyle = enr ? '#ff7a8a' : '#f2a6d8'; ctx.fillRect(x, y, Math.round(bw * k), 4);
      ctx.fillStyle = '#ffffff55'; ctx.fillRect(x, y, Math.round(bw * k), 1);
    }

    // dica de controles nos primeiros segundos
    if (this.t < 420 && this.state === 'play') {
      const d = input.device;
      const txt = d === 'touch' ? 'SEGURE ATK OU CARGA POR 3S PARA O ATAQUE CARREGADO'
        : d === 'gamepad' ? 'A PULA  X ATACA/CARGA  B MAGIA  Y COME  RB DASH'
          : `${input.label('jump')} PULA  ${input.label('attack')} ATACA/CARGA  ${input.label('special')} MAGIA  E COME  SHIFT DASH`;
      ctx.globalAlpha = this.t > 360 ? (420 - this.t) / 60 : 1;
      drawText(ctx, txt, VIEW_W / 2, 30, { align: 'center', color: '#fff6d6' });
      ctx.globalAlpha = 1;
    }
  }

  drawOverlay(ctx) {
    if (this.state === 'play') return;
    ctx.fillStyle = 'rgba(42,33,64,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (this.state === 'paused') {
      panel(ctx, VIEW_W / 2 - 80, 40, 160, 104);
      drawText(ctx, 'PAUSA', VIEW_W / 2, 50, { align: 'center', scale: 2, color: '#fff6d6' });
      drawText(ctx, `FASE ${this.seed}  ${THEMES[this.theme].name}`, VIEW_W / 2, 132, { align: 'center', color: '#a99cc9' });
    } else if (this.state === 'confirm') {
      panel(ctx, VIEW_W / 2 - 100, 50, 200, 86);
      drawText(ctx, 'VOLTAR AO MENU PRINCIPAL?', VIEW_W / 2, 60, { align: 'center', color: '#fff6d6' });
      drawText(ctx, 'A MISSÃO ACABA AQUI, MAS MOEDAS', VIEW_W / 2, 72, { align: 'center', color: '#d6cdee' });
      drawText(ctx, 'E FEITIÇOS COLETADOS FICAM SALVOS.', VIEW_W / 2, 80, { align: 'center', color: '#d6cdee' });
    } else if (this.state === 'defeat') {
      drawText(ctx, 'NÃO FOI DESSA VEZ...', VIEW_W / 2, 60, { align: 'center', scale: 2, color: '#ffb3c7' });
      drawText(ctx, 'A MALDIÇÃO VENCEU ESTA RODADA', VIEW_W / 2, 80, { align: 'center', color: '#d6cdee' });
      this.drawRewards(ctx, 90);
    } else if (this.state === 'victory') {
      drawText(ctx, 'MISSÃO CONCLUÍDA!', VIEW_W / 2, 56, { align: 'center', scale: 2, color: '#ffe28a' });
      drawText(ctx, `${this.world.bossDef.name} FOI DERROTADO!`, VIEW_W / 2, 76, { align: 'center', color: '#d6cdee' });
      this.drawRewards(ctx, 88);
    }
    this.menu?.draw(ctx);
    if (this.state === 'paused' || this.state === 'confirm') this.back.draw(ctx);
  }

  drawRewards(ctx, y) {
    const r = this.world.run;
    if (!r.coins && !r.spells.length && !r.souvenirs.length && !r.spins) return;
    const parts = [];
    if (r.coins) parts.push(`+${r.coins} MOEDAS`);
    if (r.spins) parts.push(`+${r.spins} GIROS`);
    for (const id of r.spells) parts.push(`NOVO: ${SPELL_BY_ID[id].name}`);
    if (r.souvenirs.length) parts.push(`${r.souvenirs.length} SOUVENIR${r.souvenirs.length > 1 ? 'S' : ''}`);
    drawText(ctx, parts.join('   '), VIEW_W / 2, y, { align: 'center', color: '#ffe28a' });
  }
}

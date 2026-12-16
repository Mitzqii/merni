// Tela inicial, menu principal e seleção de personagem.
import { VIEW_W, VIEW_H, GAME_TITLE, GAME_SUBTITLE } from '../config.js';
import { input } from '../core/input.js';
import { scenes } from '../core/scenes.js';
import { setTouchGameplay } from '../core/touch.js';
import { display, setLandscapeMode, isTouchDevice } from '../core/renderer.js';
import { drawText } from '../gfx/font.js';
import { drawBackground } from '../gfx/tiles.js';
import { drawSprite } from '../gfx/pixel.js';
import { S, CAT_AX } from '../gfx/sprites.js';
import { Menu, panel, BackButton } from '../ui/menu.js';
import { CHARACTERS } from '../entities/characters.js';
import { SCN } from './registry.js';
import { save } from '../core/save.js';
import { playMusic, sfx } from '../core/audio.js';
import { DEV } from '../config.js';
import { backupInfo } from '../core/backup.js';

function ground(ctx) {
  ctx.fillStyle = '#a8e6b0'; ctx.fillRect(0, 150, VIEW_W, 3);
  ctx.fillStyle = '#7b6aa8'; ctx.fillRect(0, 153, VIEW_W, VIEW_H - 153);
  ctx.fillStyle = '#6a5a96'; for (let x = 0; x < VIEW_W; x += 16) ctx.fillRect(x, 160, 1, 20);
}

// ---------------- TÍTULO ----------------
const LAND_BTN = { x: VIEW_W - 112, y: 160, w: 106, h: 14 };
const inBtn = (x, y, b) => x >= b.x - 4 && x <= b.x + b.w + 4 && y >= b.y - 6 && y <= b.y + b.h + 6;

export class TitleScene {
  constructor() { this.t = 0; this.scroll = 0; this.showLand = isTouchDevice(); }
  enter() {
    setTouchGameplay(false);
    playMusic('title');
    // o botão do modo deitado age no próprio toque (exigência do navegador para tela cheia)
    input.immediateTap = (x, y) => {
      if (!this.showLand || !inBtn(x, y, LAND_BTN)) return false;
      setLandscapeMode(!display.landscape);
      return true;
    };
  }
  exit() { input.immediateTap = null; }
  update() {
    this.t++; this.scroll += 0.4;
    const tap = input.consumeTap();
    if (input.pressed.confirm || input.pressed.pause || input.pressed.jump || tap) scenes.go(SCN.mainMenu);
  }
  draw(ctx) {
    drawBackground(ctx, this.scroll);
    ground(ctx);
    const bob = Math.sin(this.t * 0.05) * 2;
    drawText(ctx, GAME_TITLE, VIEW_W / 2 + 2, 26 + bob, { scale: 4, align: 'center', color: '#6a5a96', shadow: null });
    drawText(ctx, GAME_TITLE, VIEW_W / 2, 24 + bob, { scale: 4, align: 'center', color: '#fff6d6', shadow: null });
    drawText(ctx, GAME_SUBTITLE, VIEW_W / 2, 50 + bob, { align: 'center', color: '#ffb3c7', shadow: '#6a5a96' });
    drawText(ctx, 'UMA AVENTURA FOFINHA E AMALDIÇOADA', VIEW_W / 2, 66, { align: 'center', color: '#4a3f6b', shadow: null });
    const walk = 'walk' + ((this.t >> 3) & 3);
    drawSprite(ctx, S.mage[walk], 140, 151, 1, false, CAT_AX);
    drawSprite(ctx, S.brawler[walk], 170, 151, -1, false, CAT_AX);
    if (save.hasChar('banani')) drawSprite(ctx, S.banani[walk], 200, 151, -1, false, CAT_AX);
    if ((this.t >> 5) & 1) {
      const lbl = input.device === 'touch' ? 'TOQUE PARA COMEÇAR' : `PRESSIONE ${input.label('confirm')}`;
      drawText(ctx, lbl, VIEW_W / 2, 104, { align: 'center', color: '#ffffff' });
    }
    drawText(ctx, 'START', VIEW_W / 2, 90, { align: 'center', scale: 1, color: '#ffb3c7' });
    if (backupInfo.restored && this.t < 600) drawText(ctx, 'PROGRESSO RESTAURADO DO BACKUP!', VIEW_W / 2, 122, { align: 'center', color: '#a8e6b0' });
    if (DEV) { ctx.fillStyle = '#2e8a4e'; ctx.fillRect(4, 4, 64, 13); drawText(ctx, 'VERSÃO DEV', 36, 8, { align: 'center', color: '#ffffff', shadow: null }); }
    if (this.showLand) {
      const b = LAND_BTN, on = display.landscape;
      ctx.fillStyle = '#2a2140'; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = on ? '#ffb3c7' : '#6a5a96'; ctx.fillRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      // celularzinho deitado
      ctx.fillStyle = on ? '#2a2140' : '#fff6d6'; ctx.fillRect(b.x + 4, b.y + 4, 11, 7);
      ctx.fillStyle = on ? '#ffb3c7' : '#6a5a96'; ctx.fillRect(b.x + 5, b.y + 5, 9, 5);
      drawText(ctx, `TELA DEITADA: ${on ? 'SIM' : 'NÃO'}`, b.x + 19, b.y + 5, { color: on ? '#2a2140' : '#fff6d6', shadow: null });
    }
  }
}

// ---------------- MENU PRINCIPAL ----------------
export class MainMenuScene {
  constructor() {
    this.t = 0;
    this.menu = new Menu([
      { label: 'RUN', big: true, go: () => SCN.select() },
      { label: 'BANNER', go: () => SCN.banner(), tag: save.data.gacha.spins ? `${save.data.gacha.spins} GIROS` : '' },
      { label: 'FEITIÇOS', go: () => SCN.spells() },
      { label: 'CASINHA', go: () => SCN.select('house') },
      { label: 'MERCADO', go: () => SCN.market() },
      { label: 'CONFIGURAÇÕES', go: () => SCN.settings() },
      ...(DEV ? [{ label: 'PAINEL DEV', go: () => SCN.dev() }] : []),
    ], { x: VIEW_W / 2, y: DEV ? 42 : 48, spacing: DEV ? 14 : 15, minW: 120 });
  }
  enter() { setTouchGameplay(false); this.back = new BackButton(); playMusic('title'); }
  update() {
    this.t++;
    if (this.back.hit(input) || input.pressed.back) { scenes.go(SCN.title); return; }
    const it = this.menu.update(input);
    if (it?.go) scenes.go(it.go);
  }
  draw(ctx) {
    drawBackground(ctx, this.t * 0.3);
    ground(ctx);
    this.back.draw(ctx);
    drawText(ctx, 'MENU PRINCIPAL', VIEW_W / 2, 30, { align: 'center', scale: 2, color: '#fff6d6', shadow: '#6a5a96' });
    this.menu.draw(ctx);
    drawText(ctx, String(save.data.coins), VIEW_W - 8, 7, { align: 'right', color: '#ffe28a' });
    ctx.drawImage(S.coin[0], VIEW_W - 20 - String(save.data.coins).length * 4, 5);
    drawSprite(ctx, S.mage[(this.t >> 5) & 1 ? 'idle1' : 'idle0'], 40, 151, 1, false, CAT_AX);
    drawSprite(ctx, S.brawler[(this.t >> 5) & 1 ? 'idle0' : 'idle1'], 280, 151, -1, false, CAT_AX);
  }
}

// ---------------- SELEÇÃO DE PERSONAGEM ----------------
export class SelectScene {
  constructor(target = 'mission') {
    this.t = 0; this.ids = ['mage', 'brawler', 'banani']; this.chosen = -1; this.target = target;
    this.sel = Math.max(0, this.ids.indexOf(save.data.lastChar));
    if (!save.hasChar(this.ids[this.sel])) this.sel = 0;
  }
  enter() { setTouchGameplay(false); this.back = new BackButton(4, 162); playMusic('title'); }
  slotX(i) { return 56 + i * 104; }
  locked(i) { return !save.hasChar(this.ids[i]); }
  update() {
    this.t++;
    if (this.chosen >= 0) {
      if (++this.chosenT > 24) {
        const id = this.ids[this.chosen];
        save.data.lastChar = id; save.write();
        scenes.go(() => (this.target === 'house' ? SCN.house(id) : SCN.mission(id)));
      }
      return;
    }
    if (this.back.hit(input) || input.pressed.back) { scenes.go(SCN.mainMenu); return; }
    if (input.pressed.left) { this.sel = (this.sel + 2) % 3; sfx('move'); }
    if (input.pressed.right) { this.sel = (this.sel + 1) % 3; sfx('move'); }
    let pick = input.pressed.confirm || input.pressed.attack;
    const tap = input.consumeTap();
    if (tap && tap.y > 30 && tap.y < 150) {
      const i = Math.max(0, Math.min(2, Math.floor((tap.x - 4) / 104)));
      if (i === this.sel) pick = true; else { this.sel = i; sfx('move'); }
    }
    if (pick) {
      if (this.locked(this.sel)) { sfx('fail'); this.lockMsg = 60; return; }
      sfx('confirm'); this.chosen = this.sel; this.chosenT = 0;
    }
    if (this.lockMsg > 0) this.lockMsg--;
  }
  draw(ctx) {
    drawBackground(ctx, this.t * 0.3);
    drawText(ctx, this.target === 'house' ? 'QUEM VAI PASSEAR?' : 'ESCOLHA SEU GATINHO', VIEW_W / 2, 10, { align: 'center', scale: 2, color: '#fff6d6', shadow: '#6a5a96' });
    const blurbs = { mage: 'TIRO VERMELHO', brawler: 'COMBO DE 3 GOLPES', banani: 'INVESTIDA VELOZ' };
    this.ids.forEach((id, i) => {
      const c = CHARACTERS[id], x = this.slotX(i), on = i === this.sel, lock = this.locked(i);
      panel(ctx, x - 48, 32, 96, 112);
      if (on) { ctx.fillStyle = lock ? '#8f84a8' : '#ffb3c7'; ctx.fillRect(x - 48, 32, 96, 2); ctx.fillRect(x - 48, 142, 96, 2); }
      ctx.fillStyle = '#3a3058'; ctx.fillRect(x - 30, 96, 60, 3);
      const pose = this.chosen === i ? 'jump' : on && !lock ? 'walk' + ((this.t >> 3) & 3) : 'idle0';
      ctx.save(); ctx.translate(x, 96); ctx.scale(2, 2);
      if (lock) ctx.globalAlpha = 0.35;
      drawSprite(ctx, S[c.sprite][pose], 0, this.chosen === i ? -Math.abs(Math.sin(this.chosenT * 0.25)) * 6 : 0, i === 2 ? -1 : 1, lock, CAT_AX);
      ctx.restore();
      drawText(ctx, lock ? '???' : c.name, x, 106, { align: 'center', scale: 2, color: on ? '#ffffff' : '#c9bde6' });
      drawText(ctx, lock ? 'GANHE NO BANNER' : c.role, x, 122, { align: 'center', color: on ? '#ffe28a' : '#a99cc9' });
      if (!lock) drawText(ctx, blurbs[id], x, 132, { align: 'center', color: '#d6cdee', shadow: null });
    });
    const hint = this.lockMsg > 0 ? 'ESSE GATINHO SAI NO BANNER!' : input.device === 'touch' ? 'TOQUE 2X PARA ESCOLHER' : input.device === 'gamepad' ? '< > ESCOLHER   A CONFIRMAR' : '< > ESCOLHER   ENTER CONFIRMAR';
    drawText(ctx, hint, VIEW_W / 2, 152, { align: 'center', color: this.lockMsg > 0 ? '#ffe28a' : '#ffffff' });
    this.back.draw(ctx);
  }
}

// A CASINHA: explorar, interagir, decorar, trocar papel de parede e cozinhar.
import { VIEW_W, VIEW_H } from '../config.js';
import { input } from '../core/input.js';
import { scenes } from '../core/scenes.js';
import { save } from '../core/save.js';
import { setTouchGameplay, setTouchDash } from '../core/touch.js';
import { drawText } from '../gfx/font.js';
import { S, CAT_AX } from '../gfx/sprites.js';
import { drawSprite } from '../gfx/pixel.js';
import { Menu, panel, BackButton } from '../ui/menu.js';
import { FURNITURE, WALLPAPERS, FOODS, INGREDIENTS, RECIPES } from '../data/catalog.js';
import { SOUVENIRS } from '../data/souvenirs.js';
import { flashOf } from '../gfx/pixel.js';
import * as H from '../house/houseLogic.js';
import { HouseCat, CELL, ROOM_W, FLOOR_Y, WALL_BASE } from '../house/houseCat.js';
import { SCN } from './registry.js';
import { playMusic, sfx } from '../core/audio.js';

const VERBS = {
  sleep: 'DORMIR', sit: 'SENTAR', cook: 'COZINHAR', shelf: 'VER ESTANTE', lamp: 'LUZ', play: 'BRINCAR',
  window: 'OLHAR', look: 'OLHAR', clock: 'VER HORA', pet: 'ALIMENTAR', plant: 'REGAR', souvenir: 'ADMIRAR', tv: 'TV', mirror: 'ESPELHO',
};
const LAYERS = ['wall', 'floor', 'rug'];
const LAYER_NAMES = { wall: 'PAREDE', floor: 'CHÃO', rug: 'TAPETES' };

// sprite de um item conforme o estado (planta com sede, luz acesa...)
export function furnSprite(it, t = 0) {
  const f = S.furn[it.id];
  if (it.id === 'lamp' || it.id === 'bananaLamp') return f[H.lampOn(it.uid) ? 0 : 1];
  if (it.id === 'fishbowl' || it.id === 'hamster' || it.id === 'aquarium') return f[(t >> 5) & 1];
  if (it.id === 'tv') return H.lampOn(it.uid) ? f[(t >> 4) & 1] : S.furn.tvOff;
  if (it.id === 'fairyLights') return f[H.lampOn(it.uid) ? ((t >> 5) & 1) : 1];
  if (FURNITURE[it.id].use === 'plant') { const st = H.plantStatus(it.uid); return f[`${st.growth}${st.thirsty ? 1 : 0}`]; }
  return f;
}
// sprite "de vitrine" (mercado/listas)
export function previewSprite(id) {
  const f = S.furn[id];
  if (Array.isArray(f)) return f[0];
  if (f && !(f instanceof HTMLCanvasElement)) return f['20'];
  return f;
}

export class HouseScene {
  constructor(charId = save.data.lastChar || 'mage') {
    const other = charId === 'mage' ? 'brawler' : 'mage';
    this.cats = [new HouseCat(charId, 60, true), new HouseCat(other, 200, false)];
    this.state = 'explore';
    this.t = 0; this.camX = 0;
    this.msg = ''; this.msgT = 0;
    this.particles = [];
    this.cursor = { cell: 8, layer: 'floor' };
    this.moving = null;           // item sendo movido no modo decoração
    this.menu = null;
    this.patterns = {};
    this.back = new BackButton();
  }
  get showBack() { return !['explore', 'cooking'].includes(this.state); }
  get me() { return this.cats.find(c => c.controlled); }
  get other() { return this.cats.find(c => !c.controlled); }
  enter() { setTouchDash(false); setTouchGameplay(true); playMusic('house'); }
  exit() { setTouchGameplay(false); }
  say(text, frames = 150) { this.msg = text; this.msgT = frames; }
  onBlur() {}

  // ---------------- interação ----------------
  nearby() {
    const me = this.me, x = me.x;
    if (Math.abs(this.other.x - x) < 14 && Math.abs(this.other.y - me.y) < 12) return { kind: 'cat' };
    const items = save.data.house.items.filter(it => FURNITURE[it.id].use);
    const under = layer => items.find(it => FURNITURE[it.id].layer === layer &&
      x >= it.x * CELL - 4 && x <= (it.x + FURNITURE[it.id].w) * CELL + 4);
    const it = under('floor') || under('wall');
    if (it) return { kind: 'item', item: it };
    if (x < 34) return { kind: 'door' };
    return null;
  }
  verb(n) {
    if (!n) return '';
    if (n.kind === 'cat') return 'CARINHO';
    if (n.kind === 'door') return 'SAIR';
    const use = FURNITURE[n.item.id].use;
    if (use === 'pet') return H.petStatus(n.item.uid).hungry ? 'ALIMENTAR' : 'CARINHO';
    return VERBS[use] || 'OLHAR';
  }
  interact(n) {
    const me = this.me;
    if (n.kind === 'cat') { sfx('meow'); me.say('heart', 70); this.other.cuddle(); this.burst(me.x, me.y - 20, '#ff9fb8', 6); return; }
    if (n.kind === 'door') { scenes.go(SCN.mainMenu); return; }
    const it = n.item, d = FURNITURE[it.id], cx = it.x * CELL + d.w * CELL / 2;
    switch (d.use) {
      case 'sleep': me.startActivity('sleep', it, 99999); break;
      case 'sit': me.startActivity('sit', it, 99999); break;
      case 'play': me.startActivity('play', it.id === 'catTree' ? it : null, 160); break;
      case 'cook': this.openCook(); break;
      case 'shelf': this.openCollection(); break;
      case 'tv': { const on = H.toggleLamp(it.uid); this.say(on ? 'PASSANDO DESENHO DE PEIXINHO!' : 'TV DESLIGADA', 80); if (on) me.say('note', 80); break; }
      case 'mirror': me.say('heart', 80); this.say('QUE GATINHO LINDO!', 90); break;
      case 'souvenir': me.say('star', 70); this.say(FURNITURE[it.id].fullName || d.name, 100); break;
      case 'lamp': this.say(H.toggleLamp(it.uid) ? 'LUZ ACESA' : 'LUZ APAGADA', 60); break;
      case 'clock': { const d2 = new Date(); this.say(`SÃO ${String(d2.getHours()).padStart(2, '0')}:${String(d2.getMinutes()).padStart(2, '0')}`); break; }
      case 'window': me.say('note'); this.say('QUE CÉU BONITO...', 90); break;
      case 'plant': {
        sfx('water');
        const grew = H.water(it.uid);
        for (let i = 0; i < 8; i++) this.particles.push({ x: cx + (Math.random() - 0.5) * 10, y: FLOOR_Y - 30, vx: 0, vy: 0.5 + Math.random(), life: 25, color: '#7fb8ff' });
        me.say('drop', 60);
        this.say(grew ? `${d.name} CRESCEU!` : 'PLANTINHA REGADA', 100);
        break;
      }
      case 'pet': {
        const r = H.feedPet(it.uid);
        sfx(r === 'fed' ? 'plop' : r === 'full' ? 'meow' : 'fail');
        if (r === 'fed') { me.say('food', 70); this.say(`${d.name} COMEU! (RAÇÃO: ${save.data.house.petFood})`); }
        else if (r === 'full') { me.say('heart', 70); this.say(`${d.name} ESTÁ FELIZ E SATISFEITO`, 100); }
        else { me.say('sad', 70); this.say('SEM RAÇÃO! COMPRE NO MERCADO'); }
        this.burst(cx, FLOOR_Y - 20, '#ffb3c7', 5);
        break;
      }
      default: me.say(Math.random() < 0.5 ? 'heart' : 'note', 70);
    }
  }
  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; this.particles.push({ x, y, vx: Math.cos(a), vy: Math.sin(a) - 0.5, life: 22, color }); }
  }

  // ---------------- menus ----------------
  openPause() {
    this.state = 'menu'; setTouchGameplay(false); input.tap = null;
    this.menu = new Menu([
      { label: 'CONTINUAR', id: 'resume' },
      { label: 'DECORAR', id: 'decor' },
      { label: 'PAPEL DE PAREDE', id: 'wallpaper' },
      { label: 'TROCAR GATINHO', id: 'swap' },
      { label: 'SAIR DA CASINHA', id: 'exit' },
    ], { x: VIEW_W / 2, y: 50, spacing: 16, minW: 130 });
  }
  backToExplore() { this.state = 'explore'; this.menu = null; this.moving = null; setTouchGameplay(true); }
  openCook() {
    this.state = 'cook'; setTouchGameplay(false); input.tap = null;
    this.menu = new Menu([
      ...RECIPES.map(r => ({ label: FOODS[r.food].name, icon: S.food[r.food], recipe: r, dim: !H.canCook(r) })),
      { label: 'FECHAR', id: 'close' },
    ], { x: 78, y: 34, spacing: 15, minW: 118, instant: true, maxVisible: 8 });
  }
  openCollection() {
    this.state = 'collection'; setTouchGameplay(false); input.tap = null;
    this.colSel = 0;
  }
  updateCollection() {
    const cols = 8, n = SOUVENIRS.length;
    if (input.pressed.back || input.pressed.pause || input.pressed.attack || input.pressed.jump) { this.backToExplore(); return; }
    if (input.pressed.left) this.colSel = (this.colSel + n - 1) % n;
    if (input.pressed.right) this.colSel = (this.colSel + 1) % n;
    if (input.pressed.up) this.colSel = Math.max(0, this.colSel - cols);
    if (input.pressed.down) this.colSel = Math.min(n - 1, this.colSel + cols);
    const tap = input.consumeTap();
    if (tap) {
      const i = Math.floor((tap.y - 30) / 24) * cols + Math.floor((tap.x - 40) / 30);
      if (tap.y >= 30 && tap.x >= 40 && i >= 0 && i < n) this.colSel = i; else this.backToExplore();
    }
  }
  drawCollection(ctx) {
    this.dim(ctx); this.dim(ctx);
    const have = save.data.souvenirs;
    drawText(ctx, `COLEÇÃO  ${have.length}/${SOUVENIRS.length}`, VIEW_W / 2, 10, { align: 'center', scale: 2, color: '#fff6d6' });
    SOUVENIRS.forEach((sv, i) => {
      const x = 40 + (i % 8) * 30, y = 30 + Math.floor(i / 8) * 24, got = have.includes(sv.id);
      if (i === this.colSel) { ctx.fillStyle = '#ffb3c7'; ctx.fillRect(x - 2, y - 1, 22, 26); }
      ctx.fillStyle = '#3a3058'; ctx.fillRect(x - 1, y, 20, 24);
      const img = S.furn[sv.id];
      if (got) ctx.drawImage(img, x, y);
      else { ctx.globalAlpha = 0.25; ctx.drawImage(flashOf(img), x, y); ctx.globalAlpha = 1; }
    });
    const sv = SOUVENIRS[this.colSel], got = have.includes(sv.id);
    drawText(ctx, got ? sv.name : '???', VIEW_W / 2, 158, { align: 'center', color: got ? '#ffe28a' : '#a99cc9' });
    drawText(ctx, got ? 'NO ESTOQUE PARA DECORAR A CASA' : `DERROTE ${sv.from} PELA PRIMEIRA VEZ`, VIEW_W / 2, 168, { align: 'center', color: '#d6cdee' });
  }
  openWallpaper() {
    this.state = 'wallpaper'; input.tap = null;
    const owned = save.data.house.wallpapers;
    this.prevWallpaper = save.data.house.wallpaper;
    this.menu = new Menu([...owned.map(id => ({ label: WALLPAPERS[id].name, wp: id })), { label: 'VOLTAR', id: 'close' }],
      { x: VIEW_W / 2, y: 40, spacing: 15, minW: 120, instant: true, sel: Math.max(0, owned.indexOf(this.prevWallpaper)) });
  }
  startDecor() {
    this.state = 'decor'; this.menu = null; input.tap = null;
    this.cursor.cell = Math.max(H.MIN_CELL, Math.min(H.MAX_CELL, Math.round(this.me.x / CELL)));
    setTouchGameplay(true);
  }

  // ---------------- update ----------------
  update() {
    this.t++;
    if (this.msgT > 0) this.msgT--;
    for (const p of this.particles) { p.x += p.vx; p.y += p.vy; p.life--; }
    this.particles = this.particles.filter(p => p.life > 0);
    this.other.updateAI(save.data.house.items, this.me);
    // o botão de voltar na tela age como a tecla "voltar" em qualquer submenu
    if (this.showBack && this.back.hit(input)) input.pressed.back = true;
    switch (this.state) {
      case 'explore': this.updateExplore(); break;
      case 'menu': this.updatePause(); break;
      case 'decor': this.updateDecor(); break;
      case 'decorPick': case 'decorItem': this.updateDecorMenu(); break;
      case 'wallpaper': this.updateWallpaper(); break;
      case 'cook': this.updateCook(); break;
      case 'cooking': this.updateCooking(); break;
      case 'collection': this.updateCollection(); break;
    }
    const focus = this.state.startsWith('decor') ? this.cursor.cell * CELL + 8 : this.me.x;
    const target = Math.max(0, Math.min(ROOM_W - VIEW_W, focus - VIEW_W / 2));
    this.camX += (target - this.camX) * 0.15;
  }

  updateExplore() {
    if (input.pressed.pause || input.pressed.back) { this.openPause(); return; }
    this.me.updateControlled(input);
    this.near = this.me.busy ? null : this.nearby();
    if (this.near && (input.pressed.attack || input.pressed.up || input.pressed.special)) this.interact(this.near);
  }
  updatePause() {
    if (input.pressed.back || input.pressed.pause) { this.backToExplore(); return; }
    const it = this.menu.update(input);
    if (!it) return;
    if (it.id === 'resume') this.backToExplore();
    if (it.id === 'decor') this.startDecor();
    if (it.id === 'wallpaper') this.openWallpaper();
    if (it.id === 'swap') {
      for (const c of this.cats) { c.controlled = !c.controlled; c.stopActivity(); }
      save.data.lastChar = this.me.charId; save.write();
      this.me.say('heart', 60);
      this.backToExplore();
    }
    if (it.id === 'exit') scenes.go(SCN.mainMenu);
  }

  // --- decoração
  layerItems(layer) { return H.itemsOn(layer); }
  hovered() { return H.itemAt(this.cursor.layer, this.cursor.cell); }
  updateDecor() {
    const c = this.cursor;
    if (input.pressed.left) c.cell = Math.max(H.MIN_CELL, c.cell - 1);
    if (input.pressed.right) c.cell = Math.min(H.MAX_CELL, c.cell + 1);
    if (!this.moving) {
      if (input.pressed.up) c.layer = LAYERS[(LAYERS.indexOf(c.layer) + 2) % 3];
      if (input.pressed.down) c.layer = LAYERS[(LAYERS.indexOf(c.layer) + 1) % 3];
    }
    let confirm = input.pressed.attack || input.pressed.jump || input.pressed.confirm;
    const tap = input.consumeTap();
    if (tap) {
      const cell = Math.floor((tap.x + this.camX) / CELL);
      if (cell >= H.MIN_CELL && cell <= H.MAX_CELL) {
        if (cell === c.cell) confirm = true;
        c.cell = cell;
        if (!this.moving) c.layer = tap.y < WALL_BASE ? 'wall' : tap.y > FLOOR_Y ? 'rug' : 'floor';
      }
    }
    if (input.pressed.pause || input.pressed.back) {
      if (this.moving) { this.moving = null; this.say('MOVIMENTO CANCELADO', 60); }
      else this.backToExplore();
      return;
    }
    if (!confirm) return;
    if (this.moving) {
      if (H.moveItem(this.moving.uid, c.cell)) { sfx('place'); this.say('PRONTINHO!', 60); this.moving = null; }
      else this.say('NÃO CABE AQUI', 60);
      return;
    }
    const it = this.hovered();
    if (it) {
      this.state = 'decorItem'; setTouchGameplay(false); this.decorTarget = it;
      this.menu = new Menu([{ label: 'MOVER', id: 'move' }, { label: 'GUARDAR', id: 'store' }, { label: 'CANCELAR', id: 'cancel' }],
        { x: VIEW_W / 2, y: 60, spacing: 16, minW: 100, instant: true });
    } else {
      const list = H.stockList(c.layer);
      if (!list.length) { this.say(`NADA GUARDADO PARA ${LAYER_NAMES[c.layer]}. VISITE O MERCADO!`, 120); return; }
      this.state = 'decorPick'; setTouchGameplay(false);
      this.menu = new Menu([
        { label: 'CANCELAR', id: 'cancel' },
        ...list.map(({ id, n }) => ({ label: `${FURNITURE[id].name} X${n}`, place: id })),
      ], { x: VIEW_W / 2, y: 36, spacing: 14, minW: 150, instant: true, maxVisible: 8, sel: 1 });
    }
  }
  updateDecorMenu() {
    const back = () => { this.state = 'decor'; this.menu = null; setTouchGameplay(true); };
    if (input.pressed.back || input.pressed.pause) { back(); return; }
    const it = this.menu.update(input);
    if (!it) return;
    if (it.id === 'cancel') return back();
    if (it.id === 'move') { this.moving = this.decorTarget; back(); this.say('ESCOLHA O NOVO LUGAR', 90); return; }
    if (it.id === 'store') { H.storeItem(this.decorTarget.uid); back(); this.say('GUARDADO', 60); return; }
    if (it.place) {
      const placed = H.place(it.place, this.cursor.cell) ||
        H.place(it.place, this.cursor.cell - FURNITURE[it.place].w + 1);      // tenta encostar à esquerda
      back();
      sfx(placed ? 'place' : 'fail');
      this.say(placed ? 'COLOCADO!' : 'NÃO CABE AQUI', 70);
    }
  }
  updateWallpaper() {
    if (input.pressed.back || input.pressed.pause) { save.data.house.wallpaper = this.prevWallpaper; this.openPause(); return; }
    const cur = this.menu.items[this.menu.sel];
    if (cur.wp) save.data.house.wallpaper = cur.wp;        // pré-visualização ao vivo
    const it = this.menu.update(input);
    if (!it) return;
    if (it.id === 'close') { save.data.house.wallpaper = this.prevWallpaper; this.openPause(); return; }
    H.setWallpaper(it.wp); this.prevWallpaper = it.wp;
    this.say(`PAPEL: ${WALLPAPERS[it.wp].name}`, 80);
    this.backToExplore();
  }

  // --- cozinha
  updateCook() {
    if (input.pressed.back || input.pressed.pause) { this.backToExplore(); return; }
    const it = this.menu.update(input);
    if (!it) return;
    if (it.id === 'close') { this.backToExplore(); return; }
    if (!H.canCook(it.recipe)) { this.say('FALTAM INGREDIENTES', 80); return; }
    this.cookingRecipe = it.recipe;
    this.state = 'cooking'; this.cookT = 0; this.menu = null;
    sfx('sizzle');
    this.me.stopActivity(); this.me.act = { kind: 'cook', t: 999 };
  }
  updateCooking() {
    this.cookT++;
    const stove = save.data.house.items.find(i => i.id === 'stove');
    if (stove && this.cookT % 5 === 0) this.particles.push({ x: stove.x * CELL + 22 + Math.random() * 6, y: FLOOR_Y - 32, vx: (Math.random() - 0.5) * 0.3, vy: -0.6, life: 30, color: '#ffffff' });
    this.me.updateControlled({ down: {}, pressed: {} });
    if (this.cookT < 60) return;
    H.cook(this.cookingRecipe);
    sfx('ding');
    const f = this.cookingRecipe.food;
    this.me.stopActivity(); this.me.say('heart', 80);
    this.openCook();
    this.say(`+1 ${FOODS[f].name}! (TEM ${save.data.foods[f]})`, 120);
  }

  // ---------------- desenho ----------------
  pattern(ctx, id) { return this.patterns[id] || (this.patterns[id] = ctx.createPattern(S.wall[id], 'repeat')); }

  draw(ctx) {
    const cx = Math.round(this.camX), h = save.data.house;
    // parede, teto, rodapé e chão
    ctx.save(); ctx.translate(-cx, 0);
    ctx.fillStyle = this.pattern(ctx, h.wallpaper); ctx.fillRect(0, 10, ROOM_W, FLOOR_Y - 10);
    ctx.fillStyle = '#8a78c7'; ctx.fillRect(0, 0, ROOM_W, 10);
    ctx.fillStyle = '#6b5f86'; ctx.fillRect(0, 10, ROOM_W, 1);
    ctx.fillStyle = '#fff6fb'; ctx.fillRect(0, FLOOR_Y - 4, ROOM_W, 4);
    ctx.fillStyle = '#c99c72'; ctx.fillRect(0, FLOOR_Y, ROOM_W, VIEW_H - FLOOR_Y);
    ctx.fillStyle = '#b5885f';
    for (let y = FLOOR_Y + 6; y < VIEW_H; y += 7) ctx.fillRect(0, y, ROOM_W, 1);
    for (let x = 0; x < ROOM_W; x += 40) ctx.fillRect(x + ((x / 40) % 2) * 20, FLOOR_Y, 1, VIEW_H - FLOOR_Y);
    ctx.restore();
    drawSprite(ctx, S.door, 16 - cx, FLOOR_Y + 1);

    const items = h.items, t = this.t;
    const at = (it) => it.x * CELL + FURNITURE[it.id].w * CELL / 2 - cx;
    // luz das luminárias
    for (const it of items) if ((it.id === 'lamp' || it.id === 'bananaLamp') && H.lampOn(it.uid)) {
      ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff3a8';
      ctx.beginPath(); ctx.arc(at(it), FLOOR_Y - 30, 34, 0, 6.28); ctx.fill(); ctx.globalAlpha = 1;
    }
    for (const it of items) if (FURNITURE[it.id].layer === 'rug') drawSprite(ctx, furnSprite(it, t), at(it), FLOOR_Y + 3);
    for (const it of items) if (FURNITURE[it.id].layer === 'wall') {
      drawSprite(ctx, furnSprite(it, t), at(it), WALL_BASE);
      if (it.id === 'clock') this.drawClockHands(ctx, at(it), WALL_BASE - 9);
    }
    for (const it of items) if (FURNITURE[it.id].layer === 'floor') {
      drawSprite(ctx, furnSprite(it, t), at(it), FLOOR_Y + 1);
      if (it.id === 'shelf') save.data.souvenirs.slice(0, 4).forEach((id, i) => {   // miniaturas na estante
        const img = S.furn[id];
        ctx.drawImage(img, Math.round(at(it) - 14 + (i % 2) * 14), FLOOR_Y - 41 + Math.floor(i / 2) * 13 + 3, 9, 12);
      });
    }

    // gatinhos (o que está em cima de móvel aparece na frente)
    for (const c of this.cats) {
      drawSprite(ctx, S[c.charId === 'mage' ? 'mage' : 'brawler'][c.pose], c.x - cx, c.y + 1, c.facing, false, CAT_AX);
      if (c.emote) drawSprite(ctx, S.emote[c.emote], c.x - cx + 2, c.y - 16 + Math.round(Math.sin(t * 0.1)));
    }
    for (const p of this.particles) { ctx.fillStyle = p.color; ctx.fillRect(Math.round(p.x - cx), Math.round(p.y), 2, 2); }

    if (this.state === 'explore' && this.near) {
      const k = input.device === 'touch' ? 'ATK' : input.device === 'gamepad' ? 'X' : input.label('attack');
      drawText(ctx, `${k}: ${this.verb(this.near)}`, this.me.x - cx, this.me.y - 32, { align: 'center', color: '#ffffff' });
    }
    if (this.state.startsWith('decor')) this.drawDecor(ctx, cx);
    if (!this.state.startsWith('decor')) this.drawHud(ctx);
    if (this.state === 'menu') { this.dim(ctx); panel(ctx, VIEW_W / 2 - 80, 30, 160, 116); drawText(ctx, 'CASINHA', VIEW_W / 2, 37, { align: 'center', color: '#fff6d6' }); }
    if (this.state === 'wallpaper') { panel(ctx, VIEW_W / 2 - 75, 24, 150, 20 + this.menu.items.length * 15); drawText(ctx, 'PAPEL DE PAREDE', VIEW_W / 2, 29, { align: 'center', color: '#fff6d6' }); }
    if (this.state === 'cook') this.drawCook(ctx);
    if (this.state === 'collection') this.drawCollection(ctx);
    if (this.state === 'decorPick' || this.state === 'decorItem') this.dim(ctx);
    this.menu?.draw(ctx);
    if (this.showBack) this.back.draw(ctx);
    if (this.msgT > 0) {
      ctx.fillStyle = 'rgba(42,33,64,0.75)'; ctx.fillRect(0, VIEW_H - 14, VIEW_W, 14);
      drawText(ctx, this.msg, VIEW_W / 2, VIEW_H - 10, { align: 'center', color: '#fff6d6' });
    }
  }
  dim(ctx) { ctx.fillStyle = 'rgba(42,33,64,0.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }

  drawClockHands(ctx, x, y) {
    const d = new Date(), m = d.getMinutes() / 60 * 6.283, hr = (d.getHours() % 12 + d.getMinutes() / 60) / 12 * 6.283;
    ctx.fillStyle = '#2a2140';
    for (let i = 0; i < 5; i++) ctx.fillRect(Math.round(x + Math.sin(m) * i), Math.round(y - Math.cos(m) * i), 1, 1);
    for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(x + Math.sin(hr) * i), Math.round(y - Math.cos(hr) * i), 1, 1);
  }

  drawHud(ctx) {
    drawText(ctx, String(save.data.coins), VIEW_W - 8, 15, { align: 'right', color: '#ffe28a' });
    ctx.drawImage(S.coin[0], VIEW_W - 20 - String(save.data.coins).length * 4, 13);
    drawText(ctx, `COMIDAS ${H.foodCount()}`, 6, 15, { color: '#fff6d6' });
    drawText(ctx, `RAÇÃO ${save.data.house.petFood}`, 60, 15, { color: '#fff6d6' });
    if (this.state === 'explore' && this.t < 300) {
      const lbl = input.device === 'touch' ? 'II' : input.device === 'gamepad' ? 'START' : 'ESC';
      drawText(ctx, `${lbl}: DECORAR E MAIS`, VIEW_W / 2, 24, { align: 'center', color: '#4a3f6b', shadow: null });
    }
  }

  drawDecor(ctx, cx) {
    const c = this.cursor;
    const span = this.moving ? { x: c.cell, w: FURNITURE[this.moving.id].w } : (() => {
      const it = this.hovered(); return it ? { x: it.x, w: FURNITURE[it.id].w } : { x: c.cell, w: 1 };
    })();
    const layer = this.moving ? FURNITURE[this.moving.id].layer : c.layer;
    const y0 = layer === 'wall' ? 30 : layer === 'rug' ? FLOOR_Y - 2 : FLOOR_Y - 46, y1 = layer === 'wall' ? WALL_BASE + 2 : layer === 'rug' ? FLOOR_Y + 8 : FLOOR_Y + 2;
    const ok = !this.moving || H.fits(this.moving.id, c.cell, this.moving.uid);
    ctx.strokeStyle = ok ? '#ffe28a' : '#ff7a8a'; ctx.lineWidth = 1;
    ctx.strokeRect(span.x * CELL - cx + 0.5, y0 + 0.5, span.w * CELL - 1, y1 - y0);
    if (this.moving) {
      ctx.globalAlpha = 0.6;
      drawSprite(ctx, furnSprite(this.moving, this.t), span.x * CELL + span.w * CELL / 2 - cx, layer === 'wall' ? WALL_BASE : layer === 'rug' ? FLOOR_Y + 3 : FLOOR_Y + 1);
      ctx.globalAlpha = 1;
    }
    drawSprite(ctx, S.decorCursor, c.cell * CELL + 8 - cx, y0 - 1 + ((this.t >> 4) & 1));
    if (this.state === 'decor') {
      ctx.fillStyle = 'rgba(42,33,64,0.75)'; ctx.fillRect(0, 0, VIEW_W, 22);
      drawText(ctx, this.moving ? `MOVENDO ${FURNITURE[this.moving.id].name}` : `DECORAR: ${LAYER_NAMES[c.layer]}`, VIEW_W / 2, 3, { align: 'center', color: '#ffe28a' });
      const hint = input.device === 'touch' ? 'TOQUE 2X NUM LUGAR'
        : this.moving ? '< > LUGAR   CONFIRMA: SOLTAR   ESC: CANCELAR' : '< > MOVER   CIMA/BAIXO: CAMADA   CONFIRMA: ESCOLHER   ESC: SAIR';
      drawText(ctx, hint, VIEW_W / 2, 12, { align: 'center', color: '#d6cdee' });
    }
  }

  drawCook(ctx) {
    this.dim(ctx);
    drawText(ctx, 'COZINHA', VIEW_W / 2, 8, { align: 'center', scale: 2, color: '#fff6d6' });
    const cur = this.menu.items[this.menu.sel];
    panel(ctx, 158, 34, 156, 116);
    if (!cur.recipe) { drawText(ctx, 'VOLTAR PARA A CASA', 236, 88, { align: 'center', color: '#d6cdee' }); return; }
    const r = cur.recipe, f = FOODS[r.food];
    ctx.drawImage(S.food[r.food], 166, 40);
    drawText(ctx, f.name, 182, 43, { color: '#fff6d6' });
    drawText(ctx, `CURA ${f.heal}`, 166, 58, { color: '#ff9fb8' });
    for (let i = 0; i < f.heal; i++) ctx.drawImage(S.heart, 196 + i * 10, 55);
    drawText(ctx, 'PRECISA:', 166, 74, { color: '#d6cdee' });
    Object.entries(r.needs).forEach(([ing, n], i) => {
      const have = save.data.ingredients[ing] || 0;
      ctx.drawImage(S.ing[ing], 166, 84 + i * 14);
      drawText(ctx, `${INGREDIENTS[ing].name} ${have}/${n}`, 182, 88 + i * 14, { color: have >= n ? '#a8e6b0' : '#ff9fb8' });
    });
    drawText(ctx, `NA BOLSA: ${save.data.foods[r.food] || 0}`, 236, 140, { align: 'center', color: '#ffe28a' });
  }
}

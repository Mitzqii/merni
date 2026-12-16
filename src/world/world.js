// O "mundo" de uma missão: mapa, jogador, inimigos, projéteis, partículas e câmera.
// Uma missão = uma instância nova de World (nada vaza para a próxima tentativa).
import { TILE, VIEW_W, VIEW_H } from '../config.js';
import { SOLID } from './tilemap.js';
import { overlap } from './physics.js';
import { Player, tileToPlayerPos } from '../entities/player.js';
import { ENEMY_TYPES } from '../entities/enemies.js';
import { KingGoo } from '../entities/boss.js';
import { Boss } from '../entities/bossKit.js';
import { BOSS_BY_ID } from '../data/bosses.js';
import { SOUVENIR_BY_TYPE } from '../data/souvenirs.js';
import { BANNER } from '../data/banner.js';
import { Pickup, Chest, Cushion } from '../entities/pickups.js';
import { baseMods, randomLockedSpell, SPELL_BY_ID } from '../entities/equipment.js';
import { save } from '../core/save.js';
import { pickFood, eatFood, foodCount } from '../house/houseLogic.js';
import { FOODS } from '../data/catalog.js';
import { sfx, playMusic } from '../core/audio.js';

const MAX_PARTICLES = 250;

export class World {
  constructor(level, char, mods = baseMods()) {
    this.level = level;
    this.map = level.map;
    const s = tileToPlayerPos(level.start.tx, level.start.ty);
    this.player = new Player(char, s.x, s.y, mods);
    this.summons = [];      // invocações (fantasminha)
    this.effects = [];      // efeitos com dano (minhoca)
    this.pickups = [];
    this.props = [
      ...(level.chests || []).map(c => new Chest(c.tx * TILE, c.ty * TILE - 12)),
      ...(level.rests || []).map(r => new Cushion(r.tx * TILE, r.ty * TILE - 8)),
    ];
    this.run = { coins: 0, spells: [], kills: 0, souvenirs: [], spins: 0 };   // o que foi ganho nesta tentativa
    this.toasts = [];
    this.enemies = level.spawns.map(sp => ENEMY_TYPES[sp.type](sp.tx, sp.ty));
    this.bossDef = BOSS_BY_ID[level.bossId || 'kingGoo'];
    this.bosses = this.makeBosses(this.bossDef, level);
    this.boss = this.bosses[0];
    this.enemies.push(...this.bosses);
    this.projectiles = [];
    this.particles = [];
    this.cam = { x: 0, y: Math.max(0, this.map.pixelH - VIEW_H) };
    this.hitstop = 0; this.shake = 0;
    this.bossActive = false; this.gateClosed = false;
    this.victory = false;
    this.frame = 0;
  }

  makeBosses(def, level) {
    const x = level.boss.tx * TILE;
    if (def.legacy) return [new KingGoo(x - 15, level.boss.ty * TILE - 24)];
    if (def.duo) return [0, 1].map(v => { const b = new Boss(def, x - 30 + v * 60, 0, level.arena, v); b.hp = b.maxHp = Math.ceil(def.hp / 2); return b; });
    return [new Boss(def, x - 14, 0, level.arena)];
  }
  // vida somada (para a barra de duplas)
  get bossHp() { return this.bosses.reduce((s, b) => s + b.hp, 0); }
  get bossShownHp() { return this.bosses.reduce((s, b) => s + b.shownHp, 0); }
  get bossMaxHp() { return this.bosses.reduce((s, b) => s + b.maxHp, 0); }
  get bossAlive() { return this.bosses.some(b => b.alive); }
  onBossPartDone() { if (this.bosses.every(b => !b.alive && b.t >= 100)) this.onBossDefeated(); }

  // ---- efeitos
  burst(x, y, color, n) {
    for (let i = 0; i < n && this.particles.length < MAX_PARTICLES; i++) {
      const a = Math.random() * Math.PI * 2, s = 0.6 + Math.random() * 1.8;
      this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.6, life: 18 + (Math.random() * 14 | 0), color, g: 0.08 });
    }
  }
  puff(x, y) {
    if (this.particles.length < MAX_PARTICLES) this.particles.push({ x, y, vx: (Math.random() - 0.5) * 0.4, vy: -0.3, life: 14, color: '#ffffff', g: 0 });
  }
  ring(x, y, color, r) {
    for (let i = 0; i < 24 && this.particles.length < MAX_PARTICLES; i++) {
      const a = i / 24 * Math.PI * 2;
      this.particles.push({ x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, vx: Math.cos(a) * r / 16, vy: Math.sin(a) * r / 16, life: 16, color, g: 0 });
    }
  }
  sparkle(x, y, color) {
    if (this.particles.length >= MAX_PARTICLES) return;
    const a = Math.random() * Math.PI * 2;
    this.particles.push({ x: x + Math.cos(a) * 12, y: y + Math.sin(a) * 12, vx: -Math.cos(a) * 0.8, vy: -Math.sin(a) * 0.8, life: 14, color, g: 0 });
  }
  toast(text) { this.toasts.push({ text, t: 150 }); }

  // ---- recompensas
  drop(kind, x, y, opts) { this.pickups.push(new Pickup(kind, x - 4, y - 4, { vx: (Math.random() - 0.5) * 2.4, ...opts })); }
  onEnemyKilled(e) {
    this.run.kills++;
    const x = e.x + e.w / 2, y = e.y + e.h / 2;
    if (e.isBoss && this.bossAlive) { this.burst(x, y, '#ffffff', 10); return; }   // dupla: o prêmio vem quando as duas caem
    if (e.type) {
      const first = save.firstKill(e.type);
      save.recordKill(e.type);
      const sv = SOUVENIR_BY_TYPE[e.type];
      if (first && sv && save.unlockSouvenir(sv.id)) {
        this.run.souvenirs.push(sv.id);
        this.toast(`SOUVENIR NOVO: ${sv.name}!`);
      }
    }
    if (e.isBoss) {
      save.addSpins(BANNER.spinsPerBoss); this.run.spins += BANNER.spinsPerBoss;   // giros para o banner
      this.toast(`+${BANNER.spinsPerBoss} GIROS PARA O BANNER!`);
      for (let i = 0; i < 12; i++) this.drop('coin', x, y, { vy: -2 - Math.random() * 2.5, vx: (Math.random() - 0.5) * 4 });
      const sp = randomLockedSpell(save.data.spells);
      if (sp) this.drop('spell', x, y, { spellId: sp, vx: 0 });
      return;
    }
    const r = Math.random();
    if (r < 0.65) for (let i = 0, n = e.type === 'slime' ? 1 + (Math.random() < 0.4) : 1; i < n; i++) this.drop('coin', x, y);
    else if (r < 0.77) this.drop('heart', x, y);
  }
  openChest(c) {
    sfx('chest');
    this.burst(c.x + 8, c.y, '#ffd75e', 12);
    const sp = randomLockedSpell(save.data.spells);
    if (sp) this.drop('spell', c.x + 8, c.y, { spellId: sp, vx: 0 });
    else for (let i = 0; i < 8; i++) this.drop('coin', c.x + 8, c.y, { vx: (Math.random() - 0.5) * 3 });
  }
  collect(it) {
    const p = this.player;
    if (it.kind === 'coin') { sfx('coin'); save.addCoins(it.value); this.run.coins += it.value; this.burst(it.x + 4, it.y + 4, '#ffd75e', 3); }
    else if (it.kind === 'heart') { sfx('heal'); p.hp = Math.min(p.maxHp, p.hp + 1); this.burst(it.x + 4, it.y + 4, '#ff7a9c', 5); }
    else if (it.kind === 'spell') {
      sfx('spell');
      if (save.unlock(it.spellId)) this.run.spells.push(it.spellId);
      this.toast(`NOVO FEITIÇO: ${SPELL_BY_ID[it.spellId].name}!`);
      this.ring(it.x + 6, it.y + 6, '#ffe28a', 40);
    }
  }
  eat() {
    const p = this.player;
    if (this.eatCd > 0) return;
    if (!foodCount()) { this.toast('SEM COMIDA! COZINHE NA CASINHA'); this.eatCd = 30; return; }
    if (p.hp >= p.maxHp) { this.toast('VIDA CHEIA!'); this.eatCd = 30; return; }
    const id = pickFood(p.maxHp - p.hp);
    const heal = eatFood(id);
    sfx('heal');
    p.hp = Math.min(p.maxHp, p.hp + heal);
    this.eatCd = 45;
    this.burst(p.cx, p.y + 4, '#ff9fb8', 10);
    this.toast(`${FOODS[id].name}: +${heal} CORAÇ${heal > 1 ? 'ÕES' : 'ÃO'}`);
  }
  nextFood() { const p = this.player; return pickFood(Math.max(1, p.maxHp - p.hp)); }

  onBossDefeated() {
    this.victory = true;
    this.autoCollect = true;   // nada fica para trás
    this.run.coins += 10;
    save.addCoins(10);         // bônus de missão concluída
  }

  update(input) {
    this.frame++;
    if (this.shake > 0) this.shake *= 0.85, this.shake < 0.3 && (this.shake = 0);
    if (this.hitstop > 0) { this.hitstop--; return; }   // congelada de impacto
    const p = this.player;
    p.update(input, this);

    // comer um lanchinho da bolsa (cozinhado na casinha)
    if (this.eatCd > 0) this.eatCd--;
    if (input.pressed.item && !p.dead) this.eat();

    // buraco: perde 1 coração e volta ao último chão seguro
    if (!p.dead && p.y > this.map.pixelH + 16) {
      p.invuln = 0;
      p.hurt(this, 1, p.cx);
      if (!p.dead) { p.x = p.safe.x; p.y = p.safe.y; p.vx = p.vy = 0; p.hurtT = 0; }
    }

    // arena do chefe
    const a = this.level.arena;
    if (!this.bossActive && p.x > a.triggerX * TILE) {
      this.bossActive = true;
      this.gateClosed = true;
      this.map.fill(a.gateX, a.gateTop, a.gateX, this.map.h - 3, SOLID);
      for (const b of this.bosses) b.wake();
      sfx('roar'); playMusic('boss');
      this.shake = 5;
      if (this.bossDef.rare) this.toast('UM VISITANTE RARÍSSIMO APARECEU!');
      else if (this.bossDef.cat) this.toast('ENCONTRO ESPECIAL!');
    }

    // inimigos longe da tela ficam "dormindo" (economia de processamento)
    for (const e of this.enemies) if (!e.isBoss && Math.abs(e.x - p.x) < 420) e.update(this);
    for (const b of this.bosses) if (this.bossActive || b.state === 'dying') b.update(this);
    for (const s of this.projectiles) s.update(this);
    for (const s of this.summons) s.update(this);
    for (const f of this.effects) f.update(this);
    for (const it of this.pickups) it.update(this);
    for (const c of this.props) c.update(this);

    // dano por contato (caixa do jogador levemente menor = mais justo)
    if (!p.dead) {
      const hb = { x: p.x + 2, y: p.y + 3, w: p.w - 4, h: p.h - 4 };
      for (const e of this.enemies) if (e.alive && e.state !== 'sleep' && !e.harmless && overlap(hb, e)) p.hurt(this, e.contact, e.x + e.w / 2);
    }

    this.enemies = this.enemies.filter(e => e.alive);
    this.projectiles = this.projectiles.filter(s => s.alive);
    this.summons = this.summons.filter(s => s.alive);
    this.effects = this.effects.filter(f => f.alive);
    this.pickups = this.pickups.filter(it => it.alive);
    for (const t of this.toasts) t.t--;
    this.toasts = this.toasts.filter(t => t.t > 0);
    for (const q of this.particles) { q.x += q.vx; q.y += q.vy; q.vy += q.g; q.life--; }
    this.particles = this.particles.filter(q => q.life > 0);
    this.updateCamera();
  }

  updateCamera() {
    const p = this.player, c = this.cam;
    let minX = 0, maxX = this.map.pixelW - VIEW_W;
    if (this.gateClosed) minX = this.level.arena.left * TILE;
    const tx = p.cx - VIEW_W / 2 + p.facing * 24;
    const ty = p.cy - VIEW_H * 0.55;
    c.x += (tx - c.x) * 0.1;
    c.y += (ty - c.y) * 0.1;
    c.x = Math.max(minX, Math.min(maxX, c.x));
    c.y = Math.max(0, Math.min(this.map.pixelH - VIEW_H, c.y));
  }
}

// Chefe genérico montado por DADOS (data/bosses.js) + módulos de ataque reutilizáveis.
// Cada ataque tem: aviso (tele), execução (tick devolve true quando acaba) e tontura depois (stun).
import { PHYS, TILE } from '../config.js';
import { moveBody, overlap } from '../world/physics.js';
import { Projectile } from './projectile.js';
import { ENEMY_TYPES } from './enemies.js';
import { drawSprite } from '../gfx/pixel.js';
import { bossFrames } from '../gfx/bossSprites.js';
import { sfx } from '../core/audio.js';

// ---------- perigos no chão (espinhos que brotam) ----------
export class Hazard {
  constructor(x, floorY, delay) { Object.assign(this, { x, floorY, delay, t: 0, alive: true, w: 12, h: 30 }); }
  get box() { return { x: this.x - 6, y: this.floorY - this.h, w: 12, h: this.h }; }
  update(world) {
    this.t++;
    const active = this.t > this.delay + 18 && this.t < this.delay + 40;
    if (active && !world.player.dead && overlap(this.box, world.player)) world.player.hurt(world, 1, this.x);
    if (this.t === this.delay + 18) world.burst(this.x, this.floorY - 4, '#e3c7ff', 4);
    if (this.t > this.delay + 46) this.alive = false;
  }
  draw(ctx, cam) {
    const t = this.t - this.delay, x = Math.round(this.x - cam.x), fy = Math.round(this.floorY - cam.y);
    if (t < 0) return;
    if (t < 18) { if ((t >> 2) & 1) { ctx.fillStyle = '#b07ad9'; ctx.fillRect(x - 6, fy - 2, 12, 2); } return; }
    const h = Math.min(30, (t - 18) * 6) * (t > 36 ? Math.max(0, (46 - t) / 10) : 1);
    ctx.fillStyle = '#2a2140'; ctx.fillRect(x - 5, fy - h - 1, 10, h + 1);
    ctx.fillStyle = '#d9a8ff'; ctx.fillRect(x - 4, fy - h, 8, h);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, fy - h, 2, 2);
  }
}

// ---------- ajudantes ----------
const shot = (b, o) => new Projectile({ owner: 'enemy', sprite: 'enemyShot', dmg: 1, steerable: true, w: 6, h: 6, life: 220, ...o, x: o.x - 3, y: o.y - 3 });
const toward = (b, w) => (w.player.cx < b.cx ? -1 : 1);
function shockwaves(b, w) {
  w.shake = 6;
  for (const d of [-1, 1]) w.projectiles.push(new Projectile({
    owner: 'enemy', sprite: 'wave', dmg: 1, pierce: true, wallStop: true,
    x: b.cx - 4 + d * 14, y: b.floorY - 10, w: 8, h: 10, vx: d * (b.enraged ? 2.4 : 1.9), vy: 0, life: 140,
  }));
  w.burst(b.cx, b.floorY, b.def.look?.color || '#f2a6d8', 10);
}

// ---------- módulos de ataque ----------
export const ATTACKS = {
  hop: {
    tele: 28, stun: 65,
    start(b, w) { b.vy = -5.6; b.vx = Math.max(-2.3, Math.min(2.3, (w.player.cx - b.cx) / 45)); b.pose = 'air'; },
    tick(b, w, t) { if (t > 4 && b.onGround) { b.vx = 0; shockwaves(b, w); return true; } return false; },
  },
  spit: {
    tele: 24, stun: 0,
    start(b, w) {
      const f = toward(b, w), sp = b.enraged ? [0.9, 1.5, 2.1, 2.7, 3.3] : [1.2, 1.9, 2.6];
      for (const s of sp) w.projectiles.push(shot(b, { x: b.cx + f * 10, y: b.y + 6, vx: f * s, vy: -3.2, gravity: 0.12 }));
    },
    tick: () => true,
  },
  charge: {
    tele: 40, stun: 70,
    start(b, w) { b.dir = toward(b, w); b.facing = b.dir; b.pose = 'prep'; },
    tick(b, w, t) {
      b.vx = b.dir * (b.enraged ? 3.6 : 3.1);
      if (t % 4 === 0) w.puff(b.cx - b.dir * 12, b.y + b.h - 2);
      if (b.hitL || b.hitR || b.x <= b.arenaL + 2 || b.x + b.w >= b.arenaR - 2 || t > 200) { b.vx = 0; w.shake = 7; w.burst(b.cx + b.dir * 14, b.cy, '#ffffff', 8); return true; }
      return false;
    },
  },
  rain: {
    tele: 40, stun: 0,
    prepare(b, w) {
      const n = b.enraged ? 7 : 5;
      b.marks = Array.from({ length: n }, () => b.arenaL + 16 + Math.random() * (b.arenaR - b.arenaL - 32));
      if (Math.random() < 0.6) b.marks[0] = w.player.cx;   // uma cai em cima do jogador (com aviso)
    },
    start(b, w) {
      for (const x of b.marks) w.projectiles.push(shot(b, { x, y: b.floorY - 190, vx: 0, vy: 2.6, gravity: 0.06, life: 160, wallStop: true, sprite: 'enemyShot' }));
      b.marks = null;
    },
    tick: (b, w, t) => t > 20,
  },
  beam: {
    tele: 48, stun: 30,
    prepare(b) { b.beam = { y: b.floorY - 11, h: 10, on: false }; },
    start(b) { b.beam.on = true; },
    tick(b, w, t) {
      const box = { x: b.arenaL, y: b.beam.y, w: b.arenaR - b.arenaL, h: b.beam.h };
      if (!w.player.dead && overlap(box, w.player)) w.player.hurt(w, 1, b.cx);
      if (t === 1) w.shake = 4;
      if (t > 24) { b.beam = null; return true; }
      return false;
    },
  },
  summon: {
    tele: 30, stun: 0,
    start(b, w) {
      const alive = w.enemies.filter(e => e.alive && !e.isBoss).length;
      const type = b.def.minion || 'slime';
      for (let i = 0; i < Math.min(2, 4 - alive); i++) {
        const tx = Math.floor((b.cx + (i ? 30 : -30)) / TILE);
        const e = ENEMY_TYPES[type](Math.max(b.arenaL / TILE + 1, Math.min(b.arenaR / TILE - 2, tx)), type === 'flyer' ? 6 : 12);
        e.minion = true;
        w.enemies.push(e);
        w.burst(e.x + e.w / 2, e.y, '#e3c7ff', 8);
      }
    },
    tick: () => true,
  },
  teleport: {
    tele: 20, stun: 55,
    start(b) { b.hidden = true; b.saveY = b.y; b.y = -500; b.vx = b.vy = 0; },
    tick(b, w, t) {
      if (t === 35) {
        b.hidden = false;
        b.x = Math.max(b.arenaL + 2, Math.min(b.arenaR - b.w - 2, w.player.cx - b.w / 2));
        b.y = b.floorY - 120;
        w.burst(b.cx, b.cy, '#e3c7ff', 10);
        if (b.def.move === 'hover') { for (let i = 0; i < 3; i++) w.projectiles.push(homing(b, w, i)); return true; }
        b.vy = 1;
      }
      if (t > 35 && b.def.move !== 'hover') { b.pose = 'air'; if (b.onGround) { shockwaves(b, w); return true; } }
      return false;
    },
  },
  orbit: {
    tele: 24, stun: 0,
    start(b, w) {
      const n = b.enraged ? 6 : 4;
      for (let i = 0; i < n; i++) {
        const p = shot(b, { x: b.cx, y: b.cy, vx: 0, vy: 0, life: 230, wallStop: false, pierce: true, steerable: false });
        p.ang = i / n * Math.PI * 2;
        p.step = function () {
          if (this.t < 170 && b.alive) {
            this.ang += 0.04;
            const r = 26 + Math.min(10, this.t * 0.2);
            this.x = b.cx + Math.cos(this.ang) * r - 3; this.y = b.cy + Math.sin(this.ang) * r - 3;
            return true;
          }
          if (!this.flung) { this.flung = true; this.vx = Math.cos(this.ang) * 2.2; this.vy = Math.sin(this.ang) * 2.2; this.wallStop = true; }
          return false;
        };
        w.projectiles.push(p);
      }
    },
    tick: (b, w, t) => t > 60,
  },
  spikes: {
    tele: 20, stun: 0,
    start(b, w) {
      const dir = toward(b, w), n = b.enraged ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const x = b.cx + dir * (24 + i * 22);
        if (x < b.arenaL + 4 || x > b.arenaR - 4) break;
        w.effects.push(new Hazard(x, b.floorY, i * 7));
      }
    },
    tick: (b, w, t) => t > 50,
  },
  bounce: {
    tele: 26, stun: 0,
    start(b, w) {
      for (const d of [-1, 1]) {
        const p = shot(b, { x: b.cx, y: b.y, vx: d * 1.6, vy: -3, life: 260, wallStop: false, sprite: 'enemyShot' });
        p.step = function () {
          this.vy += 0.18; this.x += this.vx; this.y += this.vy;
          if (this.y + this.h > b.floorY) { this.y = b.floorY - this.h; this.vy = -4.6; }
          if (this.x < b.arenaL || this.x + this.w > b.arenaR) this.vx *= -1;
          return true;
        };
        w.projectiles.push(p);
      }
    },
    tick: (b, w, t) => t > 30,
  },
  homing: {
    tele: 26, stun: 0,
    start(b, w) { for (let i = 0; i < (b.enraged ? 4 : 3); i++) w.projectiles.push(homing(b, w, i)); },
    tick: (b, w, t) => t > 30,
  },
  slam: {
    tele: 20, stun: 60,
    start(b) { b.slamY = b.y; },
    tick(b, w, t) {
      if (t < 30) { b.y += (b.floorY - 125 - b.y) * 0.15; return false; }
      if (t < 60) { b.x += (w.player.cx - b.cx) * 0.12; b.x = Math.max(b.arenaL + 2, Math.min(b.arenaR - b.w - 2, b.x)); return false; }
      b.pose = 'air';
      b.y += 6;
      if (b.y + b.h >= b.floorY) { b.y = b.floorY - b.h; shockwaves(b, w); return true; }
      return false;
    },
  },
};

function homing(b, w, i) {
  const p = shot(b, { x: b.cx, y: b.cy, vx: (i - 1) * 1.5, vy: -1.5, life: 220, wallStop: false });
  p.step = function (world) {
    const pl = world.player, dx = pl.cx - (this.x + 3), dy = pl.cy - (this.y + 3), d = Math.hypot(dx, dy) || 1;
    if (this.t > 15) { this.vx += dx / d * 0.06; this.vy += dy / d * 0.06; }
    const sp = Math.hypot(this.vx, this.vy), max = 1.5;
    if (sp > max) { this.vx *= max / sp; this.vy *= max / sp; }
    this.x += this.vx; this.y += this.vy;
    return true;
  };
  return p;
}

// ---------- o chefe ----------
export class Boss {
  constructor(def, x, y, arena, variant = 0) {
    this.def = def;
    this.variant = variant;
    this.w = def.look ? Math.min(34, def.look.rx * 2 - 2) : 26;
    this.h = def.look ? Math.min(30, def.look.ry * 2) : 26;
    Object.assign(this, { x, y: 12 * TILE - this.h, vx: 0, vy: 0, alive: true, state: 'sleep', t: 0, flash: 0, facing: -1, contact: 1 });
    this.hp = this.maxHp = def.hp; this.shownHp = 0;
    this.name = def.name; this.type = 'boss_' + def.id; this.isBoss = true;
    this.arenaL = (arena.left + 1) * TILE; this.arenaR = arena.right * TILE;
    this.floorY = 12 * TILE;
    this.queue = []; this.pose = 'idle';
    this.hoverY = this.floorY - 70 - (variant ? 18 : 0);
    if (def.move === 'hover') this.y = this.hoverY;
  }
  // arte gerada só quando for desenhar (a lógica roda sem navegador nos testes)
  get frames() { return this._fr || (this._fr = bossFrames(this.def, this.variant)); }
  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }
  get enraged() { return this.hp <= this.maxHp / 2; }
  get harmless() { return this.hidden || this.state === 'sleep' || this.state === 'intro'; }
  wake() { if (this.state === 'sleep') this.set('intro'); }
  set(s) { this.state = s; this.t = 0; }

  hurt(world, dmg) {
    if (!this.alive || this.hidden || this.state === 'sleep' || this.state === 'intro') return;
    this.hp -= dmg; this.flash = 6; sfx('hit');
    if (this.hp <= 0) { this.hp = 0; this.alive = false; this.set('dying'); world.shake = 10; world.onEnemyKilled?.(this); }
  }

  nextAttack() {
    if (!this.queue.length) this.queue = [...this.def.attacks].sort(() => Math.random() - 0.5);
    return this.queue.shift();
  }

  update(world) {
    this.t++;
    if (this.flash > 0) this.flash--;
    if (this.shownHp < this.hp) this.shownHp = Math.min(this.hp, this.shownHp + 0.4); else this.shownHp = this.hp;
    const p = world.player, k = (this.enraged ? 0.72 : 1) / (this.def.speed || 1);
    switch (this.state) {
      case 'sleep': return;
      case 'intro': if (this.t > 70) this.set('idle'); break;
      case 'idle': {
        this.pose = 'idle';
        this.facing = p.cx < this.cx ? -1 : 1;
        if (this.def.move === 'ground') this.vx = Math.abs(p.cx - this.cx) > 50 ? this.facing * 0.45 * (this.def.speed || 1) : 0;
        if (this.def.move === 'hover') { this.vx = Math.sign(p.cx - this.cx) * 0.5; this.y += (this.hoverY + Math.sin(this.t * 0.05) * 6 - this.y) * 0.08; }
        if (this.t > 55 * k) { this.atk = ATTACKS[this.nextAttack()]; this.atk.prepare?.(this, world); this.set('tele'); }
        break;
      }
      case 'tele':
        this.pose = 'prep'; this.vx = 0;
        if (this.t > this.atk.tele * k) { this.atk.start(this, world); this.set('attack'); }
        break;
      case 'attack':
        if (this.atk.tick(this, world, this.t)) { this.vx = 0; this.set(this.atk.stun ? 'stun' : 'idle'); if (!this.atk.stun) this.t = -10; }
        break;
      case 'stun':
        this.pose = 'stun'; this.vx = 0;
        if (this.t > this.atk.stun * k) this.set('idle');
        break;
      case 'dying':
        if (this.t % 6 === 0) world.burst(this.x + Math.random() * this.w, this.y + Math.random() * this.h, this.t % 12 ? this.def.look?.color || '#f2a6d8' : '#ffffff', 8);
        if (this.t === 100) world.onBossPartDone?.(this);
        return;
    }
    if (this.hidden) return;
    const ground = this.def.move === 'ground' || ((this.state === 'attack') && ['hop', 'teleport'].includes(this.atkName()) && this.def.move !== 'hover');
    if (this.def.move === 'hover' && !(this.state === 'attack' && this.atk === ATTACKS.slam)) {
      this.x += this.vx;
      this.x = Math.max(this.arenaL + 2, Math.min(this.arenaR - this.w - 2, this.x));
      if (this.state === 'stun') this.y += (this.floorY - this.h - this.y) * 0.08;   // tonto, desce e fica ao alcance
      else if (this.state !== 'attack') this.y += (this.hoverY - this.y) * 0.05;
    } else if (this.def.move !== 'hover' && (ground || this.def.move === 'static')) {
      this.vy = Math.min(this.vy + PHYS.gravity, PHYS.maxFall);
      moveBody(this, world.map);
      this.x = Math.max(this.arenaL + 1, Math.min(this.arenaR - this.w - 1, this.x));
    }
  }
  atkName() { return Object.keys(ATTACKS).find(k => ATTACKS[k] === this.atk); }

  draw(ctx, cam) {
    if (this.hidden) return;
    if (this.state === 'dying' && (this.t > 100 || (this.t > 70 && (this.t >> 1) & 1))) return;
    // avisos no chão
    if (this.marks && (this.t >> 2) & 1) { ctx.fillStyle = '#ff7a8a'; for (const x of this.marks) ctx.fillRect(Math.round(x - 5 - cam.x), this.floorY - 2 - cam.y, 10, 2); }
    if (this.beam) {
      const y = this.beam.y - cam.y, x0 = this.arenaL - cam.x, w = this.arenaR - this.arenaL;
      if (this.beam.on) { ctx.fillStyle = '#ffe28a'; ctx.fillRect(x0, y, w, this.beam.h); ctx.fillStyle = '#ffffff'; ctx.fillRect(x0, y + 3, w, 4); }
      else if ((this.t >> 2) & 1) { ctx.fillStyle = '#ff7a8a'; ctx.fillRect(x0, y + 4, w, 1); }
    }
    const fr = this.state === 'stun' || this.state === 'dying' ? this.frames.stun
      : this.state === 'tele' ? this.frames.prep : this.pose === 'air' ? this.frames.air : this.frames.idle;
    const ox = this.state === 'tele' ? ((this.t >> 1) & 1 ? 1 : -1) : 0;
    drawSprite(ctx, fr, this.cx + ox - cam.x, this.y + this.h + this.frames.footPad - cam.y, this.facing, this.flash > 0, this.frames.ax ?? (fr.width >> 1));
    if (this.state === 'stun') for (let i = 0; i < 3; i++) {
      const a = this.t * 0.12 + i * 2.1;
      ctx.fillStyle = '#ffe28a';
      ctx.fillRect(Math.round(this.cx + Math.cos(a) * 14 - cam.x), Math.round(this.y - 8 + Math.sin(a) * 3 - cam.y), 2, 2);
    }
  }
}

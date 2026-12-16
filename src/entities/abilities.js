// Habilidades secundárias e ataques carregados dos dois gatinhos.
import { TILE } from '../config.js';
import { SOLID, ONEWAY } from '../world/tilemap.js';
import { overlap } from '../world/physics.js';
import { Projectile } from './projectile.js';
import { S } from '../gfx/sprites.js';
import { drawSprite } from '../gfx/pixel.js';
import { sfx } from '../core/audio.js';

// ---------- GOTA: magia azul (atordoa e puxa em área) ----------
export const BLUE = { radius: 64, stunFrames: 120, minDist: 28 };

export function castBlue(p, world) {
  sfx('blue');
  const f = p.wallDir ? -p.wallDir : p.facing;
  let done = false;
  const detonate = function (w) {
    if (done) return;
    done = true;
    const ox = this.x + this.w / 2, oy = this.y + this.h / 2;
    w.ring(ox, oy, '#9fd0ff', BLUE.radius);
    for (const e of w.enemies) {
      if (!e.alive || !e.applyStun) continue;            // chefes são pesados demais para puxar
      if (Math.hypot(e.cx - ox, e.y + e.h / 2 - oy) <= BLUE.radius) e.applyStun(BLUE.stunFrames, p.cx, BLUE.minDist);
    }
  };
  world.projectiles.push(new Projectile({
    owner: 'player', sprite: 'blueOrb', dmg: 0,
    x: p.cx + f * 8 - 4, y: p.y + 3, w: 8, h: 8, vx: 3.2 * f, vy: 0, drag: 0.93, life: 34,
    onHit() { return 'end'; },
    onEnd: detonate,
  }));
}

// ---------- GOTA: PURPLE (tiro carregado, atravessa quem morre) ----------
export function firePurple(p, world) {
  sfx('big');
  const f = p.wallDir ? -p.wallDir : p.facing;
  const dmg = 3 + p.dmgBonus;
  world.shake = 3;
  world.projectiles.push(new Projectile({
    owner: 'player', sprite: 'purpleShot', dmg,
    x: p.cx + f * 6 - 7, y: p.y - 1, w: 14, h: 14, vx: 3.6 * f, vy: 0, life: 110, wallStop: true,
    onHit(e, w) {
      e.hurt(w, dmg, f * 3, -2.8);
      w.burst(e.cx ?? e.x + e.w / 2, e.y + e.h / 2, '#d9a8ff', 10);
      w.hitstop = 3;
      return e.alive ? 'end' : 'keep';                   // derrubou? segue voando
    },
  }));
}

// ---------- QUEIJO: fantasminha invocado ----------
export const SPIRIT = { life: 300, cooldown: 600, speed: 1.9, absorbRadius: 72 };

export class Spirit {
  constructor(owner) {
    this.owner = owner;
    this.x = owner.cx - 5; this.y = owner.y - 14; this.w = 10; this.h = 10;
    this.life = SPIRIT.life; this.t = 0; this.alive = true;
    this.cd = new Map();     // cooldown de acerto por inimigo
  }
  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }
  update(world) {
    this.t++;
    if (--this.life <= 0) { this.alive = false; world.burst(this.cx, this.cy, '#f4eeff', 10); return; }
    // persegue o inimigo vivo mais próximo
    let target = null, best = 220;
    for (const e of world.enemies) {
      if (!e.alive || e.state === 'sleep') continue;
      const d = Math.hypot(e.x + e.w / 2 - this.cx, e.y + e.h / 2 - this.cy);
      if (d < best) { best = d; target = e; }
    }
    const tx = target ? target.x + target.w / 2 : this.owner.cx - this.owner.facing * 14;
    const ty = target ? target.y + target.h / 2 : this.owner.y - 10 + Math.sin(this.t * 0.1) * 3;
    const dx = tx - this.cx, dy = ty - this.cy, d = Math.hypot(dx, dy) || 1;
    const sp = target ? SPIRIT.speed : Math.min(SPIRIT.speed, d * 0.1);
    this.x += dx / d * sp; this.y += dy / d * sp;
    this.facing = dx < 0 ? -1 : 1;
    for (const [e, c] of this.cd) this.cd.set(e, c - 1);
    for (const e of world.enemies) {
      if (!e.alive || (this.cd.get(e) ?? 0) > 0 || !overlap(this, e)) continue;
      e.hurt(world, 1, this.facing * 1.2, -1.5);
      this.cd.set(e, 30);
      world.burst(this.cx, this.cy, '#ffb3c7', 4);
    }
    // atrai projéteis inimigos e os engole (escudo temporário)
    for (const s of world.projectiles) {
      if (s.owner === 'player' || !s.alive || !s.steerable) continue;
      const sx = s.x + s.w / 2 - this.cx, sy = s.y + s.h / 2 - this.cy, sd = Math.hypot(sx, sy);
      if (sd < 8) { s.alive = false; world.burst(this.cx, this.cy, '#d9a8ff', 4); continue; }
      if (sd < SPIRIT.absorbRadius) { s.vx += -sx / sd * 0.45; s.vy += -sy / sd * 0.45; s.gravity = 0; s.vx *= 0.94; s.vy *= 0.94; }
    }
  }
  draw(ctx, cam) {
    if (this.life < 60 && (this.t >> 2) & 1) return;       // pisca antes de sumir
    drawSprite(ctx, S.spirit[(this.t >> 3) & 1], this.cx - cam.x, this.y + this.h + 3 - cam.y, this.facing);
  }
}

export function summonSpirit(p, world) {
  world.summons = world.summons.filter(s => s.owner !== p);   // só um por vez
  world.summons.push(new Spirit(p));
  sfx('spirit');
  world.burst(p.cx, p.y - 8, '#f4eeff', 10);
  return SPIRIT.cooldown;
}

// ---------- QUEIJO: minhoca amaldiçoada (carregado) ----------
export class Worm {
  constructor(x, groundY, dmg, facing) {
    Object.assign(this, { x, groundY, dmg, facing, t: 0, alive: true, hit: new Set(), height: 0 });
  }
  get box() { return { x: this.x - 15, y: this.groundY - Math.max(8, this.height), w: 30, h: Math.max(8, this.height) }; }
  update(world) {
    this.t++;
    const t = this.t;
    this.height = t < 10 ? t * 4.2 : t < 30 ? 42 : Math.max(0, 42 - (t - 30) * 3.5);
    if (t < 10 && t % 2 === 0) world.burst(this.x + (Math.random() - 0.5) * 20, this.groundY, '#c99c72', 2);
    if (t === 12) { world.shake = 5; world.hitstop = 2; }
    if (t >= 10 && t <= 24) {
      for (const e of world.enemies) {
        if (!e.alive || this.hit.has(e) || !overlap(this.box, e)) continue;
        this.hit.add(e);
        e.hurt(world, this.dmg, this.facing * 2, -3.4);
        world.burst(e.x + e.w / 2, e.y + e.h / 2, '#ffffff', 10);
        world.hitstop = 4;
      }
    }
    if (t > 42) this.alive = false;
  }
  draw(ctx, cam) {
    const top = this.groundY - this.height;
    for (let y = this.groundY - 6; y > top + 8; y -= 7) drawSprite(ctx, S.wormSeg, this.x - cam.x, y + 5 - cam.y, 1);
    if (this.height > 6) drawSprite(ctx, S.wormHead[this.t >= 10 && this.t <= 22 && (this.t >> 2) & 1 ? 1 : 0], this.x - cam.x, top + 14 - cam.y, this.facing);
    ctx.fillStyle = '#5b4c85';                               // buraco no chão
    ctx.fillRect(Math.round(this.x - 12 - cam.x), Math.round(this.groundY - 1 - cam.y), 24, 2);
  }
}

// chão abaixo de (x, desdeY) em até 5 tiles; senão, o próprio y
export function findGround(map, x, fromY) {
  const tx = Math.floor(x / TILE);
  for (let ty = Math.floor(fromY / TILE); ty < Math.floor(fromY / TILE) + 5; ty++) {
    const t = map.get(tx, ty);
    if (t === SOLID || t === ONEWAY) return ty * TILE;
  }
  return null;
}

export function summonWorm(p, world) {
  sfx('big');
  const x = p.cx + p.facing * 38;
  // não deixa a minhoca nascer dentro de uma parede
  const feet = p.y + p.h;
  const tileAtFeet = world.map.get(Math.floor(x / TILE), Math.floor((feet - 4) / TILE));
  const wx = tileAtFeet === SOLID ? p.cx + p.facing * 14 : x;
  const gy = findGround(world.map, wx, feet - 2) ?? feet;
  world.effects.push(new Worm(wx, gy, 3 + p.dmgBonus, p.facing));
}

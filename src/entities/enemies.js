// Inimigos comuns. Para criar um novo: estenda Enemy e registre em ENEMY_TYPES.
import { PHYS, TILE } from '../config.js';
import { moveBody, groundBelow } from '../world/physics.js';
import { S } from '../gfx/sprites.js';
import { drawSprite } from '../gfx/pixel.js';
import { Projectile } from './projectile.js';
import { sfx } from '../core/audio.js';

export class Enemy {
  constructor(x, y, w, h, hp) {
    Object.assign(this, { x, y, w, h, hp, maxHp: hp, vx: 0, vy: 0, alive: true, flash: 0, stun: 0, t: 0, facing: -1, contact: 1, dizzy: 0, pullT: 0, pullX: 0 });
  }
  get cx() { return this.x + this.w / 2; }
  get stunned() { return this.stun > 0 || this.dizzy > 0; }
  get harmless() { return this.dizzy > 0; }      // tonto não machuca
  // magia azul: tonteia e puxa em direção a (px), sem chegar mais perto que minDist
  applyStun(frames, px, minDist) {
    this.dizzy = Math.max(this.dizzy, frames);
    const side = Math.sign(this.cx - px) || 1;
    const dist = Math.abs(this.cx - px);
    const goal = Math.max(minDist, dist - 56);
    if (goal < dist) { this.pullX = px + side * goal - this.w / 2; this.pullT = 20; }
  }
  // velocidade horizontal enquanto é puxado
  pullVx() { return Math.max(-4, Math.min(4, (this.pullX - this.x) * 0.25)); }
  hurt(world, dmg, kx = 0, ky = 0) {
    if (!this.alive) return;
    this.hp -= dmg;
    this.flash = 8;
    sfx('hit');
    this.stun = 18;
    this.vx = kx; this.vy = ky;         // "quica" e é empurrado
    if (this.hp <= 0) this.die(world);
  }
  die(world) {
    this.alive = false;
    sfx('pop');
    world.onEnemyKilled?.(this);
    world.burst(this.x + this.w / 2, this.y + this.h / 2, '#e3c7ff', 14);
    world.burst(this.x + this.w / 2, this.y + this.h / 2, '#ffffff', 6);
  }
  tick() { this.t++; if (this.flash > 0) this.flash--; if (this.stun > 0) this.stun--; if (this.dizzy > 0) this.dizzy--; if (this.pullT > 0) this.pullT--; }
  drawDizzy(ctx, cam) {
    if (this.dizzy <= 0) return;
    for (let i = 0; i < 2; i++) {
      const a = this.t * 0.15 + i * Math.PI;
      ctx.fillStyle = '#9fd0ff';
      ctx.fillRect(Math.round(this.cx + Math.cos(a) * 7 - cam.x), Math.round(this.y - 4 + Math.sin(a) * 2 - cam.y), 2, 2);
    }
  }
}

// Gosminha: patrulha e vira na beira do chão ou na parede.
export class Slime extends Enemy {
  constructor(x, y) { super(x, y, 12, 10, 2); this.speed = 0.4; this.type = 'slime'; }
  update(world) {
    this.tick();
    if (this.pullT > 0) this.vx = this.pullVx();
    else if (this.stunned) this.vx *= 0.9;
    else {
      const aheadX = this.facing > 0 ? this.x + this.w + 2 : this.x - 2;
      if (this.onGround && (!groundBelow(world.map, aheadX, this.y + this.h) || this.hitL || this.hitR)) this.facing *= -1;
      this.vx = this.facing * this.speed;
    }
    this.vy = Math.min(this.vy + PHYS.gravity, PHYS.maxFall);
    moveBody(this, world.map);
    if (this.y > world.map.pixelH + 40) this.alive = false;
  }
  draw(ctx, cam) {
    const img = S.slime[(this.t >> 4) & 1];
    drawSprite(ctx, img, this.x + this.w / 2 - cam.x, this.y + this.h + 1 - cam.y, this.facing, this.flash > 0);
    this.drawDizzy(ctx, cam);
  }
}

// Morceguinho amaldiçoado: flutua em onda e se aproxima devagar.
export class Flyer extends Enemy {
  constructor(x, y) { super(x, y, 12, 9, 1); this.baseY = y; this.type = 'flyer'; }
  update(world) {
    this.tick();
    const p = world.player;
    if (this.pullT > 0) { this.x += this.pullVx(); }
    else if (this.stunned) { this.x += this.vx; this.baseY += this.vy; this.vx *= 0.88; this.vy *= 0.88; }
    else if (p && Math.abs(p.cx - this.x) < 150) {
      this.facing = p.cx < this.x ? -1 : 1;
      this.x += this.facing * 0.5;
      this.baseY += Math.sign(p.y - this.baseY) * 0.15;
    }
    if (!this.dizzy) this.y = this.baseY + Math.sin(this.t * 0.06) * 10;
  }
  draw(ctx, cam) {
    const img = S.flyer[(this.t >> 3) & 1];
    drawSprite(ctx, img, this.x + this.w / 2 - cam.x, this.y + this.h + 3 - cam.y, this.facing, this.flash > 0);
    this.drawDizzy(ctx, cam);
  }
}

// Pula-pula: espera, agacha e salta em direção ao gatinho.
export class Hopper extends Enemy {
  constructor(x, y) { super(x, y, 12, 10, 2); this.type = 'hopper'; this.wait = 60; }
  update(world) {
    this.tick();
    const p = world.player;
    if (this.pullT > 0) this.vx = this.pullVx();
    else if (this.stunned) this.vx *= 0.9;
    else if (this.onGround) {
      this.vx *= 0.7;
      if (--this.wait <= 0 && Math.abs(p.cx - this.cx) < 170) {
        this.facing = p.cx < this.cx ? -1 : 1;
        this.vx = this.facing * 1.4; this.vy = -4; this.wait = 55 + (this.t % 30);
      }
    }
    this.vy = Math.min(this.vy + PHYS.gravity, PHYS.maxFall);
    moveBody(this, world.map);
    if (this.y > world.map.pixelH + 40) this.alive = false;
  }
  draw(ctx, cam) {
    const img = S.hopper[this.onGround ? (this.wait < 12 ? 1 : 0) : 2];
    drawSprite(ctx, img, this.cx - cam.x, this.y + this.h + 1 - cam.y, this.facing, this.flash > 0);
    this.drawDizzy(ctx, cam);
  }
}

// Olho-torre: parado, atira bolinhas lentas quando o gatinho chega perto.
export class Turret extends Enemy {
  constructor(x, y) { super(x, y, 12, 14, 3); this.type = 'turret'; this.cool = 80; }
  update(world) {
    this.tick();
    const p = world.player;
    this.facing = p.cx < this.cx ? -1 : 1;
    if (this.pullT > 0) { this.vx = this.pullVx(); this.x += this.vx; }
    if (this.stunned) return;
    if (--this.cool <= 0 && Math.abs(p.cx - this.cx) < 170 && Math.abs(p.cy - this.y) < 90) {
      const dx = p.cx - this.cx, dy = p.cy - (this.y + 4), d = Math.hypot(dx, dy) || 1;
      world.projectiles.push(new Projectile({ owner: 'enemy', sprite: 'enemyShot', dmg: 1, steerable: true, x: this.cx - 3, y: this.y + 2, w: 6, h: 6, vx: dx / d * 1.3, vy: dy / d * 1.3, life: 160 }));
      this.cool = 110;
    }
  }
  draw(ctx, cam) {
    drawSprite(ctx, S.turret[this.cool < 20 ? 1 : 0], this.cx - cam.x, this.y + this.h + 1 - cam.y, this.facing, this.flash > 0);
    this.drawDizzy(ctx, cam);
  }
}

// Ouriço: devagarinho, mas aguenta bastante.
export class Spiky extends Slime {
  constructor(x, y) { super(x, y); this.type = 'spiky'; this.hp = this.maxHp = 4; this.speed = 0.3; }
  draw(ctx, cam) {
    drawSprite(ctx, S.spiky[(this.t >> 4) & 1], this.cx - cam.x, this.y + this.h + 1 - cam.y, this.facing, this.flash > 0);
    this.drawDizzy(ctx, cam);
  }
}

// Fantasminha: aparece e some. Invisível, não machuca e não pode ser acertado.
export class Ghost extends Enemy {
  constructor(x, y) { super(x, y, 12, 12, 2); this.type = 'ghost'; this.baseY = y; this.realY = y; this.cycle = Math.floor(Math.random() * 240); }
  get visible() { return this.cycle % 240 < 150; }
  update(world) {
    this.tick(); this.cycle++;
    const p = world.player;
    if (this.pullT > 0) this.x += this.pullVx();
    else if (!this.stunned && this.visible) {
      this.facing = p.cx < this.cx ? -1 : 1;
      this.x += this.facing * 0.45;
      this.baseY += Math.sign(p.cy - this.baseY) * 0.25;
    }
    this.realY = this.baseY + Math.sin(this.t * 0.05) * 6;
    this.y = this.visible ? this.realY : -9999;   // sumido = fora de alcance
  }
  draw(ctx, cam) {
    const k = this.cycle % 240;
    const alpha = k < 150 ? (k > 120 ? (150 - k) / 30 : Math.min(1, k / 20)) : 0.12;
    ctx.globalAlpha = alpha;
    drawSprite(ctx, S.ghost[(this.t >> 3) & 1], this.cx - cam.x, this.realY + this.h + 3 - cam.y, this.facing, this.flash > 0);
    ctx.globalAlpha = 1;
    if (this.visible) this.drawDizzy(ctx, cam);
  }
}

// Nuvem chuvosa: voa no alto e solta gotas quando passa em cima do gatinho.
export class Cloud extends Enemy {
  constructor(x, y) { super(x, y, 16, 10, 2); this.type = 'cloud'; this.cool = 60; }
  update(world) {
    this.tick();
    const p = world.player;
    if (this.pullT > 0) { this.x += this.pullVx(); return; }
    if (this.stunned) return;
    if (Math.abs(p.cx - this.cx) < 220) this.x += Math.sign(p.cx - this.cx) * 0.6;
    if (--this.cool <= 0 && Math.abs(p.cx - this.cx) < 18 && p.y > this.y) {
      world.projectiles.push(new Projectile({ owner: 'enemy', sprite: 'enemyShot', dmg: 1, steerable: true, x: this.cx - 3, y: this.y + 10, w: 6, h: 6, vx: 0, vy: 0.5, gravity: 0.08, life: 160 }));
      this.cool = 110;
    }
  }
  draw(ctx, cam) {
    drawSprite(ctx, S.cloud[(this.t >> 4) & 1], this.cx - cam.x, this.y + this.h + 4 - cam.y, this.facing, this.flash > 0);
    this.drawDizzy(ctx, cam);
  }
}

export const ENEMY_TYPES = {
  slime: (tx, ty) => new Slime(tx * TILE + 2, ty * TILE - 10),
  flyer: (tx, ty) => new Flyer(tx * TILE + 2, ty * TILE),
  hopper: (tx, ty) => new Hopper(tx * TILE + 2, ty * TILE - 10),
  turret: (tx, ty) => new Turret(tx * TILE + 2, ty * TILE - 14),
  spiky: (tx, ty) => new Spiky(tx * TILE + 2, ty * TILE - 10),
  ghost: (tx, ty) => new Ghost(tx * TILE + 2, ty * TILE),
  cloud: (tx, ty) => new Cloud(tx * TILE, ty * TILE),
};
export const GROUND_TYPES = ['slime', 'hopper', 'turret', 'spiky'];
export const ENEMY_NAMES = { slime: 'GOSMINHA', flyer: 'MORCEGUINHO', hopper: 'PULA-PULA', turret: 'OLHO-TORRE', spiky: 'OURIÇO' };

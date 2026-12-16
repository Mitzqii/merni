// Coisas que se pegam: moedas, coraçõezinhos, orbes de feitiço, e o baú.
import { PHYS } from '../config.js';
import { moveBody, overlap } from '../world/physics.js';
import { S } from '../gfx/sprites.js';
import { drawSprite } from '../gfx/pixel.js';
import { sfx } from '../core/audio.js';

export class Pickup {
  constructor(kind, x, y, opts = {}) {
    Object.assign(this, { kind, x, y, w: 8, h: 8, vx: 0, vy: -2.5, t: 0, alive: true, value: 1, life: 720 }, opts);
    if (kind === 'spell') { this.w = this.h = 12; this.life = Infinity; this.vy = -3; }
  }
  update(world) {
    this.t++;
    if (--this.life <= 0) { this.alive = false; return; }
    const p = world.player;
    const dx = p.cx - (this.x + this.w / 2), dy = p.cy - (this.y + this.h / 2);
    if (world.autoCollect && !p.dead && this.t > 30) {          // fim da missão: tudo voa para o gatinho
      const d = Math.hypot(dx, dy) || 1;
      this.x += dx / d * 5; this.y += dy / d * 5;
    } else if (!p.dead && this.t > 20 && Math.hypot(dx, dy) < (p.mods?.magnet ? 110 : 40)) {   // imã suave
      this.x += Math.sign(dx) * 2; this.y += Math.sign(dy) * 2; this.vy = 0;
    } else {
      this.vy = Math.min(this.vy + PHYS.gravity * 0.8, 3);
      moveBody(this, world.map);
      if (this.onGround) this.vx *= 0.8;
      if (this.y > world.map.pixelH + 20) this.alive = false;
    }
    if (!p.dead && this.t > 10 && overlap(this, p)) { this.alive = false; world.collect(this); }
  }
  draw(ctx, cam) {
    if (this.life < 120 && (this.t >> 2) & 1) return;
    const bob = this.onGround ? Math.round(Math.sin(this.t * 0.1)) : 0;
    const x = this.x + this.w / 2 - cam.x, y = this.y + this.h + 1 + bob - cam.y;
    if (this.kind === 'coin') drawSprite(ctx, S.coin[(this.t >> 3) & 3], x, y);
    else if (this.kind === 'heart') drawSprite(ctx, S.heartSmall, x, y);
    else drawSprite(ctx, S.spellOrb[(this.t >> 4) & 1], x, y + 1);
  }
}

export class Chest {
  constructor(x, y) { Object.assign(this, { x, y, w: 16, h: 12, opened: false, alive: true, t: 0 }); }
  update(world) {
    this.t++;
    if (!this.opened && !world.player.dead && overlap(this, world.player)) {
      this.opened = true;
      world.openChest(this);
    }
  }
  draw(ctx, cam) { drawSprite(ctx, S.chest[this.opened ? 1 : 0], this.x + this.w / 2 - cam.x, this.y + this.h + 2 - cam.y); }
}

// Almofadinha de descanso: cura 1 coração na primeira vez que o gatinho passa.
export class Cushion {
  constructor(x, y) { Object.assign(this, { x, y, w: 16, h: 8, used: false, alive: true, t: 0 }); }
  update(world) {
    this.t++;
    const p = world.player;
    if (!this.used && !p.dead && overlap(this, p)) {
      this.used = true;
      p.hp = Math.min(p.maxHp, p.hp + 1);
      sfx('heal');
      world.ring(this.x + 8, this.y, '#ffb3c7', 30);
      world.toast('DESCANSO: +1 CORAÇÃO');
    }
    if (!this.used && this.t % 20 === 0) world.puff(this.x + 4 + (this.t % 8), this.y - 2);
  }
  draw(ctx, cam) { drawSprite(ctx, S.cushion[this.used ? 1 : 0], this.x + 8 - cam.x, this.y + this.h + 1 - cam.y); }
}

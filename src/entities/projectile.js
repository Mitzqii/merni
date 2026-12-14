// Projétil genérico (do jogador ou dos inimigos).
// Opções: pierce (atravessa), onHit(enemy, world) -> 'keep' para continuar vivo,
// onEnd(world) quando some, steerable (pode ser atraído pela invocação).
import { S } from '../gfx/sprites.js';
import { overlap } from '../world/physics.js';

export class Projectile {
  constructor(o) {
    Object.assign(this, { gravity: 0, wallStop: true, alive: true, t: 0, drag: 1 }, o);
    this.hitSet = new Set();
  }
  kill(world) {
    if (!this.alive) return;
    this.alive = false;
    this.onEnd?.(world);
  }
  update(world) {
    this.t++;
    // step(world) opcional: movimento personalizado (órbita, quique, perseguição). true = já se moveu.
    if (!(this.step && this.step(world))) {
      this.vy += this.gravity;
      this.vx *= this.drag; this.vy *= this.drag === 1 ? 1 : this.drag;
      this.x += this.vx; this.y += this.vy;
    }
    if (--this.life <= 0) return this.kill(world);
    if (this.wallStop && world.map.solidAt(this.x + this.w / 2, this.y + this.h / 2)) {
      world.burst(this.x + this.w / 2, this.y + this.h / 2, '#ffffff', 3);
      return this.kill(world);
    }
    if (this.owner === 'player') {
      for (const e of world.enemies) {
        if (!e.alive || this.hitSet.has(e) || !overlap(this, e)) continue;
        this.hitSet.add(e);
        if (this.onHit(e, world) !== 'keep') return this.kill(world);
      }
    } else if (world.player && !world.player.dead && overlap(this, world.player)) {
      const hit = world.player.hurt(world, this.dmg, this.x + this.w / 2);
      if (!this.pierce && (hit || !this.pierce)) this.kill(world);
    }
  }
  draw(ctx, cam) {
    const spr = S[this.sprite];
    const img = Array.isArray(spr) ? spr[(this.t >> 3) % spr.length] : spr;
    ctx.drawImage(img, Math.round(this.x + this.w / 2 - img.width / 2 - cam.x), Math.round(this.y + this.h / 2 - img.height / 2 - cam.y));
  }
}

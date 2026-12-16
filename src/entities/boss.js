// Chefe de teste: REI GOSMA.
// Padrão: pula em cima do jogador -> aterrissa soltando ondas no chão -> fica TONTO (janela de ataque).
// Alterna com uma cuspida em leque. Abaixo de 50% de vida fica mais rápido.
import { PHYS } from '../config.js';
import { moveBody } from '../world/physics.js';
import { Projectile } from './projectile.js';
import { S } from '../gfx/sprites.js';
import { drawSprite } from '../gfx/pixel.js';
import { sfx } from '../core/audio.js';

export class KingGoo {
  constructor(x, y) {
    Object.assign(this, { x, y, w: 30, h: 24, vx: 0, vy: 0, hp: 24, maxHp: 24, alive: true, state: 'sleep', t: 0, flash: 0, facing: -1, contact: 1, n: 0, dyingT: 0 });
    this.name = 'REI GOSMA'; this.type = 'boss_kingGoo'; this.isBoss = true;
    this.shownHp = 0;  // para a barra encher na apresentação
  }
  get enraged() { return this.hp <= this.maxHp / 2; }
  get cx() { return this.x + this.w / 2; }

  wake() { if (this.state === 'sleep') this.set('intro'); }
  set(s) { this.state = s; this.t = 0; }

  hurt(world, dmg) {
    if (!this.alive || this.state === 'sleep' || this.state === 'intro') return;
    this.hp -= dmg;
    this.flash = 6;
    sfx('hit');
    if (this.hp <= 0) {
      this.hp = 0; this.alive = false; this.set('dying');
      world.onEnemyKilled?.(this);
      world.shake = 10;
    }
  }

  update(world) {
    this.t++;
    if (this.flash > 0) this.flash--;
    const p = world.player;
    const k = this.enraged ? 0.7 : 1;
    if (this.shownHp < this.hp) this.shownHp = Math.min(this.hp, this.shownHp + 0.4);
    else this.shownHp = this.hp;

    switch (this.state) {
      case 'sleep': break;
      case 'intro': if (this.t > 70) this.set('idle'); break;
      case 'idle':
        this.facing = p.cx < this.cx ? -1 : 1;
        this.vx = 0;
        if (this.t > 50 * k) { this.n++; this.set(this.n % 3 === 2 ? 'spitPrep' : 'prep'); }
        break;
      case 'prep':
        if (this.t > 30 * k) {
          this.vy = -5.6;
          const air = 45;
          this.vx = Math.max(-2.3, Math.min(2.3, (p.cx - this.cx) / air));
          this.set('air');
        }
        break;
      case 'air':
        if (this.onGround && this.t > 4) {
          world.shake = 6;
          for (const d of [-1, 1]) world.projectiles.push(new Projectile({
            owner: 'enemy', sprite: 'wave', dmg: 1, pierce: true, wallStop: true,
            x: this.cx - 4 + d * 14, y: this.y + this.h - 10, w: 8, h: 10, vx: d * (this.enraged ? 2.4 : 1.9), vy: 0, life: 140,
          }));
          world.burst(this.cx, this.y + this.h, '#f2a6d8', 12);
          this.vx = 0;
          this.set('stun');
        }
        break;
      case 'stun':
        if (this.t > 75 * k) this.set('idle');
        break;
      case 'spitPrep':
        this.facing = p.cx < this.cx ? -1 : 1;
        if (this.t > 24 * k) {
          const speeds = this.enraged ? [0.9, 1.5, 2.1, 2.7, 3.3] : [1.2, 1.9, 2.6];
          for (const s of speeds) world.projectiles.push(new Projectile({
            owner: 'enemy', sprite: 'enemyShot', dmg: 1, gravity: 0.12, steerable: true,
            x: this.cx + this.facing * 10, y: this.y + 4, w: 6, h: 6, vx: this.facing * s, vy: -3.2, life: 200,
          }));
          this.n++;
          this.set('idle');
          this.t = -20;
        }
        break;
      case 'dying':
        if (this.t % 6 === 0) world.burst(this.x + Math.random() * this.w, this.y + Math.random() * this.h, this.t % 12 ? '#f2a6d8' : '#ffffff', 8);
        if (this.t === 100) world.onBossDefeated();
        return;
    }
    if (this.state !== 'sleep') {
      this.vy = Math.min(this.vy + PHYS.gravity, PHYS.maxFall);
      moveBody(this, world.map);
    }
  }

  frame() {
    if (this.state === 'stun' || this.state === 'dying') return S.boss.stun;
    if (this.state === 'prep' || this.state === 'spitPrep') return S.boss.prep;
    if (this.state === 'air') return S.boss.air;
    return S.boss.idle;
  }

  draw(ctx, cam) {
    if (this.state === 'dying' && (this.t > 100 || (this.t > 70 && (this.t >> 1) & 1))) return;
    let ox = 0;
    if (this.state === 'prep' || this.state === 'spitPrep') ox = (this.t >> 1) & 1 ? 1 : -1;  // tremidinha de aviso
    drawSprite(ctx, this.frame(), this.cx + ox - cam.x, this.y + this.h + 2 - cam.y, this.facing, this.flash > 0);
    if (this.state === 'stun') {   // estrelinhas de tontura = "pode bater!"
      for (let i = 0; i < 3; i++) {
        const a = this.t * 0.12 + i * 2.1;
        ctx.fillStyle = '#ffe28a';
        ctx.fillRect(Math.round(this.cx + Math.cos(a) * 14 - cam.x), Math.round(this.y - 10 + Math.sin(a) * 3 - cam.y), 2, 2);
      }
    }
  }
}

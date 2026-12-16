// Definição dos dois gatinhos. Cada um é um "plugin" de combate para o Player.
// Etapa 2 adiciona aqui: habilidade secundária e ataque carregado.
import { overlap } from '../world/physics.js';
import { Projectile } from './projectile.js';
import { S } from '../gfx/sprites.js';
import { drawSprite } from '../gfx/pixel.js';
import { castBlue, firePurple, summonSpirit, summonWorm } from './abilities.js';
import { sfx } from '../core/audio.js';

// ------------------------------------------------------------------
// GOTA: gatinha maga, ataque à distância
// ------------------------------------------------------------------
export const MAGE = {
  id: 'mage', sprite: 'mage', name: 'GOTA', role: 'MAGIA À DISTÂNCIA',
  chargeColor: '#d9a8ff', specialIcon: 'blue', specialCd: 150,
  special(p, world) { castBlue(p, world); p.atk.shootT = 14; return this.specialCd; },
  chargedAttack(p, world) { firePurple(p, world); p.atk.shootT = 18; },
  createState: () => ({ cd: 0, shootT: 0 }),

  updateAttack(p, input, world) {
    const a = p.atk;
    if (a.cd > 0) a.cd--;
    if (a.shootT > 0) a.shootT--;
    if (!input.pressed.attack || a.cd > 0) return;
    const mine = world.projectiles.filter(s => s.owner === 'player').length;
    if (mine >= 3) return;                      // máx. 3 tiros na tela, como no Mega Man
    const f = p.wallDir ? -p.wallDir : p.facing;
    world.projectiles.push(new Projectile({
      owner: 'player', sprite: 'redShot', dmg: 1 + p.dmgBonus,
      x: p.cx + f * 8 - 3, y: p.y + 5, w: 6, h: 6, vx: 4 * f, vy: 0, life: 70,
      onHit(enemy, w) { enemy.hurt(w, this.dmg, f * 2.2, -2.4); w.burst(this.x + 3, this.y + 3, '#ff9fb0', 5); },
    }));
    a.cd = 8; a.shootT = 12;
    sfx('shoot');
  },
  attackPose: p => (p.atk.shootT > 0 && p.onGround ? 'shoot' : null),
  moveMultiplier: () => 1,
  lockFacing: () => false,
};

// ------------------------------------------------------------------
// QUEIJO: gatinho lutador, combo de bastão em 3 golpes
// ------------------------------------------------------------------
const COMBO = [
  null,
  { dur: 15, on: [3, 9], dmg: 1, kx: 1.6, ky: -1.5, box: (p, f) => ({ x: f > 0 ? p.x + p.w : p.x - 22, y: p.y - 3, w: 22, h: 16 }), fx: (p, f) => [p.cx + f * 13, p.cy] },
  { dur: 15, on: [3, 9], dmg: 1, kx: 1.0, ky: -3.2, box: (p, f) => ({ x: f > 0 ? p.x + 2 : p.x - 18, y: p.y - 16, w: 26, h: 26 }), fx: (p, f) => [p.cx + f * 6, p.cy - 4] },
  { dur: 22, on: [4, 13], dmg: 1, kx: 3.2, ky: -2.6, box: p => ({ x: p.cx - 24, y: p.y - 7, w: 48, h: 22 }), fx: p => [p.cx, p.cy] },
];

export const BRAWLER = {
  id: 'brawler', sprite: 'brawler', name: 'QUEIJO', role: 'CORPO A CORPO',
  chargeColor: '#ffffff', specialIcon: 'spirit', specialCd: 600,
  createState: () => ({ step: 0, t: 0, queued: false, hit: new Set(), cool: 0, thrustT: 0 }),
  special(p, world) { return summonSpirit(p, world); },
  // estocada: o golpe que chama a minhoca
  chargedAttack(p, world) {
    const a = p.atk;
    a.step = 0; a.queued = false; a.thrustT = 18;
    p.vx = p.facing * 1.4;
    summonWorm(p, world);
  },

  updateAttack(p, input, world) {
    const a = p.atk;
    if (a.cool > 0) a.cool--;
    if (a.thrustT > 0) { a.thrustT--; return; }
    if (input.pressed.attack) {
      if (a.step === 0 && a.cool === 0) this.start(p, 1);
      else if (a.step > 0 && a.step < 3 && a.t >= 4) a.queued = true;   // buffer do próximo golpe
    }
    if (a.step === 0) return;
    const s = COMBO[a.step];
    a.t++;
    if (a.step === 3 && a.t === 3) p.vx = p.facing * 2.2;              // avanço do giro final
    if (a.t >= s.on[0] && a.t <= s.on[1]) {
      const box = s.box(p, p.facing);
      for (const e of world.enemies) {
        if (!e.alive || a.hit.has(e) || !overlap(box, e)) continue;
        a.hit.add(e);
        e.hurt(world, s.dmg + p.dmgBonus, p.facing * s.kx, s.ky);
        world.hitstop = 3;
        world.burst(e.x + e.w / 2, e.y + e.h / 2, '#ffffff', 6);
      }
    }
    if (a.t >= s.dur) {
      if (a.queued) this.start(p, a.step + 1);
      else { a.cool = a.step === 3 ? 10 : 3; a.step = 0; }
    }
  },
  start(p, step) {
    const a = p.atk;
    a.step = step; a.t = 0; a.queued = false; a.hit.clear();
    sfx('slash');
    if (p.wallDir) p.facing = -p.wallDir;
  },
  cancelAttack(p) { p.atk.step = 0; p.atk.queued = false; p.atk.thrustT = 0; },
  attackPose: p => (p.atk.thrustT ? 'swing1' : p.atk.step ? 'swing' + p.atk.step : null),
  moveMultiplier: p => (p.atk.thrustT ? 0.2 : p.atk.step && p.onGround ? 0.45 : 1),
  lockFacing: p => p.atk.step > 0 || p.atk.thrustT > 0,

  drawAttack(ctx, p, cam) {
    const a = p.atk;
    if (!a.step) return;
    const s = COMBO[a.step];
    if (a.t < s.on[0] - 1 || a.t > s.on[1] + 2) return;
    const [x, y] = s.fx(p, p.facing);
    ctx.globalAlpha = a.t > s.on[1] ? 0.5 : 1;
    drawSprite(ctx, S.slash[a.step - 1], x - cam.x, y + 22 - cam.y, p.facing, false, 22);
    ctx.globalAlpha = 1;
  },
};

export const CHARACTERS = { mage: MAGE, brawler: BRAWLER };

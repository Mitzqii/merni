// Jogador: movimentação estilo Mega Man X (sem inércia escorregadia,
// coyote time, buffer de pulo, deslizar e pular na parede).
// O que muda entre os gatinhos fica em characters.js.
import { PHYS, PLAYER, TILE, COMBAT } from '../config.js';
import { ONEWAY, EMPTY } from '../world/tilemap.js';
import { moveBody, touchingWall, groundBelow } from '../world/physics.js';
import { S, CAT_AX } from '../gfx/sprites.js';
import { drawSprite } from '../gfx/pixel.js';
import { baseMods } from './equipment.js';
import { sfx } from '../core/audio.js';

export class Player {
  constructor(char, x, y, mods = baseMods()) {
    this.char = char;
    this.mods = mods;
    this.x = x; this.y = y; this.w = PLAYER.w; this.h = PLAYER.h;
    this.vx = 0; this.vy = 0;
    this.facing = 1;
    this.onGround = false;
    this.maxHp = PLAYER.maxHp + mods.hpBonus; this.hp = this.maxHp;
    this.dashT = 0; this.airDashT = 0; this.airDashUsed = false; this.doubleUsed = false; this.dashMomentum = false;
    this.charge = 0; this.wasHolding = false; this.specialCd = 0;
    this.shieldCd = 0;   // 0 = escudinho pronto
    this.invuln = 0; this.hurtT = 0;
    this.coyote = 0; this.jumpBuf = 0; this.wallLock = 0;
    this.wallDir = 0;           // parede em que está deslizando
    this.dead = false; this.deadT = 0;
    this.anim = 0;
    this.safe = { x, y };
    this.atk = char.createState();   // estado de combate específico do personagem
    this.pose = 'idle0';
  }

  get shieldReady() { return this.mods.shield && this.shieldCd === 0; }
  get chargeNeeded() { return this.mods.quickCharge ? Math.round(COMBAT.chargeFrames * 0.6) : COMBAT.chargeFrames; }

  hurt(world, dmg, fromX) {
    if (this.invuln > 0 || this.dead) return false;
    if (this.char.isInvulnerable?.(this)) return false;
    if (this.shieldReady) {           // escudinho segura o golpe
      this.shieldCd = 900; this.invuln = 40;
      world.ring?.(this.cx, this.cy, '#9fd0ff', 24);
      world.toast?.('ESCUDINHO!');
      sfx('shield');
      return false;
    }
    this.hp = Math.max(0, this.hp - dmg);
    this.invuln = PLAYER.invulnFrames;
    this.hurtT = PLAYER.hurtFrames;
    const dir = fromX < this.x + this.w / 2 ? 1 : -1;
    this.vx = dir * 1.6; this.vy = -2.4;
    world.shake = 4;
    sfx('hurt');
    world.burst(this.x + this.w / 2, this.y + 6, '#ffd0dc', 8);
    if (this.hp <= 0) { this.dead = true; this.deadT = 0; this.vy = -3.5; this.vx = 0; }
    return true;
  }

  update(input, world) {
    const map = world.map;
    this.anim++;
    if (this.dead) {               // animação de derrota: pulinho e queda
      this.deadT++;
      this.vy = Math.min(this.vy + PHYS.gravity, PHYS.maxFall);
      this.y += this.vy;
      return;
    }
    if (this.invuln > 0) this.invuln--;
    if (this.shieldCd > 0) this.shieldCd--;

    const controlLocked = this.hurtT > 0;
    if (this.hurtT > 0) this.hurtT--;

    // habilidades que tomam conta do movimento (investida do Banani)
    if (this.char.movementOverride?.(this, world)) {
      if (this.specialCd > 0) this.specialCd--;
      this.pose = this.pickPose();
      return;
    }

    // --- horizontal
    let dir = 0;
    if (!controlLocked) dir = (input.down.right ? 1 : 0) - (input.down.left ? 1 : 0);
    if (this.wallLock > 0) { this.wallLock--; dir = Math.sign(this.vx); }

    // --- dash (feitiços)
    const m = this.mods;
    if (!controlLocked && input.pressed.dash) {
      if (m.dash && this.onGround && !this.dashT) { this.dashT = PHYS.dashFrames; if (dir) this.facing = dir; sfx('dash'); }
      else if (m.airDash && !this.onGround && !this.airDashUsed && !this.wallDir) {
        this.airDashT = PHYS.airDashFrames; this.airDashUsed = true; this.dashMomentum = true; this.dashT = 0; sfx('dash');
      }
    }
    if (this.dashT > 0) {
      if (controlLocked || !input.down.dash || (dir && dir !== this.facing)) this.dashT = 0;
      else if (!this.onGround) { this.dashT = 0; }
      else this.dashT--;
    }
    if (this.airDashT > 0 && controlLocked) this.airDashT = 0;

    const dashing = this.dashT > 0 || this.airDashT > 0;
    if (dashing) {
      this.vx = this.facing * PHYS.dashSpeed;
      if (this.anim % 3 === 0) world.puff(this.cx - this.facing * 6, this.y + this.h - 3);
    } else {
      const speedMul = this.char.moveMultiplier(this) * m.speedMul;
      const base = this.dashMomentum && !this.onGround ? Math.max(PHYS.dashSpeed, PHYS.runSpeed * speedMul) : PHYS.runSpeed * speedMul;
      const target = dir * base;
      const accel = this.onGround ? (dir ? PHYS.groundAccel : PHYS.groundDecel) : PHYS.airAccel;
      if (this.vx < target) this.vx = Math.min(target, this.vx + accel);
      else if (this.vx > target) this.vx = Math.max(target, this.vx - accel);
      if (dir && !this.char.lockFacing(this)) this.facing = dir;
    }

    // --- pulo (com coyote time e buffer)
    this.coyote = this.onGround ? PHYS.coyoteFrames : Math.max(0, this.coyote - 1);
    if (!controlLocked && input.pressed.jump) this.jumpBuf = PHYS.bufferFrames;
    else if (this.jumpBuf > 0) this.jumpBuf--;

    // deslizar na parede: no ar, caindo, encostado e segurando na direção da parede
    this.wallDir = 0;
    if (!this.onGround && this.vy > 0 && dir !== 0 && touchingWall(this, map, dir)) {
      this.wallDir = dir;
      if (this.anim % 6 === 0) world.puff(dir > 0 ? this.x + this.w : this.x, this.y + this.h - 2);
    }

    // descer de plataforma fina: baixo + pulo
    this.dropThrough = false;
    if (this.onGround && input.down.down && this.jumpBuf > 0 && this.onOneWay(map)) {
      this.dropThrough = true; this.vy = 1; this.jumpBuf = 0; this.coyote = 0;
    }

    if (this.jumpBuf > 0) {
      if (this.coyote > 0) {
        if (this.dashT > 0) this.dashMomentum = true;     // pulo com dash = pulo longo
        this.vy = PHYS.jumpVel; this.jumpBuf = 0; this.coyote = 0; this.dashT = 0; sfx('jump');
      } else if (!this.onGround) {
        const wall = touchingWall(this, map, 1) ? 1 : touchingWall(this, map, -1) ? -1 : 0;
        if (wall) {               // chute na parede
          this.vy = PHYS.wallJumpVy;
          this.vx = -wall * PHYS.wallJumpVx;
          this.facing = -wall;
          this.wallLock = PHYS.wallJumpLock;
          this.jumpBuf = 0;
          this.airDashT = 0; sfx('jump');
          this.dashMomentum = !!input.down.dash && (m.dash || m.airDash);   // chute com dash, estilo X
          world.puff(wall > 0 ? this.x + this.w : this.x, this.y + this.h / 2);
        } else if (m.doubleJump && !this.doubleUsed) {      // pulo duplo
          this.vy = PHYS.doubleJumpVel; this.doubleUsed = true; this.jumpBuf = 0; this.airDashT = 0; sfx('jump');
          world.burst(this.cx, this.y + this.h, '#ffffff', 5);
        }
      }
    }
    if (input.released.jump && this.vy < 0) this.vy *= PHYS.jumpCut;

    // --- gravidade e colisão (o dash aéreo suspende a gravidade)
    if (this.airDashT > 0) { this.airDashT--; this.vy = 0; }
    else this.vy = Math.min(this.vy + PHYS.gravity, this.wallDir && this.vy > 0 ? PHYS.wallSlideMax : PHYS.maxFall);
    moveBody(this, map);
    if (this.onGround || this.wallDir) {
      this.airDashUsed = false; this.doubleUsed = false;
      if (this.onGround && !this.dashT) this.dashMomentum = false;
      if (this.wallDir) this.dashMomentum = false;
    }
    if (this.hitL || this.hitR) { this.airDashT = 0; if (this.onGround) this.dashT = 0; }

    // lembra o último chão seguro (os dois pés apoiados) para voltar após cair num buraco
    if (this.onGround && groundBelow(map, this.x + 1, this.y + this.h) && groundBelow(map, this.x + this.w - 1, this.y + this.h)) {
      this.safe.x = this.x; this.safe.y = this.y;
    }

    // --- ataques
    if (!controlLocked) this.char.updateAttack(this, input, world);
    else this.char.cancelAttack?.(this);

    // --- ataque carregado: segurar ataque (ou o botão CARGA) e soltar com a carga cheia
    // levar dano NÃO zera a carga (como no Mega Man)
    const holding = !!(input.down.attack || input.down.charge);
    if (holding) {
      this.charge = Math.min(this.charge + 1, this.chargeNeeded + 600);
      if (this.charge === this.chargeNeeded) sfx('chargeFull');
      if (this.charge > COMBAT.chargeShowAfter && this.anim % 4 === 0) world.sparkle?.(this.cx, this.cy, this.charged ? this.char.chargeColor : '#ffffff');
    } else if (this.wasHolding) {
      if (this.charge >= this.chargeNeeded) this.char.chargedAttack(this, world);
      this.charge = 0;
    }
    this.wasHolding = holding;

    // --- habilidade secundária
    if (this.specialCd > 0) this.specialCd--;
    if (!controlLocked && input.pressed.special && this.specialCd === 0) this.specialCd = this.char.special(this, world) || 0;

    this.pose = this.pickPose();
  }

  onOneWay(map) {
    const ty = Math.floor((this.y + this.h + 1) / TILE);
    const a = map.get(Math.floor(this.x / TILE), ty), b = map.get(Math.floor((this.x + this.w - 1) / TILE), ty);
    return (a === ONEWAY || a === EMPTY) && (b === ONEWAY || b === EMPTY) && (a === ONEWAY || b === ONEWAY);
  }

  get charged() { return this.charge >= this.chargeNeeded; }
  get dmgBonus() { return this.mods.dmgBonus; }

  pickPose() {
    if (this.dead || this.hurtT > 0) return 'hurt';
    const ap = this.char.attackPose(this);
    if (ap) return ap;
    if (this.dashT > 0 || this.airDashT > 0) return 'dash';
    if (this.wallDir) return 'wall';
    if (!this.onGround) return this.vy < 0 ? 'jump' : 'fall';
    if (Math.abs(this.vx) > 0.2) return 'walk' + ((this.anim >> 3) & 3);
    return (this.anim >> 5) & 1 ? 'idle1' : 'idle0';
  }

  draw(ctx, cam) {
    if (this.invuln > 0 && !this.dead && (this.invuln >> 2) & 1) return; // piscando
    const img = S[this.char.sprite][this.pose];
    // na parede o gatinho olha para longe dela
    const face = this.pose === 'wall' ? -this.wallDir : this.facing;
    const glow = this.charged && (this.anim >> 2) & 1;   // carga cheia: pisca
    drawSprite(ctx, img, this.x + this.w / 2 - cam.x, this.y + this.h + 1 - cam.y, face, glow, CAT_AX);
    this.char.drawAttack?.(ctx, this, cam);
  }

  get cx() { return this.x + this.w / 2; }
  get cy() { return this.y + this.h / 2; }
}

export const tileToPlayerPos = (tx, ty) => ({ x: tx * TILE + 3, y: ty * TILE - PLAYER.h });

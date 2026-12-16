// Gatinho dentro de casa: controlado pelo jogador OU com vidinha própria (IA simples).
import { FURNITURE, HOUSE_CELLS } from '../data/catalog.js';

export const CELL = 16;
export const ROOM_W = HOUSE_CELLS * CELL;
export const FLOOR_Y = 150;          // linha dos pés no chão
export const WALL_BASE = 112;        // base dos itens de parede

// altura (px acima do chão) onde o gatinho fica quando sobe no móvel
export const PERCH = { bed: 11, sofa: 9, chair: 9, catTree: 39, beanbag: 6, bananaBed: 11, bananaPuff: 6, bathtub: 6 };

const ACTIVITIES = [
  ['wander', 4], ['sleep', 2], ['sit', 2], ['play', 2], ['look', 3], ['visit', 2], ['groom', 1], ['litter', 1], ['bath', 1],
];

export class HouseCat {
  constructor(charId, x, controlled) {
    Object.assign(this, { charId, x, y: FLOOR_Y, vy: 0, facing: 1, controlled, anim: 0, pose: 'idle0', emote: null, emoteT: 0 });
    this.act = { kind: 'idle', t: 60 };   // atividade atual
    this.perch = 0;                        // altura extra (em cima do móvel)
  }
  say(emote, frames = 90) { this.emote = emote; this.emoteT = frames; }
  get busy() { return ['sleep', 'sit', 'play', 'happy', 'cook', 'bath', 'litter'].includes(this.act.kind); }

  // começa uma atividade parada (dormir, sentar...) em cima de um item opcional
  startActivity(kind, item = null, frames = 300) {
    this.act = { kind, t: frames, item };
    this.perch = item ? (PERCH[item.id] || 0) : 0;
    if (item) this.x = item.x * CELL + FURNITURE[item.id].w * CELL / 2;
    if (kind === 'sleep') this.say('zz', frames);
    if (kind === 'play') this.say('star', 80);
    if (kind === 'bath') this.say('note', frames);
    if (kind === 'litter') { this.onLitter?.(); this.say('drop', 60); }
  }
  stopActivity() { this.act = { kind: 'idle', t: 0 }; this.perch = 0; }

  physics() {
    const ground = FLOOR_Y - this.perch;
    this.vy += 0.25;
    this.y += this.vy;
    if (this.y >= ground) { this.y = ground; this.vy = 0; }
    this.x = Math.max(30, Math.min(this.maxX ?? ROOM_W - 10, this.x));
  }
  get onFloor() { return this.y >= FLOOR_Y - this.perch - 0.01; }

  updateControlled(input) {
    this.anim++;
    if (this.emoteT > 0 && --this.emoteT === 0) this.emote = null;
    const dir = (input.down.right ? 1 : 0) - (input.down.left ? 1 : 0);
    if (this.busy && (dir || input.pressed.jump)) {
      if (this.act.kind === 'cook') return;            // cozinhando não sai
      this.stopActivity(); this.emote = null;
    }
    if (this.busy) { this.act.t = Math.max(this.act.t, 2); this.pose = this.activityPose(); return; }
    if (dir) { this.x += dir * 1.3; this.facing = dir; }
    if (input.pressed.jump && this.onFloor) this.vy = -3.6;
    this.physics();
    this.pose = !this.onFloor ? (this.vy < 0 ? 'jump' : 'fall') : dir ? 'walk' + ((this.anim >> 3) & 3) : ((this.anim >> 5) & 1 ? 'idle1' : 'idle0');
  }

  // IA: escolhe coisinhas para fazer pela casa
  updateAI(items, other, rng = Math.random) {
    this.anim++;
    if (this.emoteT > 0 && --this.emoteT === 0) this.emote = null;
    const a = this.act;
    if (a.kind === 'walk') {
      const d = a.tx - this.x;
      if (Math.abs(d) < 2) {
        const th = a.then;
        if (th.kind === 'look' || th.kind === 'idle') this.act = { ...th, t: th.t ?? 120 };
        else this.startActivity(th.kind, th.item, th.t ?? 200);
      }
      else { this.facing = Math.sign(d); this.x += Math.sign(d) * 0.9; }
      this.physics();
      this.pose = 'walk' + ((this.anim >> 3) & 3);
      return;
    }
    if (--a.t > 0) { this.physics(); this.pose = this.activityPose(); if (a.kind === 'look' && a.item) this.facing = Math.sign(a.item.x * CELL + 8 - this.x) || 1; return; }
    this.perch = 0;
    this.plan(items, other, rng);
    this.physics();
  }

  plan(items, other, rng) {
    const total = ACTIVITIES.reduce((s, [, w]) => s + w, 0);
    let r = rng() * total, kind = 'wander';
    for (const [k, w] of ACTIVITIES) if ((r -= w) < 0) { kind = k; break; }
    const find = uses => {
      const list = items.filter(it => uses.includes(FURNITURE[it.id].use) && FURNITURE[it.id].layer !== 'rug');
      return list.length ? list[Math.floor(rng() * list.length)] : null;
    };
    const go = (tx, then) => { this.act = { kind: 'walk', tx: Math.max(30, Math.min(this.maxX ?? ROOM_W - 10, tx)), then }; };
    const center = it => it.x * CELL + FURNITURE[it.id].w * CELL / 2;
    const t = 180 + Math.floor(rng() * 300);
    switch (kind) {
      case 'sleep': { const bed = find(['sleep', 'sit']); go(bed ? center(bed) : this.x, { kind: 'sleep', item: bed, t: t * 2 }); break; }
      case 'sit': { const s = find(['sit']); go(s ? center(s) : this.x, { kind: 'sit', item: s, t }); break; }
      case 'play': { const p = find(['play']); go(p ? center(p) : this.x, { kind: 'play', item: p?.id === 'catTree' ? p : null, t: 150 }); break; }
      case 'look': case 'visit': {
        const it = find(kind === 'look' ? ['window', 'look', 'clock'] : ['pet', 'plant']);
        go(it ? center(it) + (rng() < 0.5 ? -14 : 14) : this.x, { kind: 'look', item: null, lookAt: it, t: 160 });
        break;
      }
      case 'groom': this.act = { kind: 'groom', t: 120 }; break;
      case 'litter': { const lb = find(['litter']); if (lb) go(center(lb), { kind: 'litter', item: null, t: 120 }); else this.act = { kind: 'idle', t: 60 }; break; }
      case 'bath': { const bt = find(['bath']); if (bt) go(center(bt), { kind: 'bath', item: bt, t: 220 }); else this.act = { kind: 'idle', t: 60 }; break; }
      default: go(40 + rng() * ((this.maxX ?? ROOM_W - 10) - 50), { kind: 'idle', t: 60 + Math.floor(rng() * 120) });
    }
    if (this.act.kind === 'walk' && this.act.then.kind === 'look') this.act.then.item = this.act.then.lookAt;
    if (other && rng() < 0.15) go(other.x + (rng() < 0.5 ? -16 : 16), { kind: 'look', item: null, t: 90 });
  }

  // reação a carinho
  cuddle() { this.stopActivity(); this.act = { kind: 'happy', t: 70 }; this.say('heart', 70); }

  activityPose() {
    switch (this.act.kind) {
      case 'sleep': return 'sleep';
      case 'sit': return 'sit';
      case 'happy': return 'happy';
      case 'groom': return (this.anim >> 4) & 1 ? 'sit' : 'happy';
      case 'cook': return 'shoot';
      case 'play': {
        if (this.onFloor && (this.anim % 40) === 0 && !this.perch) this.vy = -2.8;
        return this.onFloor ? 'happy' : 'jump';
      }
      case 'look': return 'sit';
      case 'bath': return (this.anim >> 4) & 1 ? 'happy' : 'sit';
      case 'litter': return 'sit';
      default: return (this.anim >> 5) & 1 ? 'idle1' : 'idle0';
    }
  }
}

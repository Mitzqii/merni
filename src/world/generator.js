// Geração procedural de fases por SEGMENTOS (pedaços encaixáveis), com semente.
// Cada segmento respeita os limites físicos do gatinho; depois o robô de alcance
// confirma que dá para chegar até o chefe. Fase reprovada = tenta outra variação.
//
// Para criar um segmento novo: adicione uma entrada em SEGMENTS com weight e build(b).
import { TILE } from '../config.js';
import { TileMap, SOLID, ONEWAY } from './tilemap.js';
import { makeRng } from './rng.js';
import { canReach } from './reachability.js';
import { buildTestLevel } from './testLevel.js';
import { pickBoss } from '../data/bosses.js';

export const GEN = {
  H: 14,
  MAXW: 720,
  SEGMENTS_MIN: 28,  // ~5 minutos de fase
  SEGMENTS_MAX: 36,
  MIN_GY: 7,         // linha mais alta que o chão pode ter
  MAX_GY: 12,        // linha mais baixa (o chão vai até o fundo do mapa)
  MAX_RISE: 2,       // subida máxima entre pisos (o pulo alcança ~3,2 tiles)
  MAX_GAP: 3,        // vão máximo no mesmo nível (o pulo cobre ~4 tiles)
  ARENA_W: 29,
};

const clampGy = gy => Math.max(GEN.MIN_GY, Math.min(GEN.MAX_GY, gy));

class Builder {
  constructor(rng) {
    this.rng = rng;
    this.map = new TileMap(GEN.MAXW, GEN.H);
    this.x = 0; this.gy = 12;
    this.spawns = []; this.chests = []; this.rests = []; this.log = [];
    this.progress = 0;   // 0 no começo da fase, 1 perto do chefe
  }
  ground(len, gy = this.gy) { this.map.fill(this.x, gy, this.x + len - 1, GEN.H - 1, SOLID); this.gy = gy; this.x += len; }
  solid(x0, y0, x1, y1) { this.map.fill(x0, y0, x1, y1, SOLID); }
  plat(x0, x1, row) { this.map.fill(x0, row, x1, row, ONEWAY); }
  skip(n) { this.x += n; }
  enemy(type, tx, ty) { this.spawns.push({ type, tx, ty }); }
  slime(tx, ty = this.gy) { this.enemy(this.groundType(), tx, ty); }
  // inimigo de chão sorteado: os mais chatos aparecem mais perto do fim
  groundType() {
    const p = this.progress;
    return this.rng.weighted([['slime', 3], ['hopper', 1 + p * 2], ['spiky', p * 2], ['turret', 0.6 + p]]);
  }
  // inimigo voador sorteado (fantasminha e nuvem aparecem mais na segunda metade)
  flyer(tx, ty) { this.enemy(this.rng.weighted([['flyer', 3], ['ghost', this.progress * 2], ['cloud', 0.4 + this.progress * 1.5]]), tx, Math.max(2, ty)); }
}

// ------------------------------------------------------------------
// Segmentos
// ------------------------------------------------------------------
export const SEGMENTS = {
  flat: {
    weight: 3,
    build(b) {
      const { rng } = b, x = b.x, len = rng.int(5, 10);
      b.ground(len);
      if (len >= 7 && rng.chance(0.6)) b.slime(x + len - 3);
      if (rng.chance(0.3)) b.flyer(x + (len >> 1), b.gy - 4);
    },
  },

  step: {   // sobe ou desce o terreno
    weight: 3,
    build(b) {
      const { rng } = b;
      const options = [-2, -1, 1, 2, 3].filter(d => clampGy(b.gy + d) === b.gy + d);
      const ng = b.gy + rng.pick(options);
      const x = b.x, len = rng.int(4, 7);
      b.ground(len, ng);
      if (len >= 6 && rng.chance(0.4)) b.slime(x + len - 2);
    },
  },

  gap: {    // buraco simples (às vezes com tábua no meio)
    weight: 3,
    build(b) {
      const { rng } = b;
      const wide = rng.chance(0.3);
      const w = wide ? 4 : rng.int(2, GEN.MAX_GAP);
      const x = b.x;
      if (wide) b.plat(x + 1, x + 2, b.gy);
      b.skip(w);
      const land = clampGy(b.gy + rng.pick([0, 0, 1]));
      b.ground(rng.int(4, 7), land);
      if (rng.chance(0.35)) b.flyer(x + (w >> 1), b.gy - 4);
    },
  },

  pitPlatforms: {   // abismo atravessado por plataformas flutuantes
    weight: 2,
    build(b) {
      const { rng } = b;
      const n = rng.int(2, 4);
      let row = b.gy;
      for (let i = 0; i < n; i++) {
        const nr = Math.max(3, Math.min(b.gy + 1, row + rng.int(-2, 1)));
        const gap = nr < row - 1 ? 2 : rng.int(2, GEN.MAX_GAP);   // subindo 2: vão menor
        const w = rng.int(2, 3);
        b.plat(b.x + gap, b.x + gap + w - 1, nr);
        b.skip(gap + w);
        row = nr;
      }
      const land = clampGy(row + rng.int(0, 2));
      b.skip(2);
      b.ground(rng.int(4, 6), land);
      if (rng.chance(0.5)) b.flyer(b.x - 8, row - 3);
    },
  },

  pillar: {   // coluna: escada de plataformas OU escalada pela parede
    weight: 2,
    build(b) {
      const { rng } = b;
      const gy = b.gy, x0 = b.x;
      const h = Math.min(rng.int(3, 5), gy - 2);
      b.ground(10, gy);
      b.plat(x0 + 1, x0 + 3, gy - 2);
      if (h >= 4) b.plat(x0 + 3, x0 + 4, gy - 4);
      b.solid(x0 + 6, gy - h, x0 + 7, gy - 1);
      if (rng.chance(0.4)) b.flyer(x0 + 8, gy - h - 2);
    },
  },

  altPath: {   // caminho de baixo com inimigos + caminho de cima com possível baú
    weight: 2,
    build(b) {
      const { rng } = b;
      const gy = b.gy, x = b.x, len = rng.int(14, 18);
      b.ground(len, gy);
      const r1 = gy - 3, r2 = Math.max(2, gy - 5);
      b.plat(x + 2, x + 4, r1);
      b.plat(x + 6, x + 8, r2);
      b.plat(x + 10, x + 12, r1);
      b.slime(x + 6);
      if (rng.chance(0.6)) b.slime(x + len - 3);
      if (rng.chance(0.45)) b.chests.push({ tx: x + 7, ty: r2 });
      if (rng.chance(0.4)) b.flyer(x + 10, r2 - 1);
    },
  },

  challenge: {   // pequena área de desafio: vários inimigos de uma vez
    weight: 1,
    build(b) {
      const { rng } = b;
      const gy = b.gy, x = b.x, len = rng.int(11, 14);
      b.ground(len, gy);
      b.plat(x + 4, x + 6, gy - 3);
      b.slime(x + 3); b.slime(x + len - 3);
      b.flyer(x + 5, gy - 6);
      if (rng.chance(0.5)) b.flyer(x + len - 5, gy - 5);
      if (rng.chance(0.25)) b.chests.push({ tx: x + 5, ty: gy - 3 });
    },
  },
};

// Almofadinha de descanso: trecho calmo que cura 1 coração (não é checkpoint).
function restStop(b) {
  const x = b.x;
  b.ground(7);
  b.rests.push({ tx: x + 3, ty: b.gy });
  b.log.push('rest');
}

// Pesos mudam ao longo da fase: mais desafio perto do fim, menos chão plano.
function weightFor(name, progress) {
  const w = SEGMENTS[name].weight;
  if (name === 'challenge') return w + progress * 2;
  if (name === 'flat') return Math.max(1, w - progress * 2);
  return w;
}

// ------------------------------------------------------------------
// Montagem de uma fase
// ------------------------------------------------------------------
function buildArena(b) {
  const A = b.x, H = GEN.H;
  b.solid(A, 12, A + GEN.ARENA_W - 1, H - 1);
  b.solid(A + 25, 0, A + GEN.ARENA_W - 1, 11);
  b.plat(A + 5, A + 7, 8);
  b.plat(A + 17, A + 19, 8);
  b.x = A + GEN.ARENA_W;
  return {
    arena: { gateX: A, gateTop: 0, triggerX: A + 3, left: A, right: A + 25 },
    boss: { tx: A + 15, ty: 12 },
  };
}

export function buildLevelRaw(seed, wins = 0) {
  const rng = makeRng(seed);
  const b = new Builder(rng);
  b.gy = rng.int(9, 12);
  b.ground(8);                                   // largada tranquila, sem inimigos
  const start = { tx: 3, ty: b.gy };

  const names = Object.keys(SEGMENTS);
  const count = rng.int(GEN.SEGMENTS_MIN, GEN.SEGMENTS_MAX);
  const restAt = new Set([Math.round(count / 3), Math.round(count * 2 / 3)]);
  let prev = null;
  for (let i = 0; i < count && b.x < GEN.MAXW - 80; i++) {
    if (restAt.has(i)) restStop(b);
    b.progress = i / count;
    const name = rng.weighted(names.filter(n => n !== prev).map(n => [n, weightFor(n, b.progress)]));
    SEGMENTS[name].build(b);
    b.log.push(name);
    prev = name;
  }
  // desce até a altura da arena (linha 12) em degraus
  while (b.gy < 12) b.ground(3, Math.min(12, b.gy + 3));
  b.ground(4, 12);
  const { arena, boss } = buildArena(b);

  // recorta o mapa no tamanho final
  const W = b.x;
  const map = new TileMap(W, GEN.H);
  for (let y = 0; y < GEN.H; y++) for (let x = 0; x < W; x++) map.set(x, y, b.map.get(x, y));

  return {
    map, start, arena, boss, seed,
    spawns: b.spawns.filter(s => s.tx > 10),     // nada perto da largada
    chests: b.chests,
    rests: b.rests,
    theme: rng.int(0, 2),
    segments: b.log,
    bossId: pickBoss(makeRng(seed ^ 0x5eed), wins),
  };
}

// Gera e VALIDA. Tenta variações da semente até o robô conseguir completar.
export function generateLevel(seed, { maxAttempts = 12, wins = 0 } = {}) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const lvl = buildLevelRaw((seed + attempt * 7919) >>> 0, wins);
    lvl.bossId = pickBoss(makeRng(seed ^ 0x5eed), wins);   // o chefe depende só da semente
    if (!canReach(lvl, lvl.arena.triggerX * TILE, { maxNodes: 80000 }).ok) continue;
    // só mantém baús em que o robô consegue pisar
    // (busca local: parte do chão do caminho principal logo antes do baú)
    lvl.chests = lvl.chests.filter(c => {
      const fx = Math.max(1, c.tx - 6);
      let fy = c.ty + 1;
      while (fy < GEN.H && lvl.map.get(fx, fy) !== SOLID) fy++;
      if (fy >= GEN.H) return false;
      return canReach(lvl, st => st.onGround && Math.abs(st.x + 5 - (c.tx * TILE + 8)) < 20 && Math.abs(st.y + 13 - c.ty * TILE) < 2,
        { maxNodes: 4000, from: { tx: fx, ty: fy }, target: { x: c.tx * TILE, y: c.ty * TILE - 13 } }).ok;
    });
    lvl.seed = seed; lvl.attempts = attempt + 1;
    return lvl;
  }
  return { ...buildTestLevel(), seed, attempts: maxAttempts, fallback: true };
}

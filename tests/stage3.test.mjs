// Etapa 3: geração procedural.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE } from '../src/config.js';
import { SOLID, ONEWAY, EMPTY } from '../src/world/tilemap.js';
import { generateLevel, buildLevelRaw, SEGMENTS, GEN } from '../src/world/generator.js';
import { canReach } from '../src/world/reachability.js';
import { World } from '../src/world/world.js';
import { MAGE } from '../src/entities/characters.js';
import { makeRng } from '../src/world/rng.js';

const SEEDS = Array.from({ length: 200 }, (_, i) => (i * 2654435761 + 12345) >>> 0);
const cache = new Map();
const gen = s => cache.get(s) ?? (cache.set(s, generateLevel(s)), cache.get(s));

test('RNG: mesma semente, mesma sequência', () => {
  const a = makeRng(99), b = makeRng(99);
  for (let i = 0; i < 50; i++) assert.equal(a.next(), b.next());
});

test('mesma semente gera exatamente a mesma fase', () => {
  const a = buildLevelRaw(777), b = buildLevelRaw(777);
  assert.deepEqual([...a.map.data], [...b.map.data]);
  assert.deepEqual(a.spawns, b.spawns);
  assert.deepEqual(a.chests, b.chests);
});

test('sementes diferentes geram fases variadas (tamanho, segmentos, tema)', () => {
  const lv = SEEDS.slice(0, 40).map(gen);
  const widths = new Set(lv.map(l => l.map.w));
  const themes = new Set(lv.map(l => l.theme));
  const segs = new Set(lv.flatMap(l => l.segments));
  assert.ok(widths.size >= 15, `larguras distintas: ${widths.size}`);
  assert.equal(themes.size, 3);
  assert.deepEqual([...segs].sort(), [...Object.keys(SEGMENTS), 'rest'].sort(), 'todos os tipos de segmento aparecem');
});

test('200 fases: todas completáveis até a arena (conferido de novo pelo robô)', () => {
  let retries = 0;
  for (const s of SEEDS) {
    const l = gen(s);
    assert.ok(!l.fallback, `semente ${s} caiu no plano B`);
    retries += l.attempts - 1;
    assert.ok(canReach(l, l.arena.triggerX * TILE).ok, `semente ${s} não completável`);
  }
  assert.ok(retries < SEEDS.length * 0.2, `muitas regenerações: ${retries}`);
});

test('inimigos nunca nascem dentro de paredes, e gosminhas nascem com chão embaixo', () => {
  for (const s of SEEDS) {
    const { map, spawns } = gen(s);
    for (const sp of spawns) {
      if (!['flyer', 'ghost', 'cloud'].includes(sp.type)) {
        assert.equal(map.get(sp.tx, sp.ty - 1), EMPTY, `gosma enterrada (${s})`);
        assert.ok([SOLID, ONEWAY].includes(map.get(sp.tx, sp.ty)), `gosma sem chão (${s})`);
      } else {
        assert.equal(map.get(sp.tx, sp.ty), EMPTY, `voador na parede (${s})`);
      }
    }
  }
});

test('largada segura: chão sob o gatinho e nenhum inimigo perto', () => {
  for (const s of SEEDS) {
    const l = gen(s);
    assert.equal(l.map.get(l.start.tx, l.start.ty), SOLID);
    assert.equal(l.map.get(l.start.tx, l.start.ty - 1), EMPTY);
    assert.ok(l.spawns.every(sp => sp.tx > 10));
  }
});

test('baús que sobraram estão em lugares que o robô consegue pisar', () => {
  let total = 0;
  for (const s of SEEDS.slice(0, 80)) {
    const l = gen(s);
    for (const c of l.chests) {
      total++;
      assert.ok([SOLID, ONEWAY].includes(l.map.get(c.tx, c.ty)), 'baú apoiado');
      const ok = canReach(l, st => st.onGround && Math.abs(st.x + 5 - (c.tx * TILE + 8)) < 20 && Math.abs(st.y + 13 - c.ty * TILE) < 2, { maxNodes: 80000, target: { x: c.tx * TILE, y: c.ty * TILE - 13 } }).ok;
      assert.ok(ok, `baú inalcançável (${s})`);
    }
  }
  assert.ok(total > 5, `poucos baús no total: ${total}`);
});

test('toda fase termina numa arena com portão, chefe no chão e parede no fim', () => {
  for (const s of SEEDS) {
    const { map, arena, boss } = gen(s);
    assert.equal(map.w, arena.left + GEN.ARENA_W);
    assert.equal(map.get(boss.tx, boss.ty), SOLID);
    assert.equal(map.get(arena.right, 5), SOLID);
    assert.ok(arena.triggerX > arena.gateX);
  }
});

test('fases longas (~5 min): 28+ segmentos, 2 almofadas de descanso', () => {
  for (const s of SEEDS.slice(0, 30)) {
    const l = gen(s);
    assert.ok(l.map.w >= 300, `curta demais: ${l.map.w}`);
    assert.equal(l.rests.length, 2);
    for (const r of l.rests) assert.equal(l.map.get(r.tx, r.ty), SOLID);
  }
});

test('gerar uma fase é rápido (média < 150 ms)', () => {
  const t = performance.now();
  for (let i = 0; i < 20; i++) generateLevel(900000 + i * 31);
  const avg = (performance.now() - t) / 20;
  assert.ok(avg < 150, `média ${avg.toFixed(0)} ms`);
});

test('missão roda numa fase gerada: arena fecha e chefe acorda', () => {
  const l = generateLevel(4242);
  const w = new World(l, MAGE);
  const p = w.player;
  const inp = { down: {}, pressed: {}, released: {}, held: {} };
  for (let f = 0; f < 10; f++) w.update(inp);
  assert.ok(p.onGround);
  p.x = (l.arena.triggerX + 1) * TILE; p.y = 12 * TILE - p.h;
  for (let f = 0; f < 90; f++) w.update(inp);
  assert.ok(w.bossActive && w.gateClosed);
  assert.notEqual(w.boss.state, 'sleep');
});

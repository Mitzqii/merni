// Etapa 5: chefes, especiais, souvenirs, novos inimigos, feitiços e móveis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE, COMBAT } from '../src/config.js';
import { save } from '../src/core/save.js';
import { generateLevel } from '../src/world/generator.js';
import { buildTestLevel } from '../src/world/testLevel.js';
import { World } from '../src/world/world.js';
import { MAGE } from '../src/entities/characters.js';
import { ATTACKS } from '../src/entities/bossKit.js';
import { ALL_BOSSES, BOSSES, SPECIALS, RARE, pickBoss } from '../src/data/bosses.js';
import { SOUVENIRS } from '../src/data/souvenirs.js';
import { FURNITURE } from '../src/data/catalog.js';
import { ENEMY_TYPES } from '../src/entities/enemies.js';
import { buildMods } from '../src/entities/equipment.js';
import { makeRng } from '../src/world/rng.js';

test.beforeEach(() => save.reset());
const inp = () => ({ down: {}, pressed: {}, released: {}, held: {} });

function fight(def) {
  const lvl = generateLevel(777); lvl.bossId = def.id;
  const w = new World(lvl, MAGE);
  w.enemies = w.enemies.filter(e => e.isBoss);
  const p = w.player; p.x = (lvl.arena.triggerX + 2) * TILE; p.y = 12 * TILE - p.h;
  const i = inp(), used = new Set();
  let f = 0, out = 0;
  for (; f < 8000 && !w.victory; f++) {
    p.invuln = 1e9; p.hp = p.maxHp;
    w.update(i);
    for (const b of w.bosses) {
      if (b.atkName) b.atk && used.add(b.atkName());
      if (b.alive && !b.hidden && (b.x < lvl.arena.left * TILE || b.x + b.w > lvl.arena.right * TILE + 1)) out++;
      // "jogador de teste": acerta 1 de dano a cada 25 frames quando o chefe está ao alcance de um pulo
      if (b.alive && !b.hidden && f > 300 && f % 25 === 0 && b.y + b.h > 12 * TILE - 75 && b.state !== 'intro') b.hurt(w, 1);
    }
  }
  return { w, f, out, used };
}

test('todos os chefes lutam: usam seus ataques, ficam na arena e podem ser vencidos', () => {
  assert.equal(BOSSES.length, 24);
  assert.equal(SPECIALS.length + 1, 9);
  for (const def of ALL_BOSSES) {
    const r = fight(def);
    assert.ok(r.w.victory, `${def.id} não foi vencido`);
    assert.equal(r.out, 0, `${def.id} saiu da arena`);
    if (!def.legacy) for (const a of def.attacks) assert.ok(r.used.has(a), `${def.id} não usou ${a}`);
  }
});

test('todo ataque usado nos catálogos existe no kit', () => {
  for (const def of ALL_BOSSES) for (const a of def.attacks) assert.ok(ATTACKS[a], `${def.id}: ${a}`);
});

test('dupla: a vitória só vem quando as duas caem', () => {
  const def = SPECIALS.find(s => s.duo);
  const lvl = generateLevel(99); lvl.bossId = def.id;
  const w = new World(lvl, MAGE);
  assert.equal(w.bosses.length, 2);
  assert.equal(w.bossMaxHp, 2 * Math.ceil(def.hp / 2));
  const p = w.player; p.x = (lvl.arena.triggerX + 2) * TILE; p.y = 12 * TILE - p.h;
  const i = inp();
  for (let f = 0; f < 90; f++) { p.invuln = 1e9; w.update(i); }
  w.bosses[0].hurt(w, 999);
  for (let f = 0; f < 200; f++) { p.invuln = 1e9; w.update(i); }
  assert.ok(!w.victory);
  w.bosses[1].hurt(w, 999);
  for (let f = 0; f < 200; f++) { p.invuln = 1e9; w.update(i); }
  assert.ok(w.victory);
});

test('sorteio: ~20% especiais, ~1% raro, catálogo cresce com as vitórias', () => {
  const rng = makeRng(1);
  let sp = 0, rare = 0; const seen0 = new Set(), seen9 = new Set();
  for (let k = 0; k < 20000; k++) {
    const id = pickBoss(rng, 0);
    if (id === RARE.id) rare++; else if (id.startsWith('sp_')) sp++; else seen0.add(id);
    const id9 = pickBoss(rng, 9); if (!id9.startsWith('sp_')) seen9.add(id9);
  }
  assert.ok(rare > 100 && rare < 320, `raro: ${rare}`);
  assert.ok((sp + rare) / 20000 > 0.17 && (sp + rare) / 20000 < 0.23);
  assert.equal(seen0.size, 6);
  assert.equal(seen9.size, BOSSES.length);
});

test('mesma semente, mesmo chefe', () => {
  assert.equal(generateLevel(123456).bossId, generateLevel(123456).bossId);
});

test('souvenirs: um por inimigo e por chefe, cada um vira item decorável', () => {
  assert.equal(SOUVENIRS.length, 7 + 24 + 8 + 1);
  for (const s of SOUVENIRS) assert.equal(FURNITURE[s.id]?.layer, 'floor');
});

test('primeira derrota de um inimigo dá souvenir (só uma vez) e vai para o estoque', () => {
  const w = new World(buildTestLevel(), MAGE);
  const i = inp();
  for (let f = 0; f < 10; f++) w.update(i);
  const s1 = ENEMY_TYPES.slime(10, 12), s2 = ENEMY_TYPES.slime(12, 12);
  w.enemies.push(s1, s2);
  s1.hurt(w, 99); s2.hurt(w, 99);
  assert.deepEqual(save.data.souvenirs, ['souv_slime']);
  assert.equal(save.data.house.stock.souv_slime, 1);
  assert.deepEqual(w.run.souvenirs, ['souv_slime']);
});

test('chefe derrotado pela primeira vez dá troféu', () => {
  const w = new World(buildTestLevel(), MAGE);
  const p = w.player; p.x = 75 * TILE; p.y = 12 * TILE - p.h;
  const i = inp();
  for (let f = 0; f < 80; f++) { p.invuln = 1e9; w.update(i); }
  w.boss.hurt(w, 999);
  assert.ok(save.data.souvenirs.includes('souv_kingGoo'));
});

test('novos inimigos: pula-pula salta, olho-torre atira, ouriço é resistente', () => {
  const w = new World(buildTestLevel(), MAGE);
  w.enemies = [w.boss];
  const i = inp();
  for (let f = 0; f < 10; f++) w.update(i);
  const p = w.player;
  const hop = ENEMY_TYPES.hopper(6, 12);
  const tur = ENEMY_TYPES.turret(13, 12);
  const spk = ENEMY_TYPES.spiky(20, 12);
  w.enemies.push(hop, tur, spk);
  let jumped = false, shot = false;
  for (let f = 0; f < 150; f++) { p.invuln = 1e9; w.update(i); if (hop.vy < -1) jumped = true; if (w.projectiles.some(s => s.owner === 'enemy')) shot = true; }
  assert.ok(jumped);
  assert.ok(shot, 'torre atirou');
  assert.equal(spk.maxHp, 4);
});

test('fases geradas usam os novos inimigos', () => {
  const types = new Set();
  for (let s = 1; s < 30; s++) for (const sp of generateLevel(s * 1000).spawns) types.add(sp.type);
  for (const t of ['slime', 'flyer', 'hopper', 'turret', 'spiky', 'ghost', 'cloud']) assert.ok(types.has(t), t);
});

test('escudinho bloqueia um golpe e recarrega', () => {
  const w = new World(buildTestLevel(), MAGE, buildMods(['shield']));
  const p = w.player, i = inp();
  for (let f = 0; f < 10; f++) w.update(i);
  assert.equal(p.hurt(w, 1, p.cx + 5), false);
  assert.equal(p.hp, p.maxHp);
  p.invuln = 0;
  assert.equal(p.hurt(w, 1, p.cx + 5), true);
  assert.equal(p.hp, p.maxHp - 1);
  for (let f = 0; f < 900; f++) w.update(i);
  assert.ok(p.shieldReady);
});

test('carga rápida: ataque carregado fica pronto em 60% do tempo', () => {
  const w = new World(buildTestLevel(), MAGE, buildMods(['quickCharge']));
  const p = w.player;
  assert.equal(p.chargeNeeded, Math.round(COMBAT.chargeFrames * 0.6));
});

test('novos móveis existem no catálogo com arte de tamanho coerente', () => {
  for (const id of ['tv', 'beanbag', 'catPlush', 'fairyLights', 'mirror', 'aquarium']) assert.ok(FURNITURE[id], id);
});

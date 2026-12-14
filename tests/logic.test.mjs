// Testes de lógica (sem navegador): node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE, PHYS } from '../src/config.js';
import { buildTestLevel } from '../src/world/testLevel.js';
import { World } from '../src/world/world.js';
import { MAGE, BRAWLER } from '../src/entities/characters.js';
import { canReach } from '../src/world/reachability.js';
import { Slime } from '../src/entities/enemies.js';

function makeInput() {
  const acts = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'pause', 'confirm', 'back'];
  const i = { down: {}, pressed: {}, released: {}, held: {}, _next: new Set() };
  for (const a of acts) { i.down[a] = false; i.pressed[a] = false; i.released[a] = false; }
  i.set = (held) => { for (const a of acts) { const d = held.includes(a); i.pressed[a] = d && !i.down[a]; i.released[a] = !d && i.down[a]; i.down[a] = d; } };
  return i;
}
function run(world, input, frames, held = []) { for (let f = 0; f < frames; f++) { input.set(held); world.update(input); } }
function freshWorld(char = MAGE) {
  const w = new World(buildTestLevel(), char);
  w.enemies = w.enemies.filter(e => e === w.boss);   // isola o jogador
  return w;
}

test('jogador nasce e pousa no chão', () => {
  const w = freshWorld(); const i = makeInput();
  run(w, i, 20);
  assert.ok(w.player.onGround);
  assert.equal(w.player.y + w.player.h, 12 * TILE);
});

test('corrida responsiva: acelera e freia em poucos frames', () => {
  const w = freshWorld(); const i = makeInput();
  run(w, i, 10);
  run(w, i, 5, ['right']);
  assert.equal(w.player.vx, PHYS.runSpeed);
  run(w, i, 4);
  assert.equal(w.player.vx, 0);
});

test('pulo variável: segurar pula mais alto que tocar', () => {
  const height = hold => {
    const w = freshWorld(); const i = makeInput(); run(w, i, 10);
    const y0 = w.player.y; let minY = y0;
    for (let f = 0; f < 60; f++) { i.set(f < hold ? ['jump'] : []); w.update(i); minY = Math.min(minY, w.player.y); }
    return y0 - minY;
  };
  const full = height(60), tap = height(3);
  assert.ok(full > 48 && full < 56, `pulo cheio ${full}`);
  assert.ok(tap < full * 0.6, `pulinho ${tap}`);
});

test('deslizar na parede limita a queda e o chute na parede sobe', () => {
  const w = freshWorld(); const i = makeInput();
  const p = w.player;
  // posiciona colado no lado esquerdo da coluna (x=36), no ar
  p.x = 36 * TILE - p.w - 0.1; p.y = 7 * TILE; p.vy = 3;
  run(w, i, 10, ['right']);
  assert.ok(p.wallDir === 1, 'deveria estar na parede');
  assert.ok(p.vy <= PHYS.wallSlideMax + 1e-9, `queda ${p.vy}`);
  const y0 = p.y;
  run(w, i, 1, ['right', 'jump']);
  assert.ok(p.vx < 0 && p.vy < 0, 'chute deve empurrar para longe e para cima');
  run(w, i, 14, ['right', 'jump']);
  assert.ok(p.y < y0, 'subiu');
});

test('plataforma fina: atravessa por baixo, pousa por cima, desce com baixo+pulo', () => {
  const w = freshWorld(); const i = makeInput(); const p = w.player;
  p.x = 13 * TILE; p.y = 12 * TILE - p.h; run(w, i, 5);
  run(w, i, 40, ['jump']);            // plataforma em y=9 (3 tiles acima): pulo cheio alcança
  run(w, i, 40);
  assert.ok(p.onGround && p.y + p.h === 9 * TILE, `deveria estar na plataforma, y=${p.y + p.h}`);
  run(w, i, 1, ['down', 'jump']);
  run(w, i, 40);
  assert.equal(p.y + p.h, 12 * TILE);
});

test('cair no buraco tira 1 coração e volta ao chão seguro', () => {
  const w = freshWorld(); const i = makeInput(); const p = w.player;
  run(w, i, 10);
  p.x = 25.5 * TILE; p.y = 10 * TILE;
  run(w, i, 80);
  assert.equal(p.hp, p.maxHp - 1);
  assert.ok(p.y < 12 * TILE);
});

test('tiro da maga acerta, empurra e faz a gosminha quicar', () => {
  const w = freshWorld(MAGE); const i = makeInput(); const p = w.player;
  run(w, i, 10);
  const s = new Slime(p.x + 60, 12 * TILE - 10); w.enemies.push(s);
  run(w, i, 1, ['attack']); run(w, i, 1);
  let hit = false;
  for (let f = 0; f < 40 && !hit; f++) { run(w, i, 1); hit = s.hp < 2; }
  assert.ok(hit, 'acertou');
  assert.ok(s.vx > 0 || s.x > p.x + 60, 'empurrado para frente');
});

test('máximo de 3 tiros na tela', () => {
  const w = freshWorld(MAGE); const i = makeInput(); run(w, i, 10);
  for (let k = 0; k < 6; k++) { run(w, i, 1, ['attack']); run(w, i, 9); }
  assert.ok(w.projectiles.filter(s => s.owner === 'player').length <= 3);
});

test('combo do lutador passa pelos 3 golpes e cada golpe acerta uma vez', () => {
  const w = freshWorld(BRAWLER); const i = makeInput(); const p = w.player;
  run(w, i, 10);
  const s = new Slime(p.x + p.w + 4, 12 * TILE - 10); s.hp = s.maxHp = 99; s.update = function () { this.tick(); }; w.enemies.push(s);
  const steps = new Set();
  for (let f = 0; f < 70; f++) { i.set(f % 6 === 0 ? ['attack'] : []); w.update(i); if (p.atk.step) steps.add(p.atk.step); }
  assert.deepEqual([...steps].sort(), [1, 2, 3]);
  assert.equal(99 - s.hp, 3);
});

test('arena fecha o portão, acorda o chefe e a vitória dispara ao derrotá-lo', () => {
  const w = freshWorld(); const i = makeInput(); const p = w.player;
  p.x = 75 * TILE; p.y = 12 * TILE - p.h;
  run(w, i, 2);
  assert.ok(w.bossActive && w.gateClosed);
  assert.equal(w.map.get(71, 11), 1);
  run(w, i, 80);
  assert.notEqual(w.boss.state, 'sleep');
  w.boss.hurt(w, 999);
  run(w, i, 120);
  assert.ok(w.victory);
});

test('chefe ataca: pula, solta ondas e fica tonto (janela de ataque)', () => {
  const w = freshWorld(); const i = makeInput(); const p = w.player;
  p.x = 75 * TILE; p.y = 12 * TILE - p.h; p.invuln = 1e9;
  const seen = new Set();
  for (let f = 0; f < 600; f++) { run(w, i, 1); seen.add(w.boss.state); }
  for (const s of ['intro', 'idle', 'prep', 'air', 'stun', 'spitPrep']) assert.ok(seen.has(s), `estado ${s}`);
});

test('fase de teste é completável do início até a arena', () => {
  const lvl = buildTestLevel();
  const r = canReach(lvl, lvl.arena.triggerX * TILE);
  assert.ok(r.ok, `não alcançou a arena (maxX=${r.maxX})`);
});

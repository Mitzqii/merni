// Etapa 2: habilidades, carga, feitiços, drops e save.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE, PHYS, COMBAT, PLAYER } from '../src/config.js';
import { buildTestLevel } from '../src/world/testLevel.js';
import { World } from '../src/world/world.js';
import { MAGE, BRAWLER } from '../src/entities/characters.js';
import { Slime, Flyer } from '../src/entities/enemies.js';
import { Projectile } from '../src/entities/projectile.js';
import { buildMods, SLOT_COUNT, SPELLS } from '../src/entities/equipment.js';
import { BLUE } from '../src/entities/abilities.js';
import { save } from '../src/core/save.js';

const ACTS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'dash', 'charge', 'pause', 'confirm', 'back'];
function makeInput() {
  const i = { down: {}, pressed: {}, released: {}, held: {} };
  for (const a of ACTS) { i.down[a] = i.pressed[a] = i.released[a] = false; }
  i.set = held => { for (const a of ACTS) { const d = held.includes(a); i.pressed[a] = d && !i.down[a]; i.released[a] = !d && i.down[a]; i.down[a] = d; } };
  return i;
}
const run = (w, i, n, held = []) => { for (let f = 0; f < n; f++) { i.set(held); w.update(i); } };
function world(char = MAGE, equipped = []) {
  const w = new World(buildTestLevel(), char, buildMods(equipped));
  w.enemies = w.enemies.filter(e => e === w.boss);
  w.props = [];
  const i = makeInput();
  run(w, i, 10);
  return { w, i, p: w.player };
}
const groundY = 12 * TILE;
// gosminha parada (teste determinístico)
const slimeAt = (w, x) => { const s = new Slime(x, groundY - 10); s.speed = 0; w.enemies.push(s); return s; };

test.beforeEach(() => save.reset());

// ---------- habilidades da Gota ----------
test('magia azul atordoa 2s e puxa sem colar no jogador', () => {
  const { w, i, p } = world(MAGE);
  const s = slimeAt(w, p.x + 70);
  const far = slimeAt(w, p.x + 200);
  run(w, i, 1, ['special']);
  run(w, i, 40);
  assert.ok(s.dizzy > 60, `tonto (${s.dizzy})`);
  assert.equal(far.dizzy, 0, 'fora do alcance não é afetado');
  assert.ok(Math.abs(s.cx - p.cx) < 70, 'foi puxado');
  assert.ok(Math.abs(s.cx - p.cx) >= BLUE.minDist - 2, `não colou (${Math.abs(s.cx - p.cx)})`);
  assert.ok(p.specialCd > 0, 'entrou em recarga');
});

test('inimigo tonto não causa dano por contato', () => {
  const { w, i, p } = world(MAGE);
  const s = slimeAt(w, p.x + 2);
  s.dizzy = 200;
  run(w, i, 5);
  assert.equal(p.hp, p.maxHp);
});

test('PURPLE: só sai com 3s de carga, dá 3 de dano e atravessa quem derruba', () => {
  const { w, i, p } = world(MAGE);
  p.x = 39 * TILE; run(w, i, 5);              // trecho plano e livre
  run(w, i, 30, ['attack']); run(w, i, 1);
  assert.ok(!w.projectiles.some(s => s.sprite === 'purpleShot'), 'carga curta não dispara');
  const a = slimeAt(w, p.x + 50), b = slimeAt(w, p.x + 90);
  run(w, i, COMBAT.chargeFrames, ['attack']);
  assert.ok(p.charged);
  run(w, i, 1);                        // solta
  assert.ok(w.projectiles.some(s => s.sprite === 'purpleShot'));
  run(w, i, 40);
  assert.ok(!a.alive && !b.alive, 'derrubou os dois em sequência');
});

test('botão CARGA do touch também carrega (sem disparar tiro comum)', () => {
  const { w, i, p } = world(MAGE);
  run(w, i, COMBAT.chargeFrames + 2, ['charge']);
  assert.equal(w.projectiles.length, 0);
  run(w, i, 1);
  assert.ok(w.projectiles.some(s => s.sprite === 'purpleShot'));
});

// ---------- habilidades do Queijo ----------
test('fantasminha persegue, causa 1 de dano, dura 5s e tem recarga de 10s', () => {
  const { w, i, p } = world(BRAWLER);
  const s = slimeAt(w, p.x + 60); s.hp = s.maxHp = 50;
  run(w, i, 1, ['special']);
  assert.equal(w.summons.length, 1);
  assert.equal(p.specialCd, 600);
  run(w, i, 120);
  assert.ok(s.hp < 50, 'acertou');
  assert.ok((50 - s.hp) <= 120 / 30 + 1, 'respeita o intervalo entre acertos');
  run(w, i, 200);
  assert.equal(w.summons.length, 0, 'sumiu após 5s');
  run(w, i, 1, ['special']);
  assert.equal(w.summons.length, 0, 'ainda em recarga');
});

test('fantasminha atrai e engole projéteis inimigos', () => {
  const { w, i, p } = world(BRAWLER);
  run(w, i, 1, ['special']);
  run(w, i, 20);
  const sp = w.summons[0];
  const shot = new Projectile({ owner: 'enemy', sprite: 'enemyShot', dmg: 1, steerable: true, x: sp.cx + 40, y: sp.cy, w: 6, h: 6, vx: 0, vy: 0, life: 200 });
  w.projectiles.push(shot);
  run(w, i, 60);
  assert.ok(!shot.alive);
  assert.equal(p.hp, p.maxHp);
});

test('minhoca: estocada carregada morde à frente com 3 de dano', () => {
  const { w, i, p } = world(BRAWLER);
  const s = slimeAt(w, p.x + 36); s.hp = s.maxHp = 10;
  run(w, i, COMBAT.chargeFrames, ['attack']);
  const hpBefore = s.hp;                      // o combo comum pode ter acertado no começo
  run(w, i, 1);
  assert.equal(w.effects.length, 1);
  run(w, i, 45);
  assert.equal(hpBefore - s.hp, 3);
});

// ---------- feitiços ----------
test('dash: corre mais rápido e pulo com dash vai mais longe', () => {
  const dist = (equipped, keys) => {
    const { w, i, p } = world(MAGE, equipped);
    const x0 = p.x;
    run(w, i, 1, ['right', ...keys]);
    run(w, i, 3, ['right', ...keys]);
    run(w, i, 1, ['right', 'jump', ...keys]);
    run(w, i, 60, ['right', 'jump', ...keys]);
    return p.x - x0;
  };
  const normal = dist([], []), dashed = dist(['dash'], ['dash']);
  assert.ok(dashed > normal * 1.5, `${dashed} vs ${normal}`);
});

test('dash aéreo: só para frente, uma vez por pulo, sem cair', () => {
  const { w, i, p } = world(MAGE, ['airDash']);
  run(w, i, 1, ['jump']); run(w, i, 25, ['jump']);
  const y0 = p.y, x0 = p.x;
  run(w, i, 1, ['dash']);
  assert.ok(p.airDashT > 0);
  run(w, i, 8, ['dash']);
  assert.equal(p.y, y0, 'altura travada');
  assert.ok(p.x - x0 > 20);
  run(w, i, 10); run(w, i, 1, ['dash']);
  assert.equal(p.airDashT, 0, 'não repete no mesmo pulo');
});

test('pulo duplo funciona uma vez e recarrega no chão', () => {
  const { w, i, p } = world(MAGE, ['doubleJump']);
  run(w, i, 1, ['jump']); run(w, i, 22, ['jump']); run(w, i, 2);
  run(w, i, 1, ['jump']);
  assert.ok(p.vy < 0 && p.doubleUsed);
  run(w, i, 3); run(w, i, 1, ['jump']);
  assert.ok(p.vy > PHYS.doubleJumpVel + 1, 'terceiro pulo não acontece');
  run(w, i, 90);
  assert.ok(p.onGround && !p.doubleUsed);
});

test('força soma +2 de dano; vida extra dá +2 corações; velocidade +30%', () => {
  const { w, i, p } = world(MAGE, ['power', 'vitality', 'speed']);
  assert.equal(p.maxHp, PLAYER.maxHp + 2);
  const s = slimeAt(w, p.x + 50); s.hp = s.maxHp = 10;
  run(w, i, 1, ['attack']); run(w, i, 30);
  assert.equal(10 - s.hp, 3);
  run(w, i, 20, ['right']);
  assert.ok(Math.abs(p.vx - PHYS.runSpeed * 1.3) < 1e-9);
});

test('inventário: no máximo 5 equipados e só o que foi desbloqueado', () => {
  assert.equal(save.toggleEquip('dash', SLOT_COUNT), false, 'bloqueado não equipa');
  for (const sp of SPELLS) save.unlock(sp.id);
  let ok = 0;
  for (const sp of SPELLS) if (save.toggleEquip(sp.id, SLOT_COUNT)) ok++;
  assert.equal(ok, 5);
  assert.equal(save.data.equipped.length, 5);
  assert.ok(save.toggleEquip(SPELLS[0].id, SLOT_COUNT));  // desequipar sempre pode
  assert.equal(save.data.equipped.length, 4);
});

// ---------- drops e recompensas ----------
test('moedas caem, são coletadas e vão para o save', () => {
  const { w, i, p } = world(MAGE);
  w.drop('coin', p.cx + 20, p.y, { vx: 0 });
  w.drop('coin', p.cx + 24, p.y, { vx: 0.5 });
  const c0 = save.data.coins;
  run(w, i, 60);
  assert.equal(save.data.coins - c0, 2);
  assert.equal(w.run.coins, 2);
});

test('coraçãozinho cura 1 sem passar do máximo', () => {
  const { w, i, p } = world(MAGE);
  p.hp = p.maxHp - 2;
  w.drop('heart', p.cx, p.y); run(w, i, 40);
  assert.equal(p.hp, p.maxHp - 1);
});

test('baú solta um feitiço novo que fica salvo', () => {
  const { w, i, p } = world(MAGE);
  w.openChest({ x: p.x, y: p.y - 10 });
  run(w, i, 80);
  assert.equal(save.data.spells.length, 1);
  assert.deepEqual(w.run.spells, save.data.spells);
});

test('chefe derrotado: moedas, feitiço, bônus de missão e registro do inimigo', () => {
  const { w, i, p } = world(MAGE);
  p.x = 75 * TILE; p.y = groundY - p.h; p.invuln = 1e9;
  run(w, i, 80);
  w.boss.hurt(w, 999);
  run(w, i, 110);
  assert.ok(w.victory);
  assert.equal(save.data.defeated.boss_kingGoo, 1);
  assert.ok(w.pickups.some(it => it.kind === 'spell') || save.data.spells.length === 1);
  assert.ok(save.data.coins >= 40);
});

test('save sobrevive a ida e volta (serialização)', () => {
  save.data.coins = 0; save.addCoins(7); save.unlock('speed'); save.toggleEquip('speed', 5); save.recordKill('slime');
  const json = JSON.stringify(save.data);
  save.reset();
  save.data = JSON.parse(json);
  assert.equal(save.data.coins, 7);
  assert.ok(save.isEquipped('speed'));
  assert.equal(save.data.defeated.slime, 1);
});

test('flyer também é atordoado pela magia azul', () => {
  const { w, i, p } = world(MAGE);
  const f = new Flyer(p.x + 50, p.y - 10); w.enemies.push(f);
  run(w, i, 1, ['special']); run(w, i, 40);
  assert.ok(f.dizzy > 0);
});

test('na vitória, tudo que ficou no chão voa até o gatinho (feitiço não se perde)', () => {
  const { w, i, p } = world(MAGE);
  p.x = 74.5 * TILE; p.y = groundY - p.h; p.invuln = 1e9;
  run(w, i, 80);
  w.boss.x = 92 * TILE;                       // chefe longe do jogador
  w.boss.hurt(w, 999);
  run(w, i, 260);
  assert.equal(w.pickups.length, 0);
  assert.equal(save.data.spells.length, 1);
});

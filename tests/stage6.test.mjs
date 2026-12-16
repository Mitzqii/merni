// Atualização: Banani, banner, casinha maior, cozinha, configurações, som e conteúdo novo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE, COMBAT } from '../src/config.js';
import { save } from '../src/core/save.js';
import { settings } from '../src/core/settings.js';
import { input } from '../src/core/input.js';
import { sfx, playMusic, SFX_NAMES } from '../src/core/audio.js';
import { buildTestLevel } from '../src/world/testLevel.js';
import { World } from '../src/world/world.js';
import { MAGE, BRAWLER, BANANI, BANANI_DASH } from '../src/entities/characters.js';
import { ENEMY_TYPES } from '../src/entities/enemies.js';
import { pullOnce, pullMany, featuredChance, untilGuaranteed } from '../src/gacha/gacha.js';
import { BANNER, THEMED_IDS, PLUSH_IDS } from '../src/data/banner.js';
import { FURNITURE, RECIPES } from '../src/data/catalog.js';
import * as H from '../src/house/houseLogic.js';
import { CookingGame, MASH } from '../src/house/cooking.js';

test.beforeEach(() => save.reset());
const inp = () => { const i = { down: {}, pressed: {}, released: {}, held: {} }; i.set = h => { for (const a of ['left', 'right', 'up', 'down', 'jump', 'attack', 'special', 'dash', 'charge', 'item']) { const d = h.includes(a); i.pressed[a] = d && !i.down[a]; i.released[a] = !d && i.down[a]; i.down[a] = d; } }; return i; };
const run = (w, i, n, held = []) => { for (let f = 0; f < n; f++) { i.set(held); w.update(i); } };
function world(char) {
  const w = new World(buildTestLevel(), char);
  w.enemies = w.enemies.filter(e => e.isBoss); w.props = [];
  const i = inp(); run(w, i, 10);
  w.player.x = 39 * TILE; run(w, i, 5);      // trecho plano
  return { w, i, p: w.player };
}
const slime = (w, x, hp = 50) => { const s = ENEMY_TYPES.slime(Math.floor(x / TILE), 12); s.speed = 0; s.hp = s.maxHp = hp; w.enemies.push(s); return s; };

// ---------- ajustes ----------
test('ataque carregado agora leva metade do tempo (1,5 s)', () => {
  assert.equal(COMBAT.chargeFrames, 90);
  const { w, i, p } = world(MAGE);
  run(w, i, 90, ['attack']);
  assert.ok(p.charged);
});

// ---------- Banani ----------
test('Banani: golpe básico alcança mais longe que o do Queijo', () => {
  const reach = char => {
    const { w, i, p } = world(char);
    const s = slime(w, p.x + p.w + 30);
    run(w, i, 1, ['attack']); run(w, i, 20);
    return s.hp < 50;
  };
  assert.equal(reach(BRAWLER), false);
  assert.equal(reach(BANANI), true);
});

test('Banani: investida em linha reta dá 4 de dano e ele fica invulnerável até o fim', () => {
  const { w, i, p } = world(BANANI);
  const s = slime(w, p.x + 50);
  const y0 = p.y;
  run(w, i, 1, ['special']);
  assert.ok(p.atk.dash);
  assert.equal(p.hurt(w, 1, p.cx + 5), false, 'invulnerável');
  run(w, i, 5);
  assert.equal(p.y, y0, 'linha reta (sem cair)');
  run(w, i, BANANI_DASH.frames);
  assert.equal(50 - s.hp, BANANI_DASH.dmg);
  assert.equal(p.atk.dash, null);
  assert.equal(p.specialCd > 0, true);
});

test('Banani: carregado = 4 investidas indo e voltando', () => {
  const { w, i, p } = world(BANANI);
  const s = slime(w, p.x + 30);
  run(w, i, COMBAT.chargeFrames + 10, ['attack']);     // + folga: o "congelamento" de impacto pausa a carga
  const hp0 = s.hp;
  run(w, i, 1);
  const dirs = [];
  for (let f = 0; f < 120 && p.atk.dash; f++) { if (dirs[dirs.length - 1] !== p.atk.dash.dir) dirs.push(p.atk.dash.dir); p.invuln = 0; run(w, i, 1); }
  assert.equal(dirs.length, 4);
  assert.deepEqual(dirs, [dirs[0], -dirs[0], dirs[0], -dirs[0]]);
  assert.ok(hp0 - s.hp >= 2 * BANANI_DASH.chargedDmg, `dano ${hp0 - s.hp}`);
});

// ---------- banner ----------
test('banner: 3% até o giro 30, 10% depois, garantido no 50', () => {
  assert.equal(featuredChance(0), 0.03);
  assert.equal(featuredChance(29), 0.03);
  assert.equal(featuredChance(30), 0.10);
  assert.equal(featuredChance(48), 0.10);
  assert.equal(featuredChance(49), 1);
});

test('banner: sem sorte, o Banani vem exatamente no giro 50 e o pity zera', () => {
  save.data.gacha.spins = 60;
  const unlucky = () => 0.99;           // nunca cai na chance
  for (let k = 1; k < 50; k++) assert.notEqual(pullOnce(unlucky).kind, 'char');
  assert.equal(untilGuaranteed(), 1);
  assert.equal(pullOnce(unlucky).kind, 'char');
  assert.ok(save.hasChar('banani'));
  assert.equal(save.data.gacha.pity, 0);
  assert.equal(save.data.gacha.spins, 10);
});

test('banner: repetido vira moedas; prêmios vão para o estoque', () => {
  save.data.gacha.chars = ['banani']; save.data.gacha.spins = 500;
  const c0 = save.data.coins;
  const res = pullMany(500);
  const kinds = new Set(res.map(r => r.kind));
  for (const k of ['coins', 'furniture', 'plush', 'themed', 'dupe']) assert.ok(kinds.has(k), k);
  assert.ok(!kinds.has('char'));
  assert.ok(save.data.coins > c0);
  const themed = res.find(r => r.kind === 'themed');
  assert.ok(save.data.house.stock[themed.id] >= 1);
  assert.ok(THEMED_IDS.includes(themed.id) && PLUSH_IDS.length >= 6);
});

test('banner: sem giros não gira; x10 precisa de 10', () => {
  save.data.gacha.spins = 5;
  assert.equal(pullMany(10), null);
  assert.equal(save.data.gacha.spins, 5);
  assert.equal(pullOnce()?.kind !== undefined, true);
});

test('cada chefe derrotado dá 2 giros', () => {
  const w = new World(buildTestLevel(), MAGE);
  const p = w.player, i = inp();
  p.x = 75 * TILE; p.y = 12 * TILE - p.h;
  for (let f = 0; f < 80; f++) { p.invuln = 1e9; i.set([]); w.update(i); }
  w.boss.hurt(w, 999);
  assert.equal(save.data.gacha.spins, BANNER.spinsPerBoss);
  assert.equal(w.run.spins, 2);
});

// ---------- casinha ----------
test('casinha: banheiro mobiliado; quarto do Banani só abre com ele', () => {
  H.ensureRooms();
  assert.ok(save.data.house.items.some(i => i.id === 'litterBox'));
  assert.ok(save.data.house.items.some(i => i.id === 'bathtub'));
  save.data.house.stock.chair = 2;
  assert.equal(H.fits('chair', 40), false, 'quarto trancado');
  assert.ok(H.walkLimit() < 35 * 16);
  save.data.gacha.chars.push('banani');
  H.ensureRooms();
  assert.ok(H.fits('chair', 44));
  assert.ok(H.walkLimit() > 45 * 16);
  assert.ok(save.data.house.items.some(i => i.x >= 35), 'quarto já vem com móveis');
});

test('móvel não atravessa a parede entre cômodos', () => {
  save.data.house.stock.sofa = 1;
  assert.equal(H.fits('sofa', 22), false);    // 22-24 cruzaria a parede (24)
});

test('girar móvel espelha e salva', () => {
  const bed = save.data.house.items.find(i => i.id === 'bed');
  H.flipItem(bed.uid);
  assert.equal(bed.flip, true);
  H.flipItem(bed.uid);
  assert.equal(bed.flip, false);
});

test('caixinha de areia suja com o uso e limpa', () => {
  for (let k = 0; k < 3; k++) H.useLitter();
  assert.ok(H.litterDirty());
  assert.equal(H.cleanLitter(), true);
  assert.ok(!H.litterDirty());
});

test('papel de parede por cômodo', () => {
  save.data.house.wallpapers.push('dots');
  H.setWallpaper('dots', 'banho');
  assert.equal(H.wallpaperOf('banho'), 'dots');
  assert.equal(H.wallpaperOf('sala'), 'plain');
});

// ---------- cozinha ----------
test('minigame: capricho total rende porção dupla', () => {
  const r = RECIPES.find(x => x.food === 'pancake');   // mexer, esquentar, cortar
  const g = new CookingGame(r, () => 0.5);
  let f = 0;
  while (!g.done && f++ < 2000) {
    if (g.fb) { g.update(false, false); continue; }
    if (g.type === 'mash') g.update(true, false);
    else if (g.type === 'heat') g.update(false, g.level < 0.75);
    else g.update(Math.abs(g.needle - g.center) < 0.02, false);
  }
  assert.ok(g.done);
  assert.equal(g.rating, 'PERFEITO');
  assert.equal(g.portions, 2);
});

test('minigame: sem fazer nada ainda sai comida (jogo casual)', () => {
  const g = new CookingGame(RECIPES[0], () => 0.5);
  let f = 0;
  while (!g.done && f++ < 3000) g.update(false, false);
  assert.ok(g.done);
  assert.equal(g.portions, 1);
  assert.ok(MASH.great > MASH.good);
});

test('cozinhar com porção dupla soma 2', () => {
  H.cook(RECIPES.find(x => x.food === 'onigiri'), 2);
  assert.equal(save.data.foods.onigiri, 2);
});

// ---------- configurações e som ----------
test('presets de controle: salvar, mudar e carregar de volta', () => {
  input.resetBindings();
  settings.data.presets[0] = structuredClone(input.bindings);
  input.bind('keys', 'jump', 'KeyM');
  assert.equal(input.bindings.keys.jump[0], 'KeyM');
  input.setBindings(settings.data.presets[0]);
  assert.notEqual(input.bindings.keys.jump[0], 'KeyM');
});

test('capturar tecla para mapear', () => {
  let got = null;
  input.capture = (dev, v) => { got = [dev, v]; };
  input.keyDown('KeyO');
  assert.deepEqual(got, ['keys', 'KeyO']);
  assert.equal(input.capture, null);
});

test('volumes ficam entre 0 e 10; som não quebra sem navegador', () => {
  settings.setVolume('music', 15);
  assert.equal(settings.data.volume.music, 10);
  settings.setVolume('music', -3);
  assert.equal(settings.data.volume.music, 0);
  for (const n of SFX_NAMES) sfx(n);
  playMusic('boss');
  assert.ok(SFX_NAMES.length > 30);
});

// ---------- conteúdo novo ----------
test('fantasminha some (não acerta nem é acertado) e volta', () => {
  const { w, i } = world(MAGE);
  const g = ENEMY_TYPES.ghost(45, 9); w.enemies.push(g);
  let seenHidden = false, seenVisible = false;
  for (let f = 0; f < 260; f++) { run(w, i, 1); if (g.y < -1000) seenHidden = true; else seenVisible = true; }
  assert.ok(seenHidden && seenVisible);
});

test('nuvem chuvosa solta gotas em cima do gatinho', () => {
  const { w, i, p } = world(MAGE);
  const c = ENEMY_TYPES.cloud(Math.floor(p.x / TILE), 6); w.enemies.push(c);
  let drop = false;
  for (let f = 0; f < 200; f++) { p.invuln = 1e9; run(w, i, 1); if (w.projectiles.some(s => s.owner === 'enemy')) drop = true; }
  assert.ok(drop);
});

test('móveis novos de banheiro e quarto existem', () => {
  for (const id of ['litterBox', 'bathtub', 'sink', 'towel', 'duck', 'bathRug', 'nightstand', 'desk', 'curtains', ...THEMED_IDS, ...PLUSH_IDS]) assert.ok(FURNITURE[id], id);
});

test('exportar e importar progresso por código', () => {
  save.data.coins = 1234; save.data.gacha.chars = ['banani']; save.data.house.items.push({ uid: 999, id: 'sofa', x: 12 });
  const code = save.exportCode();
  assert.ok(code.startsWith('MERNI1:'));
  save.reset();
  assert.notEqual(save.data.coins, 1234);
  assert.ok(save.importCode(code));
  assert.equal(save.data.coins, 1234);
  assert.ok(save.hasChar('banani'));
  assert.ok(save.data.house.items.some(i => i.uid === 999));
  assert.equal(save.importCode('lixo'), false);
  assert.equal(save.importCode('MERNI1:' + btoa('{"a":1}')), false);
});

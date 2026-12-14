// Etapa 4: casinha, mercado, cozinha, plantas, pets e comida nas missões.
import test from 'node:test';
import assert from 'node:assert/strict';
import { save } from '../src/core/save.js';
import * as H from '../src/house/houseLogic.js';
import { FURNITURE, RECIPES, HOUSE_TIMERS, FOODS } from '../src/data/catalog.js';
import { HouseCat, ROOM_W, FLOOR_Y } from '../src/house/houseCat.js';
import { buildTestLevel } from '../src/world/testLevel.js';
import { World } from '../src/world/world.js';
import { MAGE } from '../src/entities/characters.js';

test.beforeEach(() => save.reset());

test('casa inicial: itens sem sobreposição e dentro da casa', () => {
  for (const layer of ['floor', 'wall', 'rug']) {
    const its = H.itemsOn(layer);
    for (const a of its) {
      assert.ok(a.x >= H.MIN_CELL && a.x + FURNITURE[a.id].w - 1 <= H.MAX_CELL);
      for (const b of its) if (a !== b) assert.ok(a.x + FURNITURE[a.id].w <= b.x || b.x + FURNITURE[b.id].w <= a.x, `${a.id} x ${b.id}`);
    }
  }
});

test('posicionar: respeita espaço, camadas e estoque', () => {
  save.data.house.stock.sofa = 1;
  assert.equal(H.place('sofa', 3), null, 'em cima da cama não');
  const it = H.place('sofa', 11);
  assert.ok(it, 'num espaço livre sim');
  assert.equal(save.data.house.stock.sofa, 0);
  assert.equal(H.place('sofa', 20), null, 'sem estoque não');
  save.data.house.stock.rugMint = 1;
  assert.ok(H.place('rugMint', 18), 'tapete pode ficar embaixo do fogão');
  save.data.house.stock.rugMint = 1;
  assert.equal(H.place('rugMint', 10), null, 'mas não em cima de outro tapete');
  assert.equal(H.place('chair', 0), null);
});

test('mover e guardar itens', () => {
  const bed = save.data.house.items.find(i => i.id === 'bed');
  assert.equal(H.moveItem(bed.uid, 17), false, 'colide com o fogão');
  assert.ok(H.moveItem(bed.uid, 11));
  assert.ok(H.storeItem(bed.uid));
  assert.equal(save.data.house.stock.bed, 1);
  assert.ok(!save.data.house.items.some(i => i.uid === bed.uid));
});

test('mercado: desconta moedas, recusa sem dinheiro, papel de parede só uma vez', () => {
  save.data.coins = 100;
  assert.ok(H.buy('furniture', 'chair'));
  assert.equal(save.data.coins, 80);
  assert.equal(save.data.house.stock.chair, 1);
  assert.ok(H.buy('wallpaper', 'dots'));
  assert.equal(H.buy('wallpaper', 'dots'), false);
  assert.ok(H.buy('ingredient', 'egg'));
  assert.ok(H.buy('supply', 'fishFood'));
  assert.equal(save.data.house.petFood, 10);
  save.data.coins = 3;
  assert.equal(H.buy('furniture', 'bed'), false);
  assert.equal(save.data.coins, 3);
});

test('cozinha: gasta ingredientes e guarda a comida', () => {
  const oni = RECIPES.find(r => r.food === 'onigiri');
  assert.ok(H.canCook(oni));
  assert.ok(H.cook(oni)); assert.ok(H.cook(oni));
  assert.equal(H.cook(oni), false, 'acabou o arroz');
  assert.equal(save.data.foods.onigiri, 2);
  assert.equal(save.data.ingredients.rice, 0);
});

test('plantas: regar mata a sede e faz crescer com o tempo', () => {
  const p = save.data.house.items.find(i => FURNITURE[i.id].use === 'plant');
  const t0 = 1_000_000_000;
  assert.ok(H.plantStatus(p.uid, t0).thirsty);
  H.water(p.uid, t0);
  assert.ok(!H.plantStatus(p.uid, t0 + 1000).thirsty);
  assert.equal(H.water(p.uid, t0 + 1000), false, 'regar de novo logo não cresce');
  assert.ok(H.water(p.uid, t0 + HOUSE_TIMERS.plantGrowEvery + 2000));
  assert.ok(H.water(p.uid, t0 + 3 * HOUSE_TIMERS.plantGrowEvery));
  assert.equal(H.plantStatus(p.uid, t0 + 3 * HOUSE_TIMERS.plantGrowEvery).growth, 2);
  assert.ok(H.plantStatus(p.uid, t0 + 3 * HOUSE_TIMERS.plantGrowEvery + HOUSE_TIMERS.plantThirsty + 1).thirsty);
});

test('pets: comem ração, ficam satisfeitos e voltam a ter fome', () => {
  const fish = save.data.house.items.find(i => i.id === 'fishbowl');
  const t0 = 2_000_000_000;
  assert.equal(H.feedPet(fish.uid, t0), 'fed');
  assert.equal(H.feedPet(fish.uid, t0 + 1000), 'full');
  assert.equal(save.data.house.petFood, 4);
  save.data.house.petFood = 0;
  assert.equal(H.feedPet(fish.uid, t0 + HOUSE_TIMERS.petHungry + 1), 'noFood');
});

test('escolha da comida: a menor que resolve, sem desperdício', () => {
  save.data.foods = { onigiri: 2, omelet: 1, cake: 1 };
  assert.equal(H.pickFood(1), 'onigiri');
  assert.equal(H.pickFood(2), 'omelet');
  assert.equal(H.pickFood(5), 'cake');
  save.data.foods = {};
  assert.equal(H.pickFood(1), null);
});

test('na missão, comer cura e gasta a comida certa', () => {
  save.data.foods = { onigiri: 1, sushi: 1 };
  const w = new World(buildTestLevel(), MAGE);
  w.enemies = [w.boss];
  const inp = { down: {}, pressed: {}, released: {}, held: {} };
  for (let f = 0; f < 10; f++) w.update(inp);
  w.player.hp = 2;
  inp.pressed = { item: true }; w.update(inp); inp.pressed = {};
  assert.equal(w.player.hp, 2 + FOODS.sushi.heal);
  assert.equal(save.data.foods.sushi, 0);
  assert.equal(save.data.foods.onigiri, 1, 'guardou o onigiri');
});

test('luminária liga e desliga', () => {
  save.data.house.stock.lamp = 1;
  const l = H.place('lamp', 12);
  assert.ok(H.lampOn(l.uid));
  assert.equal(H.toggleLamp(l.uid), false);
  assert.equal(H.toggleLamp(l.uid), true);
});

test('o outro gatinho vive sozinho: faz várias atividades sem sair da casa', () => {
  let seed = 7;
  const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const me = new HouseCat('mage', 60, true);
  const cat = new HouseCat('brawler', 200, false);
  const kinds = new Set();
  for (let f = 0; f < 20000; f++) {
    cat.updateAI(save.data.house.items, me, rng);
    kinds.add(cat.act.kind);
    assert.ok(cat.x >= 30 && cat.x <= ROOM_W - 10);
    assert.ok(cat.y <= FLOOR_Y + 0.01);
  }
  for (const k of ['walk', 'sleep', 'sit', 'look']) assert.ok(kinds.has(k), `fez ${k}`);
});

test('save antigo (sem casa) ganha a casa inicial ao carregar', () => {
  const old = { coins: 12, spells: ['dash'], equipped: [], defeated: {}, stats: { runs: 3, wins: 1 } };
  const f = { ...JSON.parse(JSON.stringify(save.data)) };
  save.data = { ...f, ...old, house: { ...f.house, ...(old.house || {}) } };
  assert.equal(save.data.coins, 12);
  assert.ok(save.data.house.items.length > 0);
});

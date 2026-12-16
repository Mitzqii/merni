// Regras da casinha, do mercado e da cozinha. Sem DOM: testável no Node.
// Tudo lê e escreve em save.data.
import { save } from '../core/save.js';
import '../data/souvenirs.js';   // registra os souvenirs como itens decoráveis
import '../data/banner.js';      // registra pelúcias e coleção do Banani
import { FURNITURE, WALLPAPERS, INGREDIENTS, FOODS, RECIPES, SNACKS, SUPPLIES, HOUSE_TIMERS, HOUSE_CELLS } from '../data/catalog.js';

const H = () => save.data.house;
export const MIN_CELL = 2;                // células 0-1: porta
export const MAX_CELL = HOUSE_CELLS - 1;

// ---------------- posicionamento ----------------
export const itemDef = it => FURNITURE[it.id];
export function itemsOn(layer) { return H().items.filter(it => FURNITURE[it.id].layer === layer); }
export function itemAt(layer, cell) {
  return itemsOn(layer).find(it => cell >= it.x && cell < it.x + FURNITURE[it.id].w) || null;
}
export function fits(id, x, ignoreUid = null) {
  const d = FURNITURE[id];
  if (!d || x < MIN_CELL || x + d.w - 1 > MAX_CELL) return false;
  return !itemsOn(d.layer).some(it => it.uid !== ignoreUid && x < it.x + FURNITURE[it.id].w && it.x < x + d.w);
}
export function stockList(layer) {
  return Object.entries(H().stock).filter(([id, n]) => n > 0 && (!layer || FURNITURE[id].layer === layer)).map(([id, n]) => ({ id, n }));
}
export function place(id, x) {
  const h = H();
  if (!(h.stock[id] > 0) || !fits(id, x)) return null;
  h.stock[id]--;
  const it = { uid: h.nextUid++, id, x };
  h.items.push(it);
  save.write();
  return it;
}
export function moveItem(uid, x) {
  const it = H().items.find(i => i.uid === uid);
  if (!it || !fits(it.id, x, uid)) return false;
  it.x = x; save.write(); return true;
}
export function storeItem(uid) {
  const h = H();
  const i = h.items.findIndex(it => it.uid === uid);
  if (i < 0) return false;
  const [it] = h.items.splice(i, 1);
  h.stock[it.id] = (h.stock[it.id] || 0) + 1;
  delete h.plants[uid]; delete h.pets[uid];
  h.lampsOff = h.lampsOff.filter(u => u !== uid);
  save.write();
  return true;
}
export function setWallpaper(id) {
  if (!H().wallpapers.includes(id)) return false;
  H().wallpaper = id; save.write(); return true;
}

// ---------------- mercado ----------------
// kind: 'furniture' | 'wallpaper' | 'ingredient' | 'snack' | 'supply'
export function priceOf(kind, id) {
  return kind === 'furniture' ? FURNITURE[id].price
    : kind === 'wallpaper' ? WALLPAPERS[id].price
      : kind === 'ingredient' ? INGREDIENTS[id].price
        : kind === 'snack' ? SNACKS[id]
          : SUPPLIES[id].price;
}
export function ownedCount(kind, id) {
  const h = H();
  if (kind === 'furniture') return (h.stock[id] || 0) + h.items.filter(it => it.id === id).length;
  if (kind === 'wallpaper') return h.wallpapers.includes(id) ? 1 : 0;
  if (kind === 'ingredient') return save.data.ingredients[id] || 0;
  if (kind === 'snack') return save.data.foods[id] || 0;
  return h.petFood;
}
export function canBuy(kind, id) {
  if (kind === 'wallpaper' && H().wallpapers.includes(id)) return false;
  return save.data.coins >= priceOf(kind, id);
}
export function buy(kind, id) {
  if (!canBuy(kind, id) || !save.spend(priceOf(kind, id))) return false;
  const h = H();
  if (kind === 'furniture') h.stock[id] = (h.stock[id] || 0) + 1;
  else if (kind === 'wallpaper') h.wallpapers.push(id);
  else if (kind === 'ingredient') save.data.ingredients[id] = (save.data.ingredients[id] || 0) + 1;
  else if (kind === 'snack') save.data.foods[id] = (save.data.foods[id] || 0) + 1;
  else h.petFood += SUPPLIES[id].amount;
  save.write();
  return true;
}

// ---------------- cozinha ----------------
export function canCook(recipe) {
  return Object.entries(recipe.needs).every(([ing, n]) => (save.data.ingredients[ing] || 0) >= n);
}
export function cook(recipe) {
  if (!canCook(recipe)) return false;
  for (const [ing, n] of Object.entries(recipe.needs)) save.data.ingredients[ing] -= n;
  save.data.foods[recipe.food] = (save.data.foods[recipe.food] || 0) + 1;
  save.write();
  return true;
}
export { RECIPES };

// ---------------- plantas e pets (tempo real) ----------------
export function plantStatus(uid, now = Date.now()) {
  const st = H().plants[uid] || { watered: 0, growth: 0 };
  return { growth: st.growth, thirsty: now - st.watered > HOUSE_TIMERS.plantThirsty };
}
export function water(uid, now = Date.now()) {
  const h = H();
  const st = h.plants[uid] || (h.plants[uid] = { watered: 0, growth: 0 });
  const grew = (st.watered === 0 || now - st.watered >= HOUSE_TIMERS.plantGrowEvery) && st.growth < 2 && st.watered !== 0;
  if (grew) st.growth++;
  st.watered = now;
  save.write();
  return grew;
}
export function petStatus(uid, now = Date.now()) {
  const st = H().pets[uid] || { fed: 0 };
  return { hungry: now - st.fed > HOUSE_TIMERS.petHungry };
}
// devolve 'fed' | 'full' (já comeu) | 'noFood'
export function feedPet(uid, now = Date.now()) {
  const h = H();
  if (!petStatus(uid, now).hungry) return 'full';
  if (h.petFood <= 0) return 'noFood';
  h.petFood--;
  (h.pets[uid] || (h.pets[uid] = {})).fed = now;
  save.write();
  return 'fed';
}
export function toggleLamp(uid) {
  const h = H();
  h.lampsOff = h.lampsOff.includes(uid) ? h.lampsOff.filter(u => u !== uid) : [...h.lampsOff, uid];
  save.write();
  return !h.lampsOff.includes(uid);
}
export const lampOn = uid => !H().lampsOff.includes(uid);

// ---------------- comida nas missões ----------------
export function foodCount() { return Object.values(save.data.foods).reduce((a, b) => a + b, 0); }
// escolhe a menor comida que enche o que falta (sem desperdício); senão, a maior que tiver
export function pickFood(missing) {
  const have = Object.entries(save.data.foods).filter(([, n]) => n > 0).map(([id]) => id)
    .sort((a, b) => FOODS[a].heal - FOODS[b].heal);
  if (!have.length) return null;
  return have.find(id => FOODS[id].heal >= missing) || have[have.length - 1];
}
export function eatFood(id) {
  if (!(save.data.foods[id] > 0)) return 0;
  save.data.foods[id]--;
  save.write();
  return FOODS[id].heal;
}

// Banner (gacha) — só com giros ganhos jogando (2 por chefe derrotado). Nada de dinheiro.
import { FURNITURE } from './catalog.js';

export const BANNER = {
  id: 'banani',
  title: 'BANANI CHEGOU!',
  featured: 'banani',
  rateLow: 0.03,      // giros 1 a 30
  rateHigh: 0.10,     // giros 31 a 49
  softAt: 30,
  hardAt: 50,         // garantido
  dupeCoins: 60,      // se já tiver o Banani
  spinsPerBoss: 2,
};

// Prêmios quando não vem o personagem (pesos)
export const PRIZE_TABLE = [
  ['coins', 40],      // 10 moedas
  ['furniture', 25],  // móvel comum
  ['plush', 15],      // pelúcia
  ['spell', 10],      // feitiço (ou 30 moedas se já tiver todos)
  ['themed', 10],     // móvel temático do Banani (exclusivo do banner)
];
export const RARITY = { char: 'gold', themed: 'purple', spell: 'purple', plush: 'blue', furniture: 'blue', coins: 'blue', dupe: 'gold' };

// Pelúcias (exclusivas do banner)
const PLUSH = {
  plushFish: 'PELÚCIA DE PEIXE', plushStar: 'PELÚCIA ESTRELA', plushCloud: 'PELÚCIA NUVEM',
  plushMushroom: 'PELÚCIA COGUMELO', plushMoon: 'PELÚCIA LUA', plushStrawberry: 'PELÚCIA MORANGO',
};
for (const [id, name] of Object.entries(PLUSH)) FURNITURE[id] = { name, layer: 'floor', w: 1, price: 0, use: 'plush', cat: 'banner', desc: 'MACIA E FOFINHA.' };

// Coleção temática do Banani: coisas de quarto (exclusivas do banner)
const THEMED = {
  bananaBed: { name: 'CAMA BANANA', layer: 'floor', w: 3, use: 'sleep', desc: 'UMA BANANA PARA DORMIR.' },
  bananaRug: { name: 'TAPETE BANANA', layer: 'rug', w: 3, use: null, desc: 'AMARELINHO E MACIO.' },
  bananaLamp: { name: 'ABAJUR BANANA', layer: 'floor', w: 1, use: 'lamp', desc: 'LUZ DE CACHO.' },
  bananaWardrobe: { name: 'GUARDA-ROUPA', layer: 'floor', w: 2, use: 'wardrobe', desc: 'GRAVATAS PARA TODA OCASIÃO.' },
  bananaPoster: { name: 'PÔSTER DO BANANI', layer: 'wall', w: 1, use: 'look', desc: 'O PRÓPRIO, DE ÓCULOS.' },
  bananaPuff: { name: 'PUFF BANANA', layer: 'floor', w: 2, use: 'sit', desc: 'AFUNDA COMO BANANA MADURA.' },
  bananaDesk: { name: 'ESCRIVANINHA', layer: 'floor', w: 2, use: 'desk', desc: 'ONDE ELE FAZ RELATÓRIOS.' },
  plushBanani: { name: 'PELÚCIA BANANI', layer: 'floor', w: 1, use: 'plush', desc: 'DE GRAVATINHA E TUDO.' },
};
for (const [id, d] of Object.entries(THEMED)) FURNITURE[id] = { ...d, price: 0, cat: 'banner', themed: true };

export const PLUSH_IDS = Object.keys(PLUSH);
export const THEMED_IDS = Object.keys(THEMED);
// móveis comuns que podem sair: os mesmos do mercado
export const COMMON_IDS = () => Object.entries(FURNITURE).filter(([, d]) => ['moveis', 'decor', 'vida'].includes(d.cat)).map(([id]) => id);

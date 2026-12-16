// Arte da casinha: móveis, papéis de parede, comidas, ingredientes e balõezinhos.
import { makeSprite } from './pixel.js';
import { S, OUTLINE } from './sprites.js';
import { SOUVENIRS } from '../data/souvenirs.js';
import { BOSS_BY_ID } from '../data/bosses.js';
import { bossFrames } from './bossSprites.js';

const WOOD = '#c99c72', WOOD_D = '#a77a55', WOOD_L = '#e8c29a';

function furniture() {
  const F = {};
  F.bed = makeSprite(50, 24, a => {
    a.rect(1, 4, 6, 18, WOOD); a.rect(43, 10, 6, 12, WOOD);
    a.rect(1, 14, 48, 6, WOOD_D); a.rect(3, 20, 2, 3, WOOD_D); a.rect(45, 20, 2, 3, WOOD_D);
    a.rect(7, 10, 36, 4, '#fff6fb'); a.rect(8, 7, 10, 4, '#ffffff');
    a.rect(20, 9, 23, 6, '#ffb3c7');
    for (let x = 22; x < 42; x += 4) a.px(x, 11, '#ffffff');
  });
  F.sofa = makeSprite(50, 22, a => {
    a.rect(4, 3, 42, 8, '#b6a8ff'); a.rect(2, 10, 46, 8, '#9d8cff');
    a.rect(1, 6, 6, 12, '#8a78ee'); a.rect(43, 6, 6, 12, '#8a78ee');
    a.rect(24, 4, 1, 6, '#9d8cff'); a.rect(8, 10, 34, 1, '#c9bdff');
    a.rect(4, 18, 2, 3, WOOD_D); a.rect(44, 18, 2, 3, WOOD_D);
  });
  F.chair = makeSprite(18, 22, a => {
    a.rect(2, 2, 3, 12, WOOD); a.rect(2, 11, 14, 3, WOOD_L);
    a.rect(3, 14, 2, 7, WOOD_D); a.rect(13, 14, 2, 7, WOOD_D);
  });
  F.table = makeSprite(34, 18, a => {
    a.rect(1, 5, 32, 3, WOOD_L); a.rect(4, 8, 2, 9, WOOD_D); a.rect(28, 8, 2, 9, WOOD_D);
    a.rect(13, 1, 5, 4, '#ffffff'); a.px(18, 2, '#ffffff'); a.rect(21, 3, 3, 2, '#ffb3c7');
  });
  F.stove = makeSprite(34, 30, a => {
    a.rect(1, 6, 32, 22, '#f4eeff'); a.rect(1, 4, 32, 3, '#6b5f86');
    a.rect(5, 14, 24, 11, '#d6cdee'); a.rect(9, 17, 16, 4, '#4a3f6b');
    a.rect(4, 9, 2, 2, '#ff7a8a'); a.rect(9, 9, 2, 2, '#ff7a8a'); a.rect(14, 9, 2, 2, '#a8e6b0');
    a.rect(18, 1, 11, 3, '#4a3f6b'); a.rect(29, 2, 4, 1, '#4a3f6b');
  });
  F.shelf = makeSprite(34, 42, a => {
    a.rect(1, 1, 32, 40, WOOD); a.rect(3, 3, 28, 36, WOOD_D);
    a.rect(3, 14, 28, 2, WOOD_L); a.rect(3, 27, 28, 2, WOOD_L);
    const books = ['#ff7a8a', '#9d8cff', '#a8e6b0', '#ffe28a', '#7fb8ff'];
    books.forEach((c, i) => a.rect(5 + i * 3, 6, 2, 8, c));
    a.rect(20, 33, 6, 6, '#ffb3c7');
  });
  const lamp = on => makeSprite(18, 34, a => {
    a.rect(8, 10, 2, 21, '#6b5f86'); a.rect(4, 30, 10, 3, '#6b5f86');
    a.rect(4, 2, 10, 2, on ? '#fff3c4' : '#d6cdee'); a.rect(3, 4, 12, 6, on ? '#ffe28a' : '#b9addb');
  });
  F.lamp = [lamp(true), lamp(false)];
  F.catTree = makeSprite(34, 46, a => {
    a.rect(6, 8, 4, 35, WOOD_L); a.rect(22, 18, 4, 25, WOOD_L);
    for (let y = 10; y < 42; y += 3) { a.px(6, y, WOOD); a.px(22, y + 1 > 41 ? 41 : y + 1, WOOD); }
    a.rect(1, 5, 16, 4, '#9d8cff'); a.rect(16, 15, 17, 4, '#9d8cff'); a.rect(1, 42, 32, 3, '#8a78ee');
    a.rect(29, 19, 1, 6, '#ffffff'); a.ellipse(29.5, 26.5, 2, 2, '#ff7a9c');
  });
  F.tv = [0, 1].map(f => makeSprite(34, 30, a => {
    a.rect(5, 20, 24, 8, WOOD_D); a.rect(3, 2, 28, 18, '#4a3f6b'); a.rect(5, 4, 24, 14, f === 2 ? '#2a2140' : '#9fd0ff');
    a.rect(f ? 9 : 17, 9, 6, 3, '#ff9f5e'); a.px(f ? 15 : 16, 10, '#ff9f5e'); a.rect(5, 15, 24, 3, '#7fcf9a');
    a.rect(12, 0, 1, 2, '#6b5f86'); a.rect(21, 0, 1, 2, '#6b5f86');
  }));
  F.tvOff = makeSprite(34, 30, a => { a.rect(5, 20, 24, 8, WOOD_D); a.rect(3, 2, 28, 18, '#4a3f6b'); a.rect(5, 4, 24, 14, '#2a2140'); a.px(8, 6, '#6b5f86'); });
  F.beanbag = makeSprite(34, 16, a => { a.ellipse(17, 10, 15, 6, '#ff9fb8'); a.rect(0, 14, 34, 2, null); a.rect(8, 6, 18, 1, '#ffc2d6'); });
  F.catPlush = makeSprite(18, 18, a => {
    a.ellipse(9, 12, 6, 5, '#ffe9a8'); a.ellipse(9, 7, 5, 4.5, '#ffe9a8'); a.rect(5, 2, 2, 2, '#ffe9a8'); a.rect(11, 2, 2, 2, '#ffe9a8');
    a.px(7, 7, OUTLINE); a.px(11, 7, OUTLINE); a.px(9, 8, '#ff9fb8'); a.rect(6, 15, 6, 1, '#ff9fb8');
  });
  F.fairyLights = [0, 1].map(on => makeSprite(50, 12, a => {
    for (let x = 1; x < 49; x++) a.px(x, 2 + Math.round(Math.sin(x / 48 * Math.PI) * 3), '#6b5f86');
    const cols = ['#ff7a9c', '#ffe28a', '#a8e6b0', '#9fd0ff'];
    for (let i = 0; i < 8; i++) { const x = 3 + i * 6, y = 4 + Math.round(Math.sin(x / 48 * Math.PI) * 3); a.rect(x, y, 2, 3, on ? cols[i % 4] : '#8f84a8'); }
  }, null));
  F.mirror = makeSprite(18, 24, a => { a.ellipse(9, 12, 7, 10, '#ffd75e'); a.ellipse(9, 12, 5.5, 8.5, '#d8ecff'); a.rect(6, 6, 1, 6, '#ffffff'); a.px(7, 5, '#ffffff'); });
  F.aquarium = [0, 1].map(f => makeSprite(34, 28, a => {
    a.rect(3, 22, 28, 5, WOOD); a.rect(2, 4, 30, 18, '#c6e6ff'); a.rect(2, 4, 30, 2, '#e6f4ff'); a.rect(3, 7, 28, 14, '#9fd0ff');
    a.rect(4, 18, 26, 3, '#ffe0a8'); a.rect(7, 13, 1, 5, '#7fcf9a'); a.rect(25, 11, 1, 7, '#7fcf9a');
    a.rect(f ? 10 : 14, 10, 4, 2, '#ff9f5e'); a.rect(f ? 20 : 17, 14, 3, 2, '#ffe28a'); a.px(f ? 24 : 26, 8, '#ffffff');
  }));
  // ---- banheiro e quarto
  F.litterBox = [0, 1].map(dirty => makeSprite(34, 14, a => {
    a.rect(2, 4, 30, 9, '#9fd0ff'); a.rect(1, 3, 32, 2, '#c6e6ff'); a.rect(4, 5, 26, 3, '#f0d9a8');
    if (dirty) { a.px(10, 5, '#8a5a2a'); a.px(18, 6, '#8a5a2a'); a.px(24, 5, '#8a5a2a'); }
  }));
  F.bathtub = makeSprite(50, 26, a => {
    a.rect(2, 8, 46, 12, '#ffffff'); a.rect(1, 7, 48, 2, '#e6f4ff'); a.rect(4, 9, 42, 4, '#9fd0ff');
    for (const x of [8, 15, 22, 29, 36]) a.ellipse(x, 8, 3, 2.5, '#ffffff');
    a.rect(5, 20, 3, 4, '#ffd75e'); a.rect(42, 20, 3, 4, '#ffd75e'); a.rect(44, 1, 2, 7, '#c6cfe0'); a.rect(40, 1, 5, 2, '#c6cfe0');
  });
  F.sink = makeSprite(18, 30, a => { a.rect(3, 10, 12, 4, '#ffffff'); a.rect(7, 14, 4, 14, '#ffffff'); a.rect(8, 5, 2, 5, '#c6cfe0'); a.rect(8, 5, 4, 1, '#c6cfe0'); a.rect(4, 11, 10, 1, '#9fd0ff'); });
  F.towel = makeSprite(18, 20, a => { a.rect(2, 2, 14, 2, '#c99c72'); a.rect(4, 4, 10, 14, '#ff9fb8'); a.rect(4, 14, 10, 2, '#ffffff'); });
  F.duck = makeSprite(14, 12, a => { a.ellipse(6, 8, 5, 3, '#ffe28a'); a.ellipse(9, 4, 2.5, 2.5, '#ffe28a'); a.rect(11, 4, 2, 1, '#ff9f5e'); a.px(9, 3, OUTLINE); });
  F.bathRug = makeSprite(34, 6, a => { a.rect(1, 1, 32, 4, '#a8e6b0'); for (let x = 2; x < 33; x += 3) a.px(x, 5, '#a8e6b0'); });
  F.nightstand = makeSprite(18, 20, a => { a.rect(2, 6, 14, 12, WOOD); a.rect(4, 9, 10, 3, WOOD_L); a.px(8, 10, '#ffe28a'); a.rect(6, 2, 4, 4, '#ffffff'); });
  F.desk = makeSprite(34, 24, a => { a.rect(1, 8, 32, 3, WOOD_L); a.rect(3, 11, 2, 12, WOOD_D); a.rect(25, 11, 6, 12, WOOD); a.rect(4, 4, 7, 4, '#ffffff'); a.rect(20, 2, 2, 6, '#9d8cff'); a.rect(17, 1, 7, 2, '#9d8cff'); });
  F.curtains = makeSprite(34, 30, a => {
    a.rect(3, 3, 28, 22, '#b8d8ff'); a.rect(1, 1, 32, 2, WOOD);
    a.rect(1, 3, 8, 25, '#ff9fb8'); a.rect(25, 3, 8, 25, '#ff9fb8'); for (let y = 5; y < 27; y += 5) { a.px(4, y, '#ffffff'); a.px(28, y + 2, '#ffffff'); }
  });

  // ---- pelúcias e coleção do Banani (prêmios do banner)
  const face = (a, x, y) => { a.px(x, y, OUTLINE); a.px(x + 4, y, OUTLINE); a.px(x + 2, y + 1, '#ff9fb8'); };
  F.plushFish = makeSprite(18, 18, a => { a.ellipse(8, 11, 6, 4.5, '#9fd0ff'); a.rect(13, 8, 3, 7, '#7fb8ff'); face(a, 5, 10); });
  F.plushStar = makeSprite(18, 18, a => { a.rect(8, 3, 2, 3, '#ffe28a'); a.rect(3, 6, 12, 3, '#ffe28a'); a.rect(5, 9, 8, 3, '#ffe28a'); a.rect(4, 12, 3, 3, '#ffe28a'); a.rect(11, 12, 3, 3, '#ffe28a'); face(a, 6, 8); });
  F.plushCloud = makeSprite(20, 16, a => { a.ellipse(6, 10, 4.5, 3.5, '#ffffff'); a.ellipse(13, 10, 5, 3.8, '#ffffff'); a.ellipse(9.5, 7, 4.5, 3.8, '#ffffff'); face(a, 7, 9); });
  F.plushMushroom = makeSprite(18, 18, a => { a.ellipse(9, 7, 7, 4.5, '#ff7a8a'); a.rect(5, 10, 8, 6, '#fff6e6'); a.px(6, 5, '#ffffff'); a.px(11, 4, '#ffffff'); face(a, 7, 12); });
  F.plushMoon = makeSprite(18, 18, a => { a.ellipse(9, 9, 7, 7, '#fff6d6'); a.ellipse(12, 7, 5, 5.5, null); face(a, 4, 9); });
  F.plushStrawberry = makeSprite(18, 18, a => { a.ellipse(9, 11, 6, 5.5, '#ff7a8a'); a.rect(6, 4, 6, 2, '#7fcf9a'); a.px(6, 9, '#ffe28a'); a.px(12, 13, '#ffe28a'); face(a, 7, 10); });
  const Y = '#ffd84a', YD = '#e8b830', GR = '#3fbf6a', BR = '#8a5a2a';
  F.plushBanani = makeSprite(18, 18, a => {
    a.ellipse(9, 12, 6, 4.5, Y); a.ellipse(9, 7, 5, 4.5, Y); a.rect(5, 2, 2, 2, Y); a.rect(11, 2, 2, 2, Y);
    a.rect(5, 6, 3, 1, GR); a.rect(10, 6, 3, 1, GR); a.px(5, 7, GR); a.px(12, 7, GR); a.px(6, 7, OUTLINE); a.px(11, 7, OUTLINE); a.rect(8, 11, 2, 4, GR);
  });
  F.bananaBed = makeSprite(52, 24, a => {
    for (let x = 2; x < 50; x++) { const dy = Math.round(Math.sin((x - 2) / 47 * Math.PI) * 4); a.rect(x, 12 + dy - 4, 1, 9 - Math.abs(dy - 2), x < 5 || x > 46 ? BR : Y); }
    a.rect(6, 10, 40, 3, '#fff6fb'); a.rect(8, 7, 10, 4, GR); a.rect(22, 9, 22, 4, '#fff0a8');
    a.rect(6, 19, 3, 3, YD); a.rect(43, 19, 3, 3, YD);
  });
  F.bananaRug = makeSprite(50, 6, a => { a.rect(4, 1, 42, 4, Y); a.rect(1, 2, 3, 2, BR); a.rect(46, 2, 3, 2, BR); a.rect(8, 2, 34, 1, '#fff0a8'); });
  const bLamp = on => makeSprite(18, 34, a => {
    a.rect(8, 12, 2, 19, GR); a.rect(4, 30, 10, 3, GR);
    for (let i = 0; i < 9; i++) a.rect(3 + i, 3 + Math.round(Math.abs(i - 4) * 0.6), 1, 6, on ? Y : '#c9b070');
    a.rect(2, 4, 1, 2, BR); a.rect(12, 4, 1, 2, BR);
  });
  F.bananaLamp = [bLamp(true), bLamp(false)];
  F.bananaWardrobe = makeSprite(34, 44, a => {
    a.rect(1, 2, 32, 40, Y); a.rect(3, 4, 13, 36, YD); a.rect(18, 4, 13, 36, YD); a.rect(16, 4, 2, 36, Y);
    a.rect(13, 20, 2, 4, GR); a.rect(19, 20, 2, 4, GR);
    a.rect(7, 8, 4, 2, '#2e8a4e'); a.rect(8, 10, 2, 6, GR); a.rect(23, 8, 4, 2, '#ff7a8a'); a.rect(24, 10, 2, 6, '#ff9fb8');
    a.rect(3, 42, 3, 2, BR); a.rect(28, 42, 3, 2, BR);
  });
  F.bananaPoster = makeSprite(18, 22, a => {
    a.rect(1, 1, 16, 20, '#3fbf6a'); a.rect(3, 3, 12, 16, '#fff6d6');
    a.ellipse(9, 11, 4.5, 4, Y); a.rect(5, 5, 2, 3, Y); a.rect(11, 5, 2, 3, Y);
    a.rect(5, 10, 3, 1, GR); a.rect(10, 10, 3, 1, GR); a.px(6, 11, OUTLINE); a.px(11, 11, OUTLINE); a.rect(8, 14, 2, 3, GR);
  });
  F.bananaPuff = makeSprite(34, 16, a => { a.ellipse(17, 10, 15, 6, Y); a.rect(0, 14, 34, 2, null); a.rect(9, 6, 16, 1, '#fff0a8'); a.rect(4, 9, 2, 2, BR); a.rect(28, 10, 2, 1, BR); });
  F.bananaDesk = makeSprite(34, 26, a => {
    a.rect(1, 10, 32, 3, WOOD_L); a.rect(3, 13, 2, 12, WOOD_D); a.rect(27, 13, 4, 12, WOOD_D);
    a.rect(4, 6, 8, 4, '#ffffff'); a.rect(5, 7, 6, 1, '#d6cdee'); a.rect(22, 2, 2, 8, GR); a.rect(19, 1, 7, 3, GR);
    a.rect(14, 7, 6, 2, Y); a.px(13, 8, BR);
  });
  F.ball = makeSprite(12, 12, a => { a.ellipse(6, 6.5, 4.5, 4.5, '#ff9fb8'); a.rect(2, 6, 9, 1, '#ffe28a'); a.px(4, 4, '#ffffff'); });
  F.rugPink = makeSprite(66, 6, a => { a.rect(1, 1, 64, 4, '#ffb3c7'); for (let x = 3; x < 64; x += 6) a.rect(x, 2, 3, 1, '#ff9fb8'); });
  F.rugMint = makeSprite(50, 6, a => { a.rect(1, 1, 48, 4, '#a8e6b0'); for (let x = 3; x < 48; x += 5) a.rect(x, 2, 2, 2, '#ffffff'); });
  F.window = makeSprite(34, 28, a => {
    a.rect(1, 1, 32, 26, '#fff6fb'); a.rect(3, 3, 28, 22, '#b8d8ff');
    a.rect(7, 7, 7, 2, '#ffffff'); a.rect(6, 8, 10, 2, '#ffffff');
    a.rect(16, 3, 2, 22, '#fff6fb'); a.rect(3, 13, 28, 2, '#fff6fb');
    a.rect(0, 1, 3, 26, '#ffb3c7'); a.rect(31, 1, 3, 26, '#ffb3c7');
  });
  const frame = draw => makeSprite(18, 18, a => { a.rect(1, 1, 16, 16, WOOD); a.rect(3, 3, 12, 12, '#fff6fb'); draw(a); });
  F.frameHeart = frame(a => { a.rect(5, 6, 3, 2, '#ff7a9c'); a.rect(10, 6, 3, 2, '#ff7a9c'); a.rect(5, 8, 8, 2, '#ff7a9c'); a.rect(6, 10, 6, 1, '#ff7a9c'); a.rect(7, 11, 4, 1, '#ff7a9c'); a.rect(8, 12, 2, 1, '#ff7a9c'); });
  F.frameFish = frame(a => { a.rect(5, 8, 6, 3, '#7fb8ff'); a.rect(11, 7, 2, 5, '#7fb8ff'); a.px(6, 8, OUTLINE); });
  F.frameMoon = frame(a => { a.rect(3, 3, 12, 12, '#4a3f6b'); a.ellipse(9, 9, 3.5, 3.5, '#fff6d6'); a.ellipse(10.5, 8, 2.5, 2.5, '#4a3f6b'); a.px(5, 5, '#ffffff'); a.px(13, 12, '#ffffff'); });
  F.clock = makeSprite(18, 18, a => { a.ellipse(9, 9, 7.5, 7.5, '#ffb3c7'); a.ellipse(9, 9, 6, 6, '#ffffff'); });
  F.garland = makeSprite(50, 14, a => {
    for (let x = 1; x < 49; x++) a.px(x, 2 + Math.round(Math.sin(x / 48 * Math.PI) * 3), '#6b5f86');
    const cols = ['#ff7a9c', '#ffe28a', '#a8e6b0', '#7fb8ff', '#9d8cff'];
    for (let i = 0; i < 6; i++) { const x = 4 + i * 8, y = 4 + Math.round(Math.sin(x / 48 * Math.PI) * 3); a.rect(x, y, 5, 2, cols[i % 5]); a.rect(x + 1, y + 2, 3, 2, cols[i % 5]); a.px(x + 2, y + 4, cols[i % 5]); }
  }, null);
  F.fishbowl = [0, 1].map(f => makeSprite(18, 24, a => {
    a.rect(3, 18, 12, 5, WOOD); a.ellipse(9, 10.5, 7, 7, '#c6e6ff'); a.rect(3, 4, 12, 2, null);
    a.rect(3, 9, 13, 8, '#9fd0ff');
    a.rect(f ? 5 : 9, 12, 4, 2, '#ff9f5e'); a.px(f ? 4 : 13, 12, '#ff9f5e'); a.px(f ? 4 : 13, 13, '#ff9f5e');
    a.px(5, 6, '#ffffff');
  }));
  F.hamster = [0, 1].map(f => makeSprite(34, 22, a => {
    a.rect(1, 19, 32, 2, WOOD_D);
    for (let x = 1; x < 33; x += 4) a.rect(x, 3, 1, 16, '#d6cdee');
    a.rect(1, 2, 32, 1, '#d6cdee');
    a.ellipse(24, 12, 6, 6, '#b9addb'); a.ellipse(24, 12, 4, 4, null);
    a.ellipse(f ? 10 : 12, 15.5, 4, 3, '#f0c08a'); a.px(f ? 7 : 15, 14, OUTLINE); a.px(f ? 8 : 14, 12, '#ffb3c7');
  }, '#6b5f86'));
  const plant = (tall, growth, thirsty) => makeSprite(18, tall ? 32 : 24, a => {
    const h = tall ? 32 : 24, leaf = thirsty ? '#c9b46a' : '#7fcf9a', leafL = thirsty ? '#ddc98a' : '#a8e6b0';
    a.rect(4, h - 9, 10, 7, '#e08a6a'); a.rect(3, h - 10, 12, 2, '#f0a07e');
    const top = h - 10 - (tall ? 8 + growth * 6 : 3 + growth * 4);
    a.rect(8, top, 2, h - 10 - top, leaf);
    const droop = thirsty ? 2 : 0;
    for (let y = top + 2; y < h - 11; y += 3) { a.rect(4, y + droop, 4, 2, leafL); a.rect(10, y + 1 + droop, 4, 2, leaf); }
    if (growth >= 2 && !thirsty) { a.rect(7, top - 3, 4, 3, '#ff9fb8'); a.px(8, top - 2, '#ffe28a'); }
  });
  F.plantSmall = {}; F.plantTall = {};
  for (const g of [0, 1, 2]) for (const t of [0, 1]) { F.plantSmall[`${g}${t}`] = plant(false, g, t); F.plantTall[`${g}${t}`] = plant(true, g, t); }
  F.plantHang = {};
  for (const g of [0, 1, 2]) for (const t of [0, 1]) F.plantHang[`${g}${t}`] = makeSprite(18, 26, a => {
    const leaf = t ? '#c9b46a' : '#7fcf9a';
    a.rect(8, 1, 1, 5, '#6b5f86'); a.rect(4, 6, 10, 5, '#e08a6a');
    for (let i = 0; i < 2 + g * 2; i++) { a.rect(3 + (i % 2) * 9, 10 + i * 2 + t * 2, 2, 3, leaf); }
    if (g >= 2 && !t) a.rect(8, 11, 2, 2, '#ff9fb8');
  });
  return F;
}

function wallpapers() {
  const pat = (base, draw) => { const c = makeSprite(16, 16, a => { a.rect(0, 0, 16, 16, base); draw(a); }, null); return c; };
  return {
    plain: pat('#d8cdf2', a => { a.px(3, 3, '#e3daf7'); a.px(11, 11, '#e3daf7'); }),
    dots: pat('#ffe3ee', a => { a.rect(3, 3, 2, 2, '#ffc2d6'); a.rect(11, 11, 2, 2, '#ffc2d6'); }),
    stripes: pat('#d9f2e4', a => { a.rect(0, 0, 4, 16, '#c4e8d3'); a.rect(8, 0, 1, 16, '#ffffff'); }),
    flowers: pat('#fff1dc', a => { for (const [x, y] of [[4, 4], [12, 12]]) { a.px(x, y - 1, '#ff9fb8'); a.px(x - 1, y, '#ff9fb8'); a.px(x + 1, y, '#ff9fb8'); a.px(x, y + 1, '#ff9fb8'); a.px(x, y, '#ffe28a'); } }),
    stars: pat('#cfd9f7', a => { for (const [x, y] of [[4, 3], [12, 11]]) { a.px(x, y - 1, '#fff6d6'); a.rect(x - 1, y, 3, 1, '#fff6d6'); a.px(x, y + 1, '#fff6d6'); } }),
    checks: pat('#ffe9d6', a => { a.rect(0, 0, 8, 8, '#ffd9bd'); a.rect(8, 8, 8, 8, '#ffd9bd'); }),
    tiles: pat('#d8ecff', a => { a.rect(0, 0, 16, 1, '#b8d0ec'); a.rect(0, 0, 1, 16, '#b8d0ec'); a.rect(0, 8, 16, 1, '#b8d0ec'); a.rect(8, 0, 1, 16, '#b8d0ec'); a.px(4, 4, '#ffffff'); }),
    bananas: pat('#fff6cc', a => { for (const [x, y] of [[3, 4], [11, 12]]) { a.rect(x, y, 4, 1, '#ffd84a'); a.px(x - 1, y - 1, '#ffd84a'); a.px(x + 4, y - 1, '#8a5a2a'); } }),
  };
}

function foodIcons() {
  const ic = draw => makeSprite(12, 12, draw);
  return {
    onigiri: ic(a => { a.rect(4, 2, 4, 2, '#ffffff'); a.rect(3, 4, 6, 2, '#ffffff'); a.rect(2, 6, 8, 3, '#ffffff'); a.rect(4, 7, 4, 3, '#3a5a4a'); }),
    porridge: ic(a => { a.rect(2, 6, 8, 3, '#9fd0ff'); a.rect(3, 9, 6, 1, '#9fd0ff'); a.rect(3, 5, 6, 1, '#fff6d6'); a.px(5, 2, '#ffffff'); a.px(7, 3, '#ffffff'); }),
    cookie: ic(a => { a.ellipse(6, 6, 4, 4, '#e8c29a'); a.px(4, 5, '#8a5a1c'); a.px(7, 4, '#8a5a1c'); a.px(6, 7, '#8a5a1c'); }),
    omelet: ic(a => { a.rect(2, 5, 8, 4, '#ffe28a'); a.rect(3, 4, 6, 1, '#ffe28a'); a.rect(4, 6, 3, 1, '#ff7a8a'); }),
    grilled: ic(a => { a.rect(2, 5, 6, 3, '#f0a07e'); a.rect(8, 4, 2, 5, '#f0a07e'); a.px(3, 5, OUTLINE); a.rect(4, 6, 3, 1, '#c97a5a'); }),
    sushi: ic(a => { a.rect(2, 6, 8, 3, '#ffffff'); a.rect(2, 4, 8, 2, '#ff9f5e'); a.rect(5, 4, 1, 5, '#3a5a4a'); }),
    smoothie: ic(a => { a.rect(3, 3, 6, 8, '#ff9fb8'); a.rect(3, 3, 6, 2, '#ffffff'); a.rect(7, 0, 1, 4, '#7fcf9a'); }),
    pancake: ic(a => { a.rect(2, 7, 8, 2, '#e8c29a'); a.rect(2, 5, 8, 2, '#f0d09a'); a.rect(4, 3, 4, 2, '#ffe28a'); a.px(5, 2, '#a0602a'); }),
    split: ic(a => { a.rect(1, 7, 10, 3, '#ffd84a'); a.ellipse(4, 6, 2, 2, '#ff9fb8'); a.ellipse(8, 6, 2, 2, '#fff6fb'); a.px(6, 3, '#ff7a8a'); }),
    cake: ic(a => { a.rect(2, 5, 8, 5, '#fff6fb'); a.rect(2, 7, 8, 1, '#ffb3c7'); a.rect(5, 2, 2, 3, '#ff7a8a'); }),
  };
}
function ingredientIcons() {
  const ic = draw => makeSprite(12, 12, draw);
  return {
    rice: ic(a => { a.rect(3, 2, 6, 8, '#fff6fb'); a.rect(3, 5, 6, 2, '#ffb3c7'); }),
    seaweed: ic(a => { a.rect(2, 3, 8, 6, '#3a5a4a'); a.rect(3, 4, 6, 1, '#5b7f6c'); }),
    egg: ic(a => { a.ellipse(6, 6.5, 3.5, 4.5, '#fff6e6'); a.px(5, 4, '#ffffff'); }),
    milk: ic(a => { a.rect(3, 4, 6, 7, '#ffffff'); a.rect(4, 2, 4, 2, '#7fb8ff'); a.rect(3, 6, 6, 2, '#7fb8ff'); }),
    fish: ic(a => { a.rect(2, 5, 6, 3, '#9fd0ff'); a.rect(8, 4, 2, 5, '#9fd0ff'); a.px(3, 5, OUTLINE); }),
    strawberry: ic(a => { a.ellipse(6, 7, 3.5, 3.5, '#ff7a8a'); a.rect(4, 2, 4, 2, '#7fcf9a'); a.px(5, 7, '#ffe28a'); a.px(7, 8, '#ffe28a'); }),
    flour: ic(a => { a.rect(3, 3, 6, 8, '#f4eeff'); a.rect(4, 2, 4, 1, '#d6cdee'); a.rect(4, 6, 4, 2, '#e8c29a'); }),
    banana: ic(a => { for (let i = 0; i < 7; i++) a.rect(2 + i, 8 - Math.round(Math.sin(i / 6 * Math.PI) * 3), 1, 3, '#ffd84a'); a.px(9, 4, '#8a5a2a'); }),
    fishFood: ic(a => { a.rect(3, 2, 6, 9, '#ffe28a'); a.rect(4, 5, 4, 2, '#ff9f5e'); }),
  };
}
function emotes() {
  const bub = draw => makeSprite(14, 13, a => { a.rect(1, 1, 12, 9, '#ffffff'); a.rect(5, 10, 2, 1, '#ffffff'); a.px(5, 11, '#ffffff'); draw(a); });
  return {
    heart: bub(a => { a.rect(4, 3, 2, 1, '#ff7a9c'); a.rect(8, 3, 2, 1, '#ff7a9c'); a.rect(3, 4, 8, 2, '#ff7a9c'); a.rect(4, 6, 6, 1, '#ff7a9c'); a.rect(5, 7, 4, 1, '#ff7a9c'); a.rect(6, 8, 2, 1, '#ff7a9c'); }),
    zz: bub(a => { a.rect(3, 3, 4, 1, '#7fb8ff'); a.px(5, 4, '#7fb8ff'); a.px(4, 5, '#7fb8ff'); a.rect(3, 6, 4, 1, '#7fb8ff'); a.rect(8, 5, 3, 1, '#9fd0ff'); a.px(9, 6, '#9fd0ff'); a.rect(8, 7, 3, 1, '#9fd0ff'); }),
    note: bub(a => { a.rect(8, 2, 1, 6, '#9d8cff'); a.rect(5, 7, 4, 2, '#9d8cff'); a.rect(9, 2, 2, 1, '#9d8cff'); }),
    drop: bub(a => { a.px(7, 2, '#7fb8ff'); a.rect(6, 3, 3, 2, '#7fb8ff'); a.rect(5, 5, 5, 3, '#7fb8ff'); a.px(6, 5, '#d8ecff'); }),
    food: bub(a => { a.rect(3, 4, 6, 3, '#ff9f5e'); a.rect(9, 3, 2, 5, '#ff9f5e'); a.px(4, 4, OUTLINE); }),
    bang: bub(a => { a.rect(6, 2, 2, 5, '#ff7a8a'); a.rect(6, 8, 2, 1, '#ff7a8a'); }),
    sad: bub(a => { a.rect(4, 4, 2, 1, OUTLINE); a.rect(8, 4, 2, 1, OUTLINE); a.rect(5, 7, 4, 1, OUTLINE); a.px(4, 6, '#7fb8ff'); }),
    star: bub(a => { a.px(7, 2, '#ffd75e'); a.rect(6, 3, 3, 1, '#ffd75e'); a.rect(3, 4, 9, 2, '#ffd75e'); a.rect(5, 6, 5, 1, '#ffd75e'); a.rect(4, 7, 2, 2, '#ffd75e'); a.rect(9, 7, 2, 2, '#ffd75e'); }),
  };
}

// miniatura de souvenir: o próprio inimigo em escala pequena sobre uma base
function souvenirSprite(sv) {
  const c = document.createElement('canvas');
  c.width = 18; c.height = 24;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const base = { trophy: ['#ffd75e', '#c99a2e'], mini: [WOOD_L, WOOD_D], plush: ['#ffb3c7', '#e48aa6'], star: ['#4a3f8a', '#2c2858'] }[sv.kind];
  g.fillStyle = OUTLINE; g.fillRect(2, 17, 14, 7);
  g.fillStyle = base[0]; g.fillRect(3, 18, 12, 3);
  g.fillStyle = base[1]; g.fillRect(3, 21, 12, 2);
  if (sv.kind === 'star') { g.fillStyle = '#ffe28a'; g.fillRect(5, 19, 1, 1); g.fillRect(12, 20, 1, 1); }
  let src;
  if (sv.bossId) src = bossFrames(BOSS_BY_ID[sv.bossId]).idle;
  else src = { slime: S.slime[0], flyer: S.flyer[0], hopper: S.hopper[0], turret: S.turret[0], spiky: S.spiky[0], ghost: S.ghost[0], cloud: S.cloud[0] }[sv.type];
  const k = Math.min(16 / src.width, 16 / src.height, 1);
  const w = Math.max(1, Math.round(src.width * k)), h = Math.max(1, Math.round(src.height * k));
  g.drawImage(src, Math.round(9 - w / 2), 18 - h, w, h);
  return c;
}

export function buildHouseSprites() {
  S.furn = furniture();
  S.wall = wallpapers();
  S.food = foodIcons();
  S.ing = ingredientIcons();
  S.emote = emotes();
  S.door = makeSprite(26, 44, a => {
    a.rect(1, 1, 24, 42, WOOD_D); a.rect(3, 3, 20, 40, WOOD);
    a.rect(5, 5, 16, 14, WOOD_L); a.rect(5, 23, 16, 16, WOOD_L); a.rect(18, 22, 2, 2, '#ffe28a');
  });
  for (const sv of SOUVENIRS) S.furn[sv.id] = souvenirSprite(sv);
  S.decorCursor = makeSprite(16, 6, a => { a.rect(5, 0, 6, 1, '#ffe28a'); a.rect(6, 1, 4, 1, '#ffe28a'); a.rect(7, 2, 2, 1, '#ffe28a'); }, null);
}

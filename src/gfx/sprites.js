// Toda a arte do jogo, gerada proceduralmente uma única vez no boot.
// Para trocar a arte por spritesheets desenhadas à mão, basta substituir este módulo
// mantendo os mesmos nomes de quadros.
import { makeSprite } from './pixel.js';

export const S = {};   // sprites prontos
export const OUTLINE = '#2a2140';

// ---------------- GATINHOS ----------------
export const PALETTES = {
  mage: { base: '#f7f3ff', shade: '#d6cdee', belly: '#ffffff', pink: '#ffb3c7', accent: '#9d8cff', accent2: '#ffe28a', eye: '#3b4a9e', eyeStyle: 'round' },
  banani: { base: '#ffd84a', shade: '#e8b830', belly: '#fff0a8', pink: '#ffb3a0', accent: '#ffffff', accent2: '#2e8a4e', eye: '#3b2a1a', eyeStyle: 'round',
    // óculos verdes + gravata
    acc: (P, R, hd) => {
      const G = '#3fbf6a';
      R(9, 4 + hd, 4, 1, G); R(12, 4 + hd, 4, 1, G); P(9, 5 + hd, G); P(9, 6 + hd, G); P(15, 5 + hd, G); P(15, 6 + hd, G);
      R(9, 7 + hd, 3, 1, G); R(13, 7 + hd, 3, 1, G); P(12, 5 + hd, G);
      // lentes claras com olhinhos (para não parecer máscara)
      R(10, 5 + hd, 2, 2, '#e6fbe9'); R(13, 5 + hd, 2, 2, '#e6fbe9');
      P(11, 5 + hd, '#3b2a1a'); P(11, 6 + hd, '#3b2a1a'); P(14, 5 + hd, '#3b2a1a'); P(14, 6 + hd, '#3b2a1a');
      R(11, 10, 2, 1, '#2e8a4e'); R(11, 11, 2, 2, G); R(11, 13, 2, 1, '#2e8a4e');
    } },
  brawler: { base: '#4a4260', shade: '#332c46', belly: '#5e5578', pink: '#ff9fb8', accent: '#ff7a8a', accent2: '#ffd75e', eye: '#ffd75e', eyeStyle: 'slit' },
};

const STAND = [[6, 14, 2, 2, 's'], [12, 14, 2, 2, 's'], [4, 14, 2, 2, 'b'], [10, 14, 2, 2, 'b']];
export const POSES = {
  idle0: { head: 0, tail: 'up', legs: STAND },
  idle1: { head: 1, tail: 'up2', legs: STAND },
  walk0: { head: 0, tail: 'back', legs: STAND },
  walk1: { head: 1, tail: 'back', legs: [[6, 14, 2, 1, 's'], [11, 14, 2, 1, 's'], [3, 14, 2, 2, 'b'], [12, 14, 2, 2, 'b']] },
  walk2: { head: 0, tail: 'back', legs: STAND },
  walk3: { head: 1, tail: 'back', legs: [[3, 14, 2, 2, 's'], [13, 14, 2, 2, 's'], [6, 14, 2, 1, 'b'], [10, 14, 2, 1, 'b']] },
  jump: { head: 0, tail: 'down', legs: [[5, 13, 2, 2, 's'], [11, 13, 2, 2, 's'], [2, 12, 2, 2, 'b'], [13, 11, 2, 2, 'b']] },
  fall: { head: -1, tail: 'up2', legs: [[6, 14, 2, 2, 's'], [12, 14, 2, 2, 's'], [4, 14, 2, 3, 'b'], [10, 14, 2, 3, 'b']] },
  wall: { head: 0, tail: 'down', eyes: 'squint', legs: [[12, 13, 2, 2, 's'], [1, 11, 2, 3, 'b'], [10, 14, 2, 2, 'b']] },
  shoot: { head: 0, tail: 'up', legs: STAND, paw: true, mouth: true },
  hurt: { head: 0, tail: 'down', eyes: 'x', legs: [[6, 14, 2, 2, 's'], [12, 14, 2, 2, 's'], [4, 14, 2, 3, 'b'], [10, 14, 2, 3, 'b']] },
  kick: { head: 0, tail: 'back', legs: [[6, 14, 2, 2, 's'], [4, 14, 2, 2, 'b'], [12, 12, 5, 2, 'b']], mouth: true },
  sit: { head: 0, tail: 'down', legs: [[3, 13, 5, 3, 'b'], [12, 14, 2, 2, 's'], [10, 14, 2, 2, 'b']] },
  sleep: { head: 4, tail: 'down', eyes: 'squint', legs: [[4, 14, 8, 1, 'b']] },
  happy: { head: 0, tail: 'up2', eyes: 'squint', legs: STAND, mouth: true },
  dash: { head: 1, tail: 'back', legs: [[1, 13, 3, 1, 's'], [12, 13, 3, 1, 's'], [0, 14, 3, 1, 'b'], [13, 14, 3, 1, 'b']] },
  swing1: { head: 0, tail: 'back', legs: STAND, paw: true, staff: 1, mouth: true },
  swing2: { head: -1, tail: 'up', legs: STAND, paw: true, staff: 2, mouth: true },
  swing3: { head: 0, tail: 'back', legs: [[5, 14, 2, 2, 's'], [13, 14, 2, 2, 's'], [2, 14, 2, 2, 'b'], [11, 14, 2, 2, 'b']], paw: true, staff: 3, mouth: true },
};
const TAILS = {
  up: [[2, 9], [1, 8], [1, 7], [1, 6], [2, 5]],
  up2: [[2, 9], [1, 8], [1, 7], [0, 6], [0, 5]],
  down: [[2, 10], [1, 11], [1, 12], [0, 13]],
  back: [[2, 9], [1, 9], [0, 8], [0, 7]],
};

export const CAT_W = 26, CAT_H = 18, CAT_AX = 10; // âncora horizontal no sprite

export function catSprite(pal, pose, acc = null) { return cat(pal, pose, acc); }

function cat(pal, pose, acc = null) {
  return makeSprite(CAT_W, CAT_H, a => {
    const P = (x, y, c) => a.px(x + 1, y + 1, c);
    const R = (x, y, w, h, c) => a.rect(x + 1, y + 1, w, h, c);
    const hd = pose.head;
    for (const [x, y, w, h, c] of pose.legs) if (c === 's') R(x, y, w, h, pal.shade);
    for (const [x, y] of TAILS[pose.tail]) P(x, y, pal.base);
    R(3, 9, 10, 5, pal.base);          // corpo
    R(6, 12, 5, 1, pal.belly);
    for (const [x, y, w, h, c] of pose.legs) if (c === 'b') R(x, y, w, h, pal.base);
    // cabeça
    R(8, 2 + hd, 9, 8, pal.base);
    for (const [x, y] of [[8, 2], [16, 2], [8, 9], [16, 9]]) a.px(x + 1, y + 1 + hd, null);
    P(9, 0 + hd, pal.base); P(9, 1 + hd, pal.pink); P(10, 1 + hd, pal.base);
    P(15, 0 + hd, pal.base); P(15, 1 + hd, pal.pink); P(14, 1 + hd, pal.base);
    P(9, 7 + hd, pal.pink); P(15, 7 + hd, pal.pink);   // bochechas
    P(12, 7 + hd, pal.pink);                            // nariz
    if (pose.mouth) P(12, 8 + hd, OUTLINE);
    // olhos
    const eyes = pose.eyes || 'open';
    if (eyes === 'open') {
      for (const ex of [10, 13]) {
        R(ex, 5 + hd, 2, 2, pal.eye);
        if (pal.eyeStyle === 'round') P(ex, 5 + hd, '#ffffff');
        else { P(ex + 1, 5 + hd, OUTLINE); P(ex + 1, 6 + hd, OUTLINE); }
      }
    } else if (eyes === 'squint') {
      R(10, 6 + hd, 2, 1, OUTLINE); R(13, 6 + hd, 2, 1, OUTLINE);
    } else {
      for (const ex of [9, 13]) for (const [dx, dy] of [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]) P(ex + dx, 4 + hd + dy, OUTLINE);
    }
    // acessório no pescoço
    R(9, 9, 7, 2, pal.accent);
    P(8, 10, pal.accent); P(7, 11, pal.accent);
    P(12, 10, pal.accent2);
    if (pose.paw) R(14, 10, 3, 2, pal.base);
    const staff = '#e0b07a';
    if (pose.staff === 1) R(16, 10, 8, 1, staff);
    if (pose.staff === 2) for (let i = 0; i < 7; i++) P(16 + i, 9 - i, staff);
    if (pose.staff === 3) { R(14, 11, 10, 1, staff); R(0, 11, 2, 1, staff); }
    if (acc) acc(P, R, hd, pal);
  });
}

function buildCats() {
  for (const [id, pal] of Object.entries(PALETTES)) {
    S[id] = {};
    for (const [name, pose] of Object.entries(POSES)) S[id][name] = cat(pal, pose, pal.acc);
  }
}

// ---------------- INIMIGOS ----------------
function buildEnemies() {
  S.slime = [0, 1].map(f => makeSprite(18, 14, a => {
    const ry = f ? 4 : 5, rx = f ? 8 : 7, cy = 12 - ry;
    a.ellipse(9, cy, rx, ry, '#9ee6c6');
    a.rect(0, 12, 18, 2, null);
    for (let y = cy + 2; y < 12; y++) for (let x = 0; x < 18; x++) if (a.get(x, y)) a.px(x, y, '#7fcfac');
    a.px(5, cy - 2, '#e9fff5'); a.px(6, cy - 3, '#e9fff5');
    a.px(5, cy - ry, '#b07ad9'); a.px(13, cy - ry, '#b07ad9');
    a.ellipse(10.5, cy, 2.2, 2.2, '#ffffff');
    a.rect(11, cy - 1, 1, 2, OUTLINE);
  }));
  S.hopper = [0, 1, 2].map(f => makeSprite(18, 16, a => {
    const ry = f === 1 ? 4 : f === 2 ? 6 : 5, cy = 14 - ry - (f === 2 ? 1 : 0);
    a.rect(5, cy - ry - 3, 2, 4, '#e3a6ff'); a.rect(11, cy - ry - 3, 2, 4, '#e3a6ff');
    a.ellipse(9, cy, 6.5, ry, '#d9a8ff');
    if (f !== 2) a.rect(0, 14, 18, 2, null);
    a.px(7, cy - 1, OUTLINE); a.px(11, cy - 1, OUTLINE); a.px(9, cy + 1, '#ff7a9c');
  }));
  S.turret = [0, 1].map(f => makeSprite(18, 18, a => {
    a.rect(4, 7, 10, 10, '#a99cc9'); a.rect(3, 5, 12, 3, '#8f84a8'); a.rect(5, 15, 8, 1, '#8f84a8');
    a.ellipse(9, 10.5, 3.5, 3, f ? '#ff9fb8' : '#ffffff'); a.rect(10, 10, 1, 2, OUTLINE);
  }));
  S.ghost = [0, 1].map(f => makeSprite(18, 18, a => {
    a.ellipse(9, 8, 6, 6, '#f4eeff'); a.rect(3, 8, 13, 6, '#f4eeff');
    for (let x = 3; x < 16; x++) if ((x + f) % 3 === 0) a.px(x, 14, '#f4eeff');
    a.rect(6, 7, 2, 2, '#9d8cff'); a.rect(11, 7, 2, 2, '#9d8cff'); a.rect(8, 11, 3, 1, OUTLINE);
  }, '#6b5f86'));
  S.cloud = [0, 1].map(f => makeSprite(22, 16, a => {
    a.ellipse(7, 9, 5, 4, '#dfe6f5'); a.ellipse(14, 9, 6, 4.5, '#dfe6f5'); a.ellipse(10.5, 6, 5, 4, '#dfe6f5');
    a.px(8, 8, OUTLINE); a.px(13, 8, OUTLINE); a.rect(10, 10, 2, 1, OUTLINE);
    a.px(f ? 6 : 15, 14, '#7fb8ff');
  }));
  S.spiky = [0, 1].map(f => makeSprite(18, 14, a => {
    for (let i = 0; i < 6; i++) { const x = 3 + i * 2 + (f && i % 2 ? 1 : 0); a.rect(x, 3 + (i % 2), 1, 3, '#c99c72'); }
    a.ellipse(9, 9, 7, 4.2, '#e8c29a'); a.rect(0, 12, 18, 2, null);
    a.px(12, 9, OUTLINE); a.px(14, 10, '#ff9fb8');
  }));
  S.flyer = [0, 1].map(f => makeSprite(20, 14, a => {
    const w = '#8f78d6';
    if (f === 0) { a.rect(2, 3, 4, 2, w); a.rect(3, 5, 3, 1, w); a.rect(14, 3, 4, 2, w); a.rect(14, 5, 3, 1, w); }
    else { a.rect(2, 9, 4, 2, w); a.rect(3, 8, 3, 1, w); a.rect(14, 9, 4, 2, w); a.rect(14, 8, 3, 1, w); }
    a.ellipse(10, 7, 4.6, 4.6, '#c6a6ff');
    a.rect(9, 6, 2, 2, '#ffffff'); a.px(10, 7, OUTLINE);
    a.px(8, 11, '#ffffff'); a.px(11, 11, '#ffffff'); // presinhas
  }));
  const bossFrame = (rx, ry, eye) => makeSprite(46, 38, a => {
    const cy = 36 - ry;
    a.ellipse(23, cy, rx, ry, '#f2a6d8');
    for (let y = cy + 4; y < 37; y++) for (let x = 0; x < 46; x++) if (a.get(x, y)) a.px(x, y, '#d987c0');
    a.rect(0, 36, 46, 2, null);
    a.px(13, cy - 6, '#fff0fa'); a.px(14, cy - 7, '#fff0fa'); a.px(12, cy - 4, '#fff0fa');
    // coroa
    const top = cy - ry;
    a.rect(17, top - 3, 12, 3, '#ffd75e');
    for (const x of [17, 22, 27]) a.rect(x, top - 6, 2, 3, '#ffd75e');
    a.px(23, top - 2, '#ff7a8a');
    // olho
    if (eye === 'x') {
      for (const [dx, dy] of [[-2, -2], [-1, -1], [0, 0], [1, 1], [2, 2], [2, -2], [1, -1], [-1, 1], [-2, 2]]) a.px(24 + dx, cy - 2 + dy, OUTLINE);
    } else {
      a.ellipse(24.5, cy - 1.5, 5, 5, '#ffffff');
      a.rect(eye === 'angry' ? 25 : 24, cy - 3, 2, 3, OUTLINE);
      if (eye === 'angry') a.rect(19, cy - 8, 11, 1, OUTLINE);
    }
    // boca
    a.rect(18, cy + 5, 12, 2, OUTLINE);
    a.px(20, cy + 5, '#ffffff'); a.px(27, cy + 5, '#ffffff');
  });
  S.boss = {
    idle: bossFrame(18, 13, 'open'),
    prep: bossFrame(20, 11, 'angry'),
    air: bossFrame(15, 16, 'angry'),
    stun: bossFrame(19, 12, 'x'),
  };
}

// ---------------- EFEITOS / PROJÉTEIS / HUD ----------------
function arc(size, r0, r1, a0, a1, cOut, cIn) {
  return makeSprite(size, size, a => {
    const c = size / 2;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c;
      const d = Math.hypot(dx, dy);
      let ang = Math.atan2(dy, dx) * 180 / Math.PI;
      if (d >= r0 && d <= r1 && ang >= a0 && ang <= a1) a.px(x, y, d > r1 - 1.2 ? cOut : cIn);
    }
  }, null);
}

function buildFx() {
  S.punchFx = [0, 1].map(f => makeSprite(16, 16, a => { const r = f ? 6 : 4; for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2; a.px(Math.round(8 + Math.cos(an) * r), Math.round(8 + Math.sin(an) * r), '#ffe28a'); } a.rect(6, 6, 4, 4, '#ffffff'); }, null));
  S.redShot = makeSprite(8, 8, a => { a.ellipse(4, 4, 3, 3, '#ff6680'); a.rect(3, 3, 2, 2, '#ffd0d8'); }, '#8a2040');
  S.enemyShot = makeSprite(8, 8, a => { a.ellipse(4, 4, 3, 3, '#b07ad9'); a.px(3, 3, '#f0d8ff'); }, OUTLINE);
  S.wave = makeSprite(10, 10, a => { a.ellipse(5, 9, 4, 7, '#b07ad9'); a.ellipse(5, 9, 2, 4, '#f0d8ff'); a.rect(0, 9, 10, 1, null); }, OUTLINE);
  S.slash = [
    arc(44, 13, 19, -70, 70, '#ffd1dc', '#ffffff'),
    arc(44, 13, 19, -170, -20, '#ffd1dc', '#ffffff'),
    arc(44, 15, 21, -180, 180, '#ffd1dc', '#ffffff'),
  ];
  const heart = (fill, hi) => makeSprite(9, 8, a => {
    a.rect(2, 1, 2, 1, fill); a.rect(6, 1, 2, 1, fill);
    a.rect(1, 2, 7, 2, fill); a.rect(2, 4, 5, 1, fill); a.rect(3, 5, 3, 1, fill); a.px(4, 6, fill);
    if (hi) a.px(2, 2, hi);
  }, OUTLINE);
  S.heart = heart('#ff7a9c', '#ffd0dc');
  S.heartEmpty = heart('#6b5f86', null);
}

// ---------------- ETAPA 2: magias, invocações, coleta, ícones ----------------
function buildStage2() {
  S.blueOrb = [0, 1].map(f => makeSprite(12, 12, a => {
    a.ellipse(6, 6, 4.2, 4.2, '#7fb8ff'); a.ellipse(6, 6, 2.4, 2.4, '#d8ecff');
    a.px(f ? 9 : 2, f ? 2 : 9, '#d8ecff');
  }, '#2d4a8a'));
  S.purpleShot = [0, 1].map(f => makeSprite(20, 20, a => {
    a.ellipse(10, 10, 7.5, 7.5, '#b07ad9'); a.ellipse(10, 10, 5, 5, '#d9a8ff'); a.ellipse(10, 10, 2.5, 2.5, '#ffffff');
    for (const [x, y] of f ? [[3, 4], [16, 15], [15, 3]] : [[4, 16], [16, 5], [2, 9]]) a.px(x, y, '#ffb3c7');
  }, '#4a2266'));
  // fantasminha invocado
  S.spirit = [0, 1].map(f => makeSprite(16, 16, a => {
    a.ellipse(8, 7, 5.5, 5.5, '#f4eeff');
    a.rect(3, 7, 11, 5, '#f4eeff');
    for (let x = 3; x < 14; x++) if ((x + f) % 3 === 0) a.px(x, 12, '#f4eeff');
    a.rect(6, 6, 1, 2, OUTLINE); a.rect(10, 6, 1, 2, OUTLINE);
    a.px(5, 9, '#ffb3c7'); a.px(11, 9, '#ffb3c7');
    a.rect(7, 1, 3, 2, '#ff7a9c'); a.px(6, 1, '#ff7a9c'); a.px(10, 1, '#ff7a9c');   // lacinho
  }, '#6b5f86'));
  // minhoca amaldiçoada (cabeça boca aberta/fechada + segmento)
  const head = open => makeSprite(22, 18, a => {
    a.ellipse(11, 10, 9, 7.5, '#fdf8ff');
    a.px(6, 5, '#ffffff'); a.px(7, 4, '#ffffff');
    a.rect(6, 8, 2, 2, OUTLINE); a.rect(14, 8, 2, 2, OUTLINE);
    if (open) { a.rect(6, 12, 10, 4, '#c2477a'); for (const x of [6, 9, 12, 15]) a.px(x, 12, '#ffffff'); }
    else a.rect(7, 13, 8, 1, OUTLINE);
    a.px(5, 11, '#ffb3c7'); a.px(16, 11, '#ffb3c7');
  });
  S.wormHead = [head(false), head(true)];
  S.wormSeg = makeSprite(18, 10, a => { a.ellipse(9, 5, 7.5, 3.8, '#eae2f5'); a.rect(4, 4, 10, 1, '#d6cdee'); });
  // coleta
  S.coin = [0, 1, 2, 1].map(f => makeSprite(10, 10, a => {
    const rx = [3.6, 2.4, 1.2][f];
    a.ellipse(5, 5, rx, 3.6, '#ffd75e');
    if (f < 2) a.rect(5, 3, 1, 4, '#f0a93a');
    if (f === 0) a.px(3, 3, '#fff3c4');
  }, '#8a5a1c'));
  S.heartSmall = makeSprite(9, 8, a => {
    a.rect(2, 1, 2, 1, '#ff7a9c'); a.rect(6, 1, 2, 1, '#ff7a9c');
    a.rect(1, 2, 7, 2, '#ff7a9c'); a.rect(2, 4, 5, 1, '#ff7a9c'); a.rect(3, 5, 3, 1, '#ff7a9c'); a.px(4, 6, '#ff7a9c');
    a.px(2, 2, '#ffd0dc');
  });
  S.spellOrb = [0, 1].map(f => makeSprite(14, 14, a => {
    a.ellipse(7, 7, 5, 5, f ? '#ffe28a' : '#ffd75e'); a.ellipse(7, 7, 3, 3, '#fff6d6');
    a.px(7, 1, '#ffffff'); a.px(7, 12, '#ffffff'); a.px(1, 7, '#ffffff'); a.px(12, 7, '#ffffff');
  }, '#8a5a1c'));
  const chest = open => makeSprite(18, 15, a => {
    a.rect(2, 6, 14, 7, '#c99c72'); a.rect(2, 9, 14, 1, '#a77a55');
    if (open) { a.rect(2, 2, 14, 3, '#e8c29a'); a.rect(4, 6, 10, 2, '#4a3f6b'); }
    else { a.rect(2, 3, 14, 4, '#e8c29a'); a.rect(8, 7, 2, 3, '#ffd75e'); }
    a.rect(2, 12, 14, 1, '#a77a55');
  });
  S.chest = [chest(false), chest(true)];
  const cushion = used => makeSprite(20, 11, a => {
    a.ellipse(10, 6, 8, 3.6, used ? '#d6a8c0' : '#ffb3c7');
    a.rect(4, 5, 12, 1, used ? '#c493ad' : '#ff9fb8');
    if (!used) { a.px(9, 2, '#ff7a9c'); a.px(11, 2, '#ff7a9c'); a.px(10, 3, '#ff7a9c'); }
  });
  S.cushion = [cushion(false), cushion(true)];

  // ícones 10x10 dos feitiços e habilidades
  const icon = draw => makeSprite(12, 12, draw);
  S.icons = {
    dash: icon(a => { a.rect(5, 4, 5, 4, '#7fb8ff'); a.rect(2, 5, 2, 1, '#d8ecff'); a.rect(1, 7, 3, 1, '#d8ecff'); a.px(10, 5, '#7fb8ff'); a.px(10, 6, '#7fb8ff'); }),
    airDash: icon(a => { a.rect(5, 3, 5, 4, '#9d8cff'); a.rect(2, 4, 2, 1, '#e3c7ff'); a.rect(1, 6, 3, 1, '#e3c7ff'); a.rect(3, 9, 7, 1, '#a8e6b0'); }),
    doubleJump: icon(a => { for (const y of [2, 6]) { a.rect(5, y, 2, 1, '#a8e6b0'); a.rect(4, y + 1, 4, 1, '#a8e6b0'); a.rect(3, y + 2, 6, 1, '#a8e6b0'); } }),
    power: icon(a => { a.rect(5, 1, 2, 3, '#ff7a8a'); a.rect(3, 4, 6, 2, '#ff7a8a'); a.rect(4, 6, 4, 4, '#ff7a8a'); a.px(5, 7, '#ffd0dc'); }),
    speed: icon(a => { a.rect(6, 1, 2, 4, '#ffd75e'); a.rect(4, 5, 4, 1, '#ffd75e'); a.rect(4, 6, 2, 4, '#ffd75e'); a.px(8, 4, '#ffd75e'); }),
    vitality: icon(a => { a.rect(2, 2, 3, 2, '#ff7a9c'); a.rect(7, 2, 3, 2, '#ff7a9c'); a.rect(1, 4, 10, 2, '#ff7a9c'); a.rect(2, 6, 8, 1, '#ff7a9c'); a.rect(3, 7, 6, 1, '#ff7a9c'); a.rect(4, 8, 4, 1, '#ff7a9c'); a.rect(5, 2, 2, 5, '#ffffff'); a.rect(3, 4, 6, 1, '#ffffff'); }),
    magnet: icon(a => { a.rect(2, 2, 3, 7, '#ff7a8a'); a.rect(7, 2, 3, 7, '#ff7a8a'); a.rect(2, 7, 8, 3, '#ff7a8a'); a.rect(2, 2, 3, 2, '#ffffff'); a.rect(7, 2, 3, 2, '#ffffff'); a.rect(5, 2, 2, 5, null); }),
    shield: icon(a => { a.rect(2, 2, 8, 5, '#9fd0ff'); a.rect(3, 7, 6, 2, '#9fd0ff'); a.rect(4, 9, 4, 1, '#9fd0ff'); a.rect(5, 3, 2, 5, '#ffffff'); }),
    quickCharge: icon(a => { a.ellipse(6, 6, 4, 4, '#d9a8ff'); a.rect(6, 3, 1, 4, '#ffffff'); a.rect(6, 6, 3, 1, '#ffffff'); }),
    bananaDash: icon(a => { a.rect(3, 3, 6, 6, '#ffd84a'); a.rect(1, 4, 2, 1, '#fff0a8'); a.rect(0, 6, 3, 1, '#fff0a8'); a.rect(9, 5, 2, 2, '#3fbf6a'); }),
    blue: icon(a => { a.ellipse(6, 6, 4, 4, '#7fb8ff'); a.ellipse(6, 6, 2, 2, '#d8ecff'); }),
    spirit: icon(a => { a.ellipse(6, 5, 4, 4, '#f4eeff'); a.rect(2, 5, 9, 4, '#f4eeff'); a.px(4, 5, OUTLINE); a.px(7, 5, OUTLINE); }),
    locked: icon(a => { a.rect(3, 5, 6, 5, '#8f84a8'); a.rect(4, 2, 1, 3, '#8f84a8'); a.rect(7, 2, 1, 3, '#8f84a8'); a.rect(5, 1, 2, 1, '#8f84a8'); a.px(6, 7, OUTLINE); }),
  };
}

export function buildSprites() {
  buildCats();
  buildEnemies();
  buildFx();
  buildStage2();
}

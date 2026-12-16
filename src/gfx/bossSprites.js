// Desenho procedural dos chefes (a partir de "look") e dos gatinhos especiais (cat + acessório).
// Tudo é gerado uma vez e guardado em cache.
import { makeSprite } from './pixel.js';
import { catSprite, POSES, OUTLINE } from './sprites.js';

const cache = new Map();

function shade(hex, k = 0.82) {
  const n = parseInt(hex.slice(1), 16);
  const c = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k)));
  return `#${((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1)}`;
}

// ---------------- chefes-monstrinho ----------------
function monster(L, mode) {
  const rx0 = L.rx, ry0 = L.ry;
  const rx = mode === 'prep' ? rx0 + 2 : mode === 'air' ? rx0 - 3 : rx0;
  const ry = mode === 'prep' ? ry0 - 2 : mode === 'air' ? ry0 + 3 : ry0;
  const W = rx0 * 2 + 22, H = ry0 * 2 + 26;
  const cx = W / 2, cy = H - 3 - ry;
  const col = L.color, dark = shade(L.color), acc = L.accent;
  return makeSprite(W, H, a => {
    // extras atrás do corpo
    if (L.extra === 'wings') {
      const up = mode === 'air' ? -3 : 0;
      for (let i = 0; i < 7; i++) { a.rect(Math.round(cx - rx - 8 + i), Math.round(cy - 6 + up + i / 2), 1, 7 - i, shade(col, 0.7)); a.rect(Math.round(cx + rx + 7 - i), Math.round(cy - 6 + up + i / 2), 1, 7 - i, shade(col, 0.7)); }
    }
    if (L.extra === 'legs') { a.rect(Math.round(cx - rx - 2), H - 6, 6, 3, dark); a.rect(Math.round(cx + rx - 4), H - 6, 6, 3, dark); }
    if (L.extra === 'claws') { for (const d of [-1, 1]) { const x = Math.round(cx + d * (rx + 3)); a.ellipse(x, cy - 2, 4, 3.5, acc); a.rect(x - 1, cy - 5, 2, 2, null); } }
    if (L.extra === 'puffs') for (let i = -2; i <= 2; i++) a.ellipse(cx + i * rx * 0.45, cy - ry * 0.6, rx * 0.35, ry * 0.5, col);
    // corpo
    if (L.shape === 'heart') {
      a.ellipse(cx - rx * 0.45, cy - ry * 0.3, rx * 0.6, ry * 0.6, col);
      a.ellipse(cx + rx * 0.45, cy - ry * 0.3, rx * 0.6, ry * 0.6, col);
      for (let y = 0; y < ry * 1.1; y++) a.rect(Math.round(cx - rx + y * rx / (ry * 1.1)), Math.round(cy - ry * 0.2 + y), Math.max(1, Math.round(2 * rx - 2 * y * rx / (ry * 1.1))), 1, col);
    } else a.ellipse(cx, cy, rx, ry, col);
    if (L.shape === 'blob' || L.shape === 'wide') a.rect(0, H - 3, W, 3, null);
    for (let y = Math.round(cy + ry * 0.35); y < H; y++) for (let x = 0; x < W; x++) if (a.get(x, y) === col) a.px(x, y, dark);
    a.px(Math.round(cx - rx * 0.55), Math.round(cy - ry * 0.55), '#ffffff'); a.px(Math.round(cx - rx * 0.55) + 1, Math.round(cy - ry * 0.65), '#ffffff');
    const top = Math.round(cy - ry);
    // topo
    switch (L.top) {
      case 'crown': a.rect(cx - 6, top - 3, 12, 3, '#ffd75e'); for (const x of [cx - 6, cx - 1, cx + 4]) a.rect(x, top - 6, 2, 3, '#ffd75e'); a.px(cx, top - 2, '#ff7a8a'); break;
      case 'horns': for (const d of [-1, 1]) for (let i = 0; i < 5; i++) a.rect(Math.round(cx + d * (5 + i * 0.6)), top - i, 2, 1, acc); break;
      case 'ears': for (const d of [-1, 1]) { const x = Math.round(cx + d * rx * 0.55); a.rect(x - 2, top - 2, 4, 3, col); a.rect(x - 1, top - 4, 2, 2, col); a.px(x, top - 1, '#ffb3c7'); } break;
      case 'antenna': for (const d of [-1, 1]) { const x = Math.round(cx + d * 5); a.rect(x, top - 6, 1, 6, shade(col, 0.6)); a.rect(x - 1, top - 8, 3, 2, acc); } break;
      case 'leaf': a.rect(cx - 1, top - 4, 2, 4, '#7fcf9a'); a.rect(cx + 1, top - 5, 4, 2, '#a8e6b0'); break;
      case 'cap': a.ellipse(cx, top + 3, rx + 5, 7, acc); a.rect(0, top + 4, W, 6, null); a.ellipse(cx, cy, rx, ry, col); a.ellipse(cx, top + 2, rx + 5, 6, acc);
        for (const [dx, dy] of [[-6, 0], [3, -2], [8, 1]]) a.rect(cx + dx, top + dy, 2, 2, '#ffffff'); break;
      case 'flame': a.ellipse(cx, top - 3, 3, 4, '#ff9f5e'); a.ellipse(cx, top - 2, 1.5, 2.5, '#ffe28a'); break;
      case 'hat': a.rect(cx - rx - 2, top + 1, rx * 2 + 4, 2, '#e8c29a'); a.rect(cx - 6, top - 5, 12, 6, '#c99c72'); a.rect(cx - 6, top - 1, 12, 1, '#ff7a8a'); break;
      case 'bow': a.rect(cx + 2, top - 2, 3, 3, acc); a.rect(cx + 7, top - 2, 3, 3, acc); a.px(cx + 6, top - 1, acc); break;
      case 'bell': for (const d of [-1, 1]) a.ellipse(cx + d * 8, top - 1, 3.5, 3, '#ffd75e'); break;
      case 'cherry': a.rect(cx, top - 7, 1, 4, '#7fcf9a'); a.ellipse(cx, top - 2, 3, 3, '#ff4a6a'); a.px(cx - 1, top - 3, '#ffffff'); break;
      case 'toast': for (const d of [-6, 2]) { a.rect(cx + d, top - 7, 6, 8, acc); a.rect(cx + d + 1, top - 6, 4, 6, '#f0c890'); } break;
      case 'moon': a.ellipse(cx, top - 4, 4, 4, '#fff6d6'); a.ellipse(cx + 2, top - 5, 3, 3, null); break;
    }
    if (L.extra === 'spikes') for (let i = -2; i <= 2; i++) { const x = Math.round(cx + i * rx * 0.35); a.rect(x, top - 2, 2, 2, acc); a.px(x, top - 3, acc); }
    if (L.extra === 'tentacles') for (let i = -2; i <= 2; i++) { const x = Math.round(cx + i * rx * 0.35); for (let j = 0; j < 5; j++) a.px(x + ((j + (mode === 'air' ? 1 : 0)) % 2), cy + ry - 1 + j, dark); }
    if (L.extra === 'stitches') for (let i = 0; i < 3; i++) a.rect(Math.round(cx - rx * 0.6) + i * 3, Math.round(cy + ry * 0.2), 1, 3, shade(col, 0.6));
    if (L.extra === 'clockface') for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283; a.px(Math.round(cx + Math.cos(an) * (rx - 3)), Math.round(cy + Math.sin(an) * (ry - 3)), OUTLINE); }
    if (L.extra === 'crack') for (let i = 0; i < 6; i++) a.px(Math.round(cx + (i % 2 ? 1 : -1)), top + 4 + i * 2, shade(col, 0.6));
    // rosto
    const ey = Math.round(cy - ry * 0.15);
    const angry = mode === 'prep';
    if (mode === 'stun') {
      const xs = L.eyes === 1 || L.bigEye ? [cx + 1] : L.eyes === 3 ? [cx - 6, cx + 1, cx + 8] : [cx - 4, cx + 5];
      for (const x of xs) for (const [dx, dy] of [[-2, -2], [-1, -1], [0, 0], [1, 1], [2, 2], [2, -2], [1, -1], [-1, 1], [-2, 2]]) a.px(Math.round(x) + dx, ey + dy, OUTLINE);
    } else if (L.bigEye) {
      a.ellipse(cx + 1, ey, rx * 0.6, ry * 0.6, '#ffffff'); a.ellipse(cx + 3, ey, rx * 0.3, ry * 0.3, acc); a.rect(cx + 2, ey - 1, 2, 3, OUTLINE);
    } else {
      const xs = L.eyes === 1 ? [cx + 1] : L.eyes === 3 ? [cx - 6, cx + 1, cx + 8] : [cx - 4, cx + 5];
      const r = L.eyes === 1 ? 4.5 : 2.6;
      for (const x of xs) { a.ellipse(x + 0.5, ey, r, r, '#ffffff'); a.rect(Math.round(x) + (angry ? 1 : 0), ey - 1, 2, 2, OUTLINE); }
      if (angry) for (const x of xs) a.rect(Math.round(x) - 2, ey - Math.ceil(r) - 2, 5, 1, OUTLINE);
    }
    const my = Math.round(cy + ry * 0.35);
    if (L.mouth === 'fangs') { a.rect(cx - 5, my, 11, 2, OUTLINE); a.px(cx - 3, my, '#ffffff'); a.px(cx + 3, my, '#ffffff'); }
    else if (L.mouth === 'smile') { a.rect(cx - 3, my + 1, 7, 1, OUTLINE); a.px(cx - 4, my, OUTLINE); a.px(cx + 4, my, OUTLINE); }
    else if (L.mouth === 'o') a.rect(cx - 1, my, 3, mode === 'prep' ? 3 : 2, OUTLINE);
    else if (L.mouth === 'stitch') { a.rect(cx - 4, my, 9, 1, OUTLINE); for (const x of [cx - 3, cx, cx + 3]) a.px(x, my - 1, OUTLINE); }
  });
}

// ---------------- gatinhos especiais (2x) com acessórios ----------------
const ACC = {
  mustacheCap: (P, R, hd, p) => { R(8, 0, 9, 2, p.accent); R(15, 2, 4, 1, '#2a2140'); for (const x of [10, 11, 13, 14]) P(x, 8, '#3b2a1a'); },
  witchHat: (P, R, hd, p) => { R(7, 1, 11, 1, '#4a3f6b'); R(10, 0, 6, 1, '#4a3f6b'); R(11, -1, 4, 1, '#4a3f6b'); R(12, -2, 3, 1, '#4a3f6b'); R(13, -3, 2, 1, '#4a3f6b'); P(14, -4, '#4a3f6b'); R(10, 0, 6, 1, p.accent); },
  boltCape: (P, R, hd, p) => { R(1, 8, 5, 6, p.accent); P(3, 9, '#ffe28a'); P(4, 10, '#ffe28a'); P(3, 11, '#ffe28a'); P(4, 12, '#ffe28a'); },
  antenna: (P, R, hd, p) => { R(12, -2, 1, 3, '#6b5f86'); R(11, -3, 3, 1, p.accent); R(9, 5, 7, 2, '#ff4a6a'); },
  topHat: (P, R, hd, p) => { R(8, 1, 9, 1, '#2a2140'); R(10, -4, 5, 5, '#2a2140'); R(10, -1, 5, 1, p.accent); },
  bow: (P, R, hd, p) => { R(13, -1, 2, 2, p.accent); R(16, -1, 2, 2, p.accent); P(15, 0, p.accent); },
  flowerCrown: (P) => { const c = ['#ffb3c7', '#ffe28a', '#a8e6b0']; for (let x = 8; x <= 16; x++) P(x, 1, c[x % 3]); P(9, 0, '#ffb3c7'); P(15, 0, '#ffe28a'); },
  bigBow: (P, R, hd, p) => { R(9, -2, 3, 3, p.accent); R(14, -2, 3, 3, p.accent); R(12, -1, 2, 1, p.accent); },
  starWizard: (P, R, hd, p) => { R(7, 1, 11, 1, '#2c2858'); R(9, 0, 7, 1, '#2c2858'); R(10, -1, 5, 1, '#2c2858'); R(11, -2, 3, 1, '#2c2858'); R(12, -3, 2, 1, '#2c2858'); P(12, -4, '#2c2858');
    P(11, -1, p.accent); P(13, 0, p.accent); P(12, -5, '#ffffff'); R(10, 8, 6, 3, '#ffffff'); R(11, 11, 4, 1, '#ffffff'); P(12, 12, '#ffffff'); },
};

function specialCat(pal, poseName, accName) {
  const acc = ACC[accName];
  // cat em uma grade mais alta (8 linhas extras em cima para chapéus)
  const base = makeSprite(26, 26, a => {
    // reaproveita o desenho do gatinho: desenha via catSprite num canvas e copia pixel a pixel
  }, null);
  const catC = catSprite(pal, POSES[poseName]);
  const overlay = makeSprite(26, 26, a => {
    const P = (x, y, c) => a.px(x + 1, y + 9, c);
    const R = (x, y, w, h, c) => a.rect(x + 1, y + 9, w, h, c);
    acc?.(P, R, 0, pal);
  });
  const g = base.getContext('2d');
  g.drawImage(catC, 0, 8);
  g.drawImage(overlay, 0, 0);
  const big = document.createElement('canvas');
  big.width = 52; big.height = 52;
  const bg = big.getContext('2d');
  bg.imageSmoothingEnabled = false;
  bg.drawImage(base, 0, 0, 52, 52);
  return big;
}

export function bossFrames(def, variant = 0) {
  const key = def.id + ':' + variant;
  if (cache.has(key)) return cache.get(key);
  let fr;
  if (def.cat) {
    const pal = variant && def.cat2 ? def.cat2 : def.cat;
    const mk = pose => specialCat(pal, pose, pal.acc);
    fr = { idle: mk('idle0'), prep: mk('shoot'), air: mk('jump'), stun: mk('hurt'), footPad: 2, ax: 21 };
  } else {
    fr = { idle: monster(def.look, 'idle'), prep: monster(def.look, 'prep'), air: monster(def.look, 'air'), stun: monster(def.look, 'stun'), footPad: 2 };
  }
  cache.set(key, fr);
  return fr;
}

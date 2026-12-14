// Fase pré-renderizada num único canvas (1 drawImage por frame) + fundo em parallax.
import { TILE, VIEW_W, VIEW_H } from '../config.js';
import { SOLID, ONEWAY } from '../world/tilemap.js';

const hash = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

// Temas visuais sorteados por fase (0 lavanda, 1 menta, 2 pêssego)
export const THEMES = [
  { name: 'LAVANDA', base: '#7b6aa8', line: '#6a5a96', speck: '#8e7fbd', grass: '#a8e6b0', grassDark: '#7fcf9a', flower: '#ffb3c7', edge: '#5b4c85',
    sky: ['#b8a7ea', '#c4aeea', '#d0b5ea', '#dcbce9', '#e8c3e8', '#f2cbe6', '#fad3e6', '#ffd6e8'], far: '#a896dc', near: '#8b79c7', moon: '#fff6d6' },
  { name: 'MENTA', base: '#5f8f8a', line: '#4f7a76', speck: '#77a8a2', grass: '#d4f2b0', grassDark: '#a6d68e', flower: '#fff1a8', edge: '#41635f',
    sky: ['#9fd3dc', '#a9d9dc', '#b4dfdb', '#bfe4d9', '#cae9d6', '#d6eed3', '#e2f2d0', '#ecf6cf'], far: '#8cc2bd', near: '#6fa7a1', moon: '#ffffff' },
  { name: 'PÊSSEGO', base: '#b07a8c', line: '#98667a', speck: '#c6909f', grass: '#ffd9a8', grassDark: '#f0b884', flower: '#ff9fb8', edge: '#7f5566',
    sky: ['#f3a9b4', '#f5b2b2', '#f7bbb0', '#f9c4ae', '#fbcdad', '#fcd6ae', '#fddfb1', '#fee7b6'], far: '#e39aa6', near: '#c98293', moon: '#fff3c8' },
];

function drawSolidTile(g, px, py, tx, ty, map, T) {
  g.fillStyle = T.base; g.fillRect(px, py, TILE, TILE);
  g.fillStyle = T.line;
  const off = ty % 2 ? 8 : 0;
  g.fillRect(px, py + 7, TILE, 1);
  g.fillRect(px + ((off + 4) % 16), py, 1, 7);
  g.fillRect(px + ((off + 12) % 16), py + 8, 1, 8);
  const h = hash(tx, ty);
  g.fillStyle = T.speck;
  g.fillRect(px + (h % 13) + 1, py + ((h >> 4) % 5) + 1, 2, 1);
  const above = map.get(tx, ty - 1);
  if (above !== SOLID) {               // topo com gramado pastel
    g.fillStyle = T.grass; g.fillRect(px, py, TILE, 3);
    g.fillStyle = T.grassDark; g.fillRect(px, py + 3, TILE, 1);
    for (let i = 0; i < TILE; i += 3) if ((h >> i) & 1) { g.fillStyle = T.grass; g.fillRect(px + i, py + 4, 1, 1); }
    if (h % 5 === 0) { g.fillStyle = T.flower; g.fillRect(px + (h % 11) + 2, py - 1, 1, 1); g.fillRect(px + (h % 11) + 1, py, 3, 1); }
  }
  if (map.get(tx - 1, ty) !== SOLID) { g.fillStyle = T.edge; g.fillRect(px, py, 1, TILE); }
  if (map.get(tx + 1, ty) !== SOLID) { g.fillStyle = T.edge; g.fillRect(px + TILE - 1, py, 1, TILE); }
}

function drawOneWay(g, px, py, tx, ty, map) {
  g.fillStyle = '#e8c29a'; g.fillRect(px, py, TILE, 4);
  g.fillStyle = '#c99c72'; g.fillRect(px, py + 4, TILE, 1);
  g.fillStyle = '#fff0dc'; g.fillRect(px, py, TILE, 1);
  if (map.get(tx - 1, ty) !== ONEWAY) { g.fillStyle = '#a77a55'; g.fillRect(px + 2, py + 5, 2, 3); }
  if (map.get(tx + 1, ty) !== ONEWAY) { g.fillStyle = '#a77a55'; g.fillRect(px + 12, py + 5, 2, 3); }
}

export function renderLevel(map, theme = 0) {
  const T = THEMES[theme] || THEMES[0];
  const c = document.createElement('canvas');
  c.width = map.pixelW; c.height = map.pixelH;
  const g = c.getContext('2d');
  for (let ty = 0; ty < map.h; ty++) for (let tx = 0; tx < map.w; tx++) {
    const t = map.get(tx, ty), px = tx * TILE, py = ty * TILE;
    if (t === SOLID) drawSolidTile(g, px, py, tx, ty, map, T);
    else if (t === ONEWAY) drawOneWay(g, px, py, tx, ty, map);
  }
  return c;
}

// Portão da arena (desenhado à parte porque abre/fecha)
export function drawGate(ctx, x, y0, y1) {
  for (let y = y0; y < y1; y += 4) {
    ctx.fillStyle = '#b07ad9'; ctx.fillRect(x + 3, y, 10, 3);
    ctx.fillStyle = '#e3c7ff'; ctx.fillRect(x + 4, y, 8, 1);
  }
}

// ----- fundo -----
const layerCache = [];
function buildBackground(theme) {
  const T = THEMES[theme] || THEMES[0];
  const sky = document.createElement('canvas');
  sky.width = VIEW_W; sky.height = VIEW_H;
  const g = sky.getContext('2d');
  const bands = T.sky;
  bands.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * (VIEW_H / bands.length) | 0, VIEW_W, Math.ceil(VIEW_H / bands.length)); });
  g.fillStyle = T.moon; g.beginPath(); g.arc(250, 36, 14, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f4e7bf'; g.fillRect(244, 32, 3, 2); g.fillRect(254, 40, 2, 2);
  for (let i = 0; i < 40; i++) { const h = hash(i, 7); g.fillStyle = '#ffffff'; g.fillRect(h % VIEW_W, (h >> 9) % 90, 1, 1); }

  const hills = (color, base, amp, k, seed, eyes) => {
    const c = document.createElement('canvas');
    c.width = VIEW_W * 2; c.height = VIEW_H;
    const h = c.getContext('2d');
    h.fillStyle = color;
    for (let x = 0; x < c.width; x++) {
      const f = 2 * Math.PI * k / c.width;   // período divide a largura: emenda sem costura
      const y = base + Math.round(Math.sin(x * f + seed) * amp + Math.sin(x * f * 3 + seed) * amp * 0.4);
      h.fillRect(x, y, 1, VIEW_H - y);
    }
    if (eyes) for (let i = 0; i < 6; i++) {    // olhinhos de maldição espiando
      const ex = 40 + i * 105 + (hash(i, seed) % 30), ey = base + 30 + (hash(seed, i) % 20);
      h.fillStyle = '#f7e9ff'; h.fillRect(ex, ey, 3, 2); h.fillRect(ex + 6, ey, 3, 2);
      h.fillStyle = '#2a2140'; h.fillRect(ex + 1, ey, 1, 2); h.fillRect(ex + 7, ey, 1, 2);
    }
    return c;
  };
  return { sky, far: hills(T.far, 100, 12, 2, 0, false), near: hills(T.near, 125, 10, 4, 1.7, true) };
}

export function drawBackground(ctx, camX, theme = 0) {
  const layers = layerCache[theme] || (layerCache[theme] = buildBackground(theme));
  ctx.drawImage(layers.sky, 0, 0);
  for (const [img, k] of [[layers.far, 0.15], [layers.near, 0.35]]) {
    const off = -Math.floor(camX * k) % img.width;
    ctx.drawImage(img, off, 0);
    ctx.drawImage(img, off + img.width, 0);
  }
}

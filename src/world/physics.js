// Colisão AABB contra tiles: move no X, resolve; move no Y, resolve.
// Velocidades sempre < 1 tile por frame, então um passo basta.
import { TILE } from '../config.js';
import { SOLID, ONEWAY } from './tilemap.js';

const EPS = 0.001;

function colHits(map, tx, y, h, type) {
  const t0 = Math.floor(y / TILE), t1 = Math.floor((y + h - EPS) / TILE);
  for (let ty = t0; ty <= t1; ty++) if (map.get(tx, ty) === type) return true;
  return false;
}
function rowHits(map, ty, x, w, type) {
  const t0 = Math.floor(x / TILE), t1 = Math.floor((x + w - EPS) / TILE);
  for (let tx = t0; tx <= t1; tx++) if (map.get(tx, ty) === type) return true;
  return false;
}

export function moveBody(b, map) {
  b.hitL = b.hitR = b.hitCeil = false;
  // --- eixo X
  b.x += b.vx;
  if (b.vx > 0) {
    const tx = Math.floor((b.x + b.w - EPS) / TILE);
    if (colHits(map, tx, b.y, b.h, SOLID)) { b.x = tx * TILE - b.w; b.vx = 0; b.hitR = true; }
  } else if (b.vx < 0) {
    const tx = Math.floor(b.x / TILE);
    if (colHits(map, tx, b.y, b.h, SOLID)) { b.x = (tx + 1) * TILE; b.vx = 0; b.hitL = true; }
  }
  // --- eixo Y
  const prevBottom = b.y + b.h;
  b.y += b.vy;
  b.onGround = false;
  if (b.vy > 0) {
    const ty = Math.floor((b.y + b.h - EPS) / TILE);
    const top = ty * TILE;
    const oneWay = !b.dropThrough && prevBottom <= top + EPS && rowHits(map, ty, b.x, b.w, ONEWAY);
    if (rowHits(map, ty, b.x, b.w, SOLID) || oneWay) { b.y = top - b.h; b.vy = 0; b.onGround = true; }
  } else if (b.vy < 0) {
    const ty = Math.floor(b.y / TILE);
    if (rowHits(map, ty, b.x, b.w, SOLID)) { b.y = (ty + 1) * TILE; b.vy = 0; b.hitCeil = true; }
  }
}

// Encostado numa parede do lado `dir` (-1 esquerda, 1 direita)?
export function touchingWall(b, map, dir) {
  const tx = dir > 0 ? Math.floor((b.x + b.w + 0.5) / TILE) : Math.floor((b.x - 0.5) / TILE);
  return colHits(map, tx, b.y + 2, b.h - 4, SOLID);
}

// Há chão firme sob o ponto (px, pé)?
export function groundBelow(map, px, footY) {
  const t = map.get(Math.floor(px / TILE), Math.floor((footY + 1) / TILE));
  return t === SOLID || t === ONEWAY;
}

export function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

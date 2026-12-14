// Grade de tiles. Sem DOM: dá para testar no Node.
import { TILE } from '../config.js';

export const EMPTY = 0, SOLID = 1, ONEWAY = 2;

export class TileMap {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.data = new Uint8Array(w * h);
  }
  get(tx, ty) {
    if (tx < 0 || tx >= this.w) return SOLID;   // laterais do mundo são paredes
    if (ty < 0 || ty >= this.h) return EMPTY;   // céu e abismo são vazios
    return this.data[ty * this.w + tx];
  }
  set(tx, ty, v) { if (tx >= 0 && ty >= 0 && tx < this.w && ty < this.h) this.data[ty * this.w + tx] = v; }
  fill(x0, y0, x1, y1, v) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.set(x, y, v); }
  solidAt(px, py) { return this.get(Math.floor(px / TILE), Math.floor(py / TILE)) === SOLID; }
  get pixelW() { return this.w * TILE; }
  get pixelH() { return this.h * TILE; }
}

// Verificador de "a fase é completável": um robozinho explora a fase usando a
// MESMA física do jogador (correr, pular, chutar parede). Será usado na Etapa 3
// para rejeitar fases procedurais impossíveis.
import { Player, tileToPlayerPos } from '../entities/player.js';
import { touchingWall } from './physics.js';
import { MAGE } from '../entities/characters.js';

const fakeInput = () => ({ down: {}, pressed: {}, released: {}, held: {} });
const stubWorld = map => ({ map, projectiles: [], enemies: [], burst() {}, puff() {}, shake: 0 });

// fila de prioridade (heap): explora primeiro o estado mais promissor (busca gulosa)
class Heap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(v) { const a = this.a; a.push(v); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p].score >= a[i].score) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() {
    const a = this.a, top = a[0], last = a.pop();
    if (a.length) { a[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < a.length && a[l].score > a[m].score) m = l; if (r < a.length && a[r].score > a[m].score) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } }
    return top;
  }
}

function snapshot(p) { return { x: p.x, y: p.y, vx: p.vx, vy: p.vy, onGround: p.onGround, coyote: p.coyote, wallLock: p.wallLock, facing: p.facing }; }

// exhaustive: explora tudo (para checar baús) em vez de parar ao chegar no objetivo
// goal: número (x a alcançar) ou função (estado) -> true quando chegou
// target {x,y}: ponto de interesse; a busca prioriza chegar perto dele (senão, prioriza ir à direita)
export function canReach(level, goal, { maxNodes = 60000, exhaustive = false, from = null, target = null } = {}) {
  const score = st => (target ? -(Math.abs(st.x - target.x) + Math.abs(st.y - target.y) * 2) : st.x);
  const isGoal = typeof goal === 'function' ? goal : st => st.x >= goal;
  const map = level.map;
  const world = stubWorld(map);
  const s = tileToPlayerPos((from || level.start).tx, (from || level.start).ty);
  const p = new Player(MAGE, s.x, s.y);
  const inp = fakeInput();
  const step = (dir, jumpPress, jumpHeld) => {
    inp.down.left = dir < 0; inp.down.right = dir > 0;
    inp.released.jump = inp.down.jump && !jumpHeld;
    inp.pressed.jump = jumpPress; inp.down.jump = jumpHeld;
    p.update(inp, world);
  };
  // assenta no chão
  for (let i = 0; i < 30; i++) step(0, false, false);

  const seen = new Set();
  const key = st => `${Math.round(st.x / 3)},${Math.round(st.y / 3)},${st.onGround ? 'g' : 'a' + Math.sign(Math.round(st.vy))}`;
  const first = snapshot(p);
  first.score = score(first);
  const queue = exhaustive ? null : new Heap();
  const list = [first];          // modo exaustivo: busca em largura simples
  if (queue) queue.push(first);
  seen.add(key(first));
  let maxX = 0, reached = false;
  const visited = [first];

  let qi = 0;
  while ((queue ? queue.size : qi < list.length) && seen.size < maxNodes) {
    const st = queue ? queue.pop() : list[qi++];
    for (const dir of [-1, 0, 1]) for (const jump of [false, true]) {
      if (!st.onGround && !jump && dir === 0) continue;
      Object.assign(p, st, { hurtT: 0, jumpBuf: 0, atk: MAGE.createState() });
      let f = 0, ok = true, left = false;
      step(dir, jump, jump);
      while (true) {
        f++;
        if (p.y > map.pixelH + 8) { ok = false; break; }
        if (!p.onGround) left = true;
        if (st.onGround && !jump && f >= 8) break;           // corridinha
        if (left && p.onGround) break;                        // aterrissou
        if (left && f > 4 && dir && touchingWall(p, map, dir)) break; // grudou na parede
        if (f > 120) break;
        step(dir, false, jump && p.vy < 0);
      }
      if (!ok) continue;
      if (p.x > maxX) maxX = p.x;
      if (isGoal(p)) { reached = true; if (!exhaustive) return { ok: true, nodes: seen.size, maxX, visited }; continue; }
      const ns = snapshot(p), k = key(ns);
      ns.score = score(ns);
      if (!seen.has(k)) { seen.add(k); (queue || list).push(ns); visited.push(ns); }
    }
  }
  return { ok: reached, nodes: seen.size, maxX, visited };
}

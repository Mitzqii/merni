// Fase de teste feita à mão (a geração procedural entra na Etapa 3 e vai
// devolver exatamente este mesmo formato de objeto).
import { TileMap, SOLID, ONEWAY } from './tilemap.js';

export function buildTestLevel() {
  const W = 100, H = 14;
  const m = new TileMap(W, H);
  const solid = (x0, y0, x1, y1) => m.fill(x0, y0, x1, y1, SOLID);
  const plat = (x0, x1, y) => m.fill(x0, y, x1, y, ONEWAY);

  // Trecho 1: aquecimento
  solid(0, 12, 24, 13);
  solid(8, 10, 9, 11);          // degrau
  plat(12, 15, 9);
  plat(17, 20, 7);
  // buraco 25..27
  // Trecho 2: coluna (escada de plataformas OU escalada na parede)
  solid(28, 12, 52, 13);
  plat(30, 32, 10);
  plat(32, 34, 8);
  solid(36, 6, 37, 11);         // coluna: teste de deslizar/pular na parede
  // buraco 53..56 com plataforma de apoio
  plat(54, 55, 10);
  // Trecho 3: caminho de baixo + caminho alternativo por cima
  solid(57, 12, 70, 13);
  plat(58, 61, 8);
  plat(63, 66, 6);
  plat(68, 70, 8);
  // Arena do chefe
  solid(71, 12, 99, 13);
  solid(96, 0, 99, 11);
  plat(76, 78, 8);
  plat(88, 90, 8);

  return {
    map: m,
    start: { tx: 3, ty: 12 },
    spawns: [
      { type: 'slime', tx: 19, ty: 12 },
      { type: 'slime', tx: 22, ty: 12 },
      { type: 'flyer', tx: 44, ty: 6 },
      { type: 'slime', tx: 48, ty: 12 },
      { type: 'slime', tx: 62, ty: 12 },
      { type: 'flyer', tx: 66, ty: 4 },
      { type: 'flyer', tx: 60, ty: 9 },
    ],
    chests: [{ tx: 64, ty: 6 }],   // no caminho de cima: recompensa para quem explora
    arena: { gateX: 71, gateTop: 0, triggerX: 74, left: 71, right: 96 },
    boss: { tx: 86, ty: 12 },
  };
}

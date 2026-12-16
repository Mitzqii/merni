// Constantes globais. Tudo que é "número mágico" de gameplay mora aqui.
// Versão de teste (build com --dev). Nos testes do Node e na versão normal é false.
/* global __DEV__ */
export const DEV = typeof __DEV__ !== 'undefined' && __DEV__ === true;

export const GAME_TITLE = 'MERNI';
export const GAME_SUBTITLE = '(THE GAME)';

export const VIEW_W = 320;   // resolução interna (pixel art)
export const VIEW_H = 180;
export const TILE = 16;
export const STEP = 1 / 60;  // passo fixo da simulação

export const PHYS = {
  gravity: 0.25,
  maxFall: 4.5,
  runSpeed: 1.6,
  groundAccel: 0.45,
  groundDecel: 0.55,
  airAccel: 0.3,
  jumpVel: -5.2,
  jumpCut: 0.45,        // soltar o pulo cedo = pulo mais baixo
  coyoteFrames: 6,
  bufferFrames: 6,
  wallSlideMax: 0.9,
  wallJumpVx: 1.8,
  wallJumpVy: -4.4,
  wallJumpLock: 7,
  dashSpeed: 3.4,
  dashFrames: 22,
  airDashFrames: 16,
  doubleJumpVel: -4.6,
};

export const COMBAT = {
  chargeFrames: 90,      // 1,5 segundo segurando
  chargeShowAfter: 16,   // só mostra o brilho depois de um tempinho (toques rápidos não piscam)
};

export const PLAYER = {
  w: 10, h: 13,
  maxHp: 5,
  invulnFrames: 60,
  hurtFrames: 18,
};

// Bindings padrão. Podem ser sobrescritos via localStorage (ver input.js).
export const DEFAULT_KEYS = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  jump: ['Space', 'KeyK', 'KeyZ'],
  attack: ['KeyJ', 'KeyX'],
  special: ['KeyL', 'KeyC'],
  dash: ['ShiftLeft', 'ShiftRight', 'KeyI', 'KeyV'],
  charge: [],            // no teclado a carga é segurar o ataque; o touch tem botão próprio
  item: ['KeyE', 'KeyQ'],  // comer um lanchinho
  pause: ['Escape', 'KeyP'],
  confirm: ['Enter', 'Space', 'KeyJ', 'KeyZ'],
  back: ['Escape', 'Backspace'],
};

// Mapeamento "standard" da Gamepad API.
export const DEFAULT_PAD = {
  left: [14], right: [15], up: [12], down: [13],
  jump: [0],
  attack: [2],
  special: [1],
  item: [3],
  dash: [5, 7],
  charge: [4, 6],
  pause: [9, 8],
  confirm: [0],
  back: [1],
};

export const ACTIONS = Object.keys(DEFAULT_KEYS);

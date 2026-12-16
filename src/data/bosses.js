// Catálogo de chefes e personagens especiais (todos originais).
// look: parâmetros do desenho procedural. attacks: módulos de bossKit.js.
// move: 'ground' (anda e pula), 'hover' (flutua), 'static' (fica no lugar).

export const BOSSES = [
  { id: 'kingGoo', name: 'REI GOSMA', hp: 24, move: 'ground', attacks: ['hop', 'spit'], legacy: true,
    look: { shape: 'blob', rx: 18, ry: 13, color: '#f2a6d8', accent: '#ffd75e', top: 'crown', eyes: 1, mouth: 'fangs' } },
  { id: 'batMom', name: 'MAMÃE MORCEGA', hp: 22, move: 'hover', attacks: ['homing', 'summon', 'slam'], minion: 'flyer',
    look: { shape: 'round', rx: 14, ry: 12, color: '#b79cf2', accent: '#8a6fd6', top: 'ears', eyes: 2, mouth: 'fangs', extra: 'wings' } },
  { id: 'rainFrog', name: 'SAPO DA CHUVA', hp: 24, move: 'ground', attacks: ['hop', 'rain', 'spit'],
    look: { shape: 'wide', rx: 19, ry: 11, color: '#9ee6a6', accent: '#ffb3c7', top: 'none', eyes: 2, mouth: 'smile', extra: 'legs' } },
  { id: 'crystalSnail', name: 'CARACOL DE CRISTAL', hp: 26, move: 'static', attacks: ['orbit', 'bounce', 'spikes'],
    look: { shape: 'egg', rx: 16, ry: 15, color: '#9fd0ff', accent: '#e3c7ff', top: 'antenna', eyes: 2, mouth: 'o', extra: 'spikes' } },
  { id: 'bigEye', name: 'OLHÃO VIGIA', hp: 22, move: 'hover', attacks: ['beam', 'homing', 'teleport'],
    look: { shape: 'round', rx: 14, ry: 14, color: '#fff0fa', accent: '#ff7a9c', top: 'none', eyes: 1, mouth: 'none', extra: 'tentacles', bigEye: true } },
  { id: 'sleepyShroom', name: 'COGUMELO SONECA', hp: 24, move: 'ground', attacks: ['spit', 'summon', 'hop'], minion: 'slime',
    look: { shape: 'tall', rx: 13, ry: 15, color: '#fff6e6', accent: '#ff7a8a', top: 'cap', eyes: 2, mouth: 'o' } },
  { id: 'inkOcto', name: 'POLVO DE TINTA', hp: 26, move: 'hover', attacks: ['rain', 'orbit', 'bounce'],
    look: { shape: 'round', rx: 15, ry: 13, color: '#9d8cff', accent: '#4a3f6b', top: 'none', eyes: 2, mouth: 'o', extra: 'tentacles' } },
  { id: 'mole', name: 'TOUPEIRA ESCAVADORA', hp: 26, move: 'ground', attacks: ['spikes', 'teleport', 'charge'],
    look: { shape: 'egg', rx: 15, ry: 14, color: '#c99c72', accent: '#ffb3c7', top: 'ears', eyes: 2, mouth: 'smile', extra: 'claws' } },
  { id: 'ghostLantern', name: 'LANTERNA FANTASMA', hp: 24, move: 'hover', attacks: ['homing', 'teleport', 'beam'],
    look: { shape: 'tall', rx: 12, ry: 15, color: '#ffe9a8', accent: '#ff9f5e', top: 'flame', eyes: 2, mouth: 'smile', extra: 'none' } },
  { id: 'bigBubble', name: 'BOLHA GIGANTE', hp: 28, move: 'ground', attacks: ['bounce', 'hop', 'spit'],
    look: { shape: 'blob', rx: 19, ry: 15, color: '#c6e6ff', accent: '#ffffff', top: 'none', eyes: 2, mouth: 'o' } },
  { id: 'pumpkin', name: 'ABÓBORA RISONHA', hp: 28, move: 'ground', attacks: ['bounce', 'charge', 'rain'],
    look: { shape: 'wide', rx: 18, ry: 14, color: '#ffb36b', accent: '#7fcf9a', top: 'leaf', eyes: 2, mouth: 'fangs' } },
  { id: 'grumpyCloud', name: 'NUVEM RABUGENTA', hp: 26, move: 'hover', attacks: ['rain', 'beam', 'slam'],
    look: { shape: 'wide', rx: 19, ry: 11, color: '#dfe6f5', accent: '#ffe28a', top: 'none', eyes: 2, mouth: 'o', extra: 'puffs' } },
  { id: 'rockCrab', name: 'CARANGUEJO DE PEDRA', hp: 30, move: 'ground', attacks: ['charge', 'spikes', 'spit'],
    look: { shape: 'wide', rx: 18, ry: 12, color: '#ff9f8a', accent: '#c97a6a', top: 'antenna', eyes: 2, mouth: 'smile', extra: 'claws' } },
  { id: 'meltCandle', name: 'VELA DERRETIDA', hp: 26, move: 'static', attacks: ['orbit', 'homing', 'rain'],
    look: { shape: 'tall', rx: 11, ry: 16, color: '#fff6fb', accent: '#ffd75e', top: 'flame', eyes: 2, mouth: 'o' } },
  { id: 'ragDoll', name: 'BONECA DE PANO', hp: 28, move: 'ground', attacks: ['teleport', 'summon', 'charge'], minion: 'hopper',
    look: { shape: 'tall', rx: 12, ry: 15, color: '#ffd9c2', accent: '#ff7a9c', top: 'bow', eyes: 2, mouth: 'smile', extra: 'stitches' } },
  { id: 'scarecrow', name: 'ESPANTALHO', hp: 28, move: 'static', attacks: ['summon', 'rain', 'homing'], minion: 'flyer',
    look: { shape: 'tall', rx: 13, ry: 15, color: '#e8c29a', accent: '#a77a55', top: 'hat', eyes: 2, mouth: 'stitch', extra: 'stitches' } },
  { id: 'paperDragon', name: 'DRAGÃO DE PAPEL', hp: 30, move: 'hover', attacks: ['beam', 'charge', 'bounce'],
    look: { shape: 'wide', rx: 18, ry: 12, color: '#ff8a8a', accent: '#ffe28a', top: 'horns', eyes: 2, mouth: 'fangs', extra: 'wings' } },
  { id: 'crazyClock', name: 'RELÓGIO MALUCO', hp: 30, move: 'static', attacks: ['orbit', 'beam', 'teleport'],
    look: { shape: 'round', rx: 15, ry: 15, color: '#ffe28a', accent: '#2a2140', top: 'bell', eyes: 2, mouth: 'smile', extra: 'clockface' } },
  { id: 'brokenHeart', name: 'CORAÇÃO PARTIDO', hp: 30, move: 'hover', attacks: ['homing', 'rain', 'slam'],
    look: { shape: 'heart', rx: 16, ry: 14, color: '#ff7a9c', accent: '#ffd0dc', top: 'none', eyes: 2, mouth: 'o', extra: 'crack' } },
  { id: 'moonShadow', name: 'SOMBRA LUNAR', hp: 34, move: 'hover', attacks: ['teleport', 'beam', 'orbit', 'spikes'],
    look: { shape: 'round', rx: 15, ry: 15, color: '#4a3f6b', accent: '#fff6d6', top: 'moon', eyes: 3, mouth: 'none', extra: 'wings' } },
  { id: 'woolSpider', name: 'ARANHA DE LÃ', hp: 30, move: 'hover', attacks: ['bounce', 'homing', 'summon'], minion: 'hopper',
    look: { shape: 'round', rx: 14, ry: 12, color: '#d9a8ff', accent: '#ff9fb8', top: 'none', eyes: 3, mouth: 'smile', extra: 'legs' } },
  { id: 'iceCream', name: 'SORVETÃO', hp: 30, move: 'ground', attacks: ['hop', 'rain', 'spit'],
    look: { shape: 'tall', rx: 13, ry: 15, color: '#fff0f5', accent: '#ff9fb8', top: 'cherry', eyes: 2, mouth: 'o' } },
  { id: 'puffer', name: 'BAIACU BALÃO', hp: 32, move: 'hover', attacks: ['orbit', 'spikes', 'charge'],
    look: { shape: 'round', rx: 15, ry: 14, color: '#ffe28a', accent: '#ff9f5e', top: 'none', eyes: 2, mouth: 'o', extra: 'spikes' } },
  { id: 'toaster', name: 'TORRADEIRA BRAVA', hp: 32, move: 'static', attacks: ['spit', 'beam', 'bounce'],
    look: { shape: 'wide', rx: 17, ry: 12, color: '#c6cfe0', accent: '#c97a3a', top: 'toast', eyes: 2, mouth: 'fangs' } },
];

// Encontros especiais: gatinhos originais. 20% de chance de substituir o chefe.
export const SPECIALS = [
  { id: 'sp_mustache', name: 'TENENTE BIGODE', hp: 30, move: 'ground', speed: 1.3, attacks: ['charge', 'spikes', 'hop'],
    cat: { base: '#ffb36b', shade: '#e8955a', belly: '#ffe0c2', accent: '#4a6fd6', eye: '#3b2a1a', eyeStyle: 'round', acc: 'mustacheCap' } },
  { id: 'sp_mist', name: 'DONA NEBLINA', hp: 28, move: 'hover', attacks: ['teleport', 'homing', 'rain'],
    cat: { base: '#b9c4dc', shade: '#9aa6c2', belly: '#dfe6f5', accent: '#6a5a96', eye: '#6a5a96', eyeStyle: 'slit', acc: 'witchHat' } },
  { id: 'sp_thunder', name: 'CAPITÃO TROVÃO', hp: 32, move: 'ground', speed: 1.2, attacks: ['beam', 'hop', 'rain'],
    cat: { base: '#ffe28a', shade: '#f0c860', belly: '#fff6d6', accent: '#7fb8ff', eye: '#2a2140', eyeStyle: 'round', acc: 'boltCape' } },
  { id: 'sp_robot', name: 'ROBÔ-MIAU', hp: 34, move: 'ground', attacks: ['beam', 'bounce', 'summon'], minion: 'turret',
    cat: { base: '#c9d1e0', shade: '#a5aec2', belly: '#e6ebf5', accent: '#ff7a8a', eye: '#ff4a6a', eyeStyle: 'round', acc: 'antenna' } },
  { id: 'sp_puppets', name: 'MESTRE DAS MARIONETES', hp: 30, move: 'hover', attacks: ['summon', 'orbit', 'homing'], minion: 'hopper',
    cat: { base: '#9d8cff', shade: '#8370e6', belly: '#c9bdff', accent: '#ffe28a', eye: '#ffe28a', eyeStyle: 'slit', acc: 'topHat' } },
  { id: 'sp_twins', name: 'GÊMEAS PÔR-DO-SOL', hp: 32, move: 'ground', attacks: ['spit', 'charge', 'hop'], duo: true,
    cat: { base: '#ffb3c7', shade: '#f094ad', belly: '#ffe3ee', accent: '#ff9f5e', eye: '#3b2a1a', eyeStyle: 'round', acc: 'bow' },
    cat2: { base: '#ffc98a', shade: '#f0ab6a', belly: '#ffe9cc', accent: '#ff7a9c', eye: '#3b2a1a', eyeStyle: 'round', acc: 'bow' } },
  { id: 'sp_flowers', name: 'DUQUESA DAS FLORES', hp: 30, move: 'static', attacks: ['spikes', 'orbit', 'spit'],
    cat: { base: '#f4eeff', shade: '#d6cdee', belly: '#ffffff', accent: '#a8e6b0', eye: '#7fcf9a', eyeStyle: 'round', acc: 'flowerCrown' } },
  { id: 'sp_ribbon', name: 'LADY LAÇO', hp: 30, move: 'ground', speed: 1.4, attacks: ['bounce', 'charge', 'hop'],
    cat: { base: '#fff1dc', shade: '#ecd6b8', belly: '#ffffff', accent: '#ff7a9c', eye: '#4a3f6b', eyeStyle: 'round', acc: 'bigBow' } },
];

// Easter egg raríssimo (1%)
export const RARE = { id: 'sp_stars', name: 'ANCIÃO DAS ESTRELAS', hp: 40, move: 'hover', attacks: ['rain', 'orbit', 'teleport', 'beam'], rare: true,
  cat: { base: '#3a3570', shade: '#2c2858', belly: '#5a52a0', accent: '#ffe28a', eye: '#ffe28a', eyeStyle: 'slit', acc: 'starWizard' } };

export const ALL_BOSSES = [...BOSSES, ...SPECIALS, RARE];
export const BOSS_BY_ID = Object.fromEntries(ALL_BOSSES.map(b => [b.id, b]));

// Sorteio do chefe de uma fase. O catálogo de chefes comuns cresce com as vitórias.
export function pickBoss(rng, wins = 0) {
  const r = rng.next();
  if (r < 0.01) return RARE.id;
  if (r < 0.20) return rng.pick(SPECIALS).id;
  const pool = BOSSES.slice(0, Math.min(BOSSES.length, 6 + wins * 2));
  return rng.pick(pool).id;
}

// Feitiços equipáveis. Cada um só altera um objeto de "mods" lido pelo jogador.
// Para criar um novo: adicione aqui com id, nome, descrição e apply().
export const SLOT_COUNT = 5;

export const SPELLS = [
  { id: 'dash', name: 'DASH', desc: ['ARRANCADA RÁPIDA', 'NO CHÃO.', 'PULE NO MEIO DELA', 'PARA IR MAIS LONGE.'], apply: m => { m.dash = true; } },
  { id: 'airDash', name: 'DASH AÉREO', desc: ['UMA ARRANCADA NO AR,', 'SÓ PARA FRENTE.', 'RECARREGA AO TOCAR', 'O CHÃO OU A PAREDE.'], apply: m => { m.airDash = true; } },
  { id: 'doubleJump', name: 'PULO DUPLO', desc: ['UM SEGUNDO PULO', 'ANTES DE TOCAR', 'O CHÃO.'], apply: m => { m.doubleJump = true; } },
  { id: 'power', name: 'FORÇA', desc: ['+2 DE DANO EM', 'TODOS OS ATAQUES.'], apply: m => { m.dmgBonus += 2; } },
  { id: 'speed', name: 'VELOCIDADE', desc: ['ANDA 30% MAIS', 'RÁPIDO.'], apply: m => { m.speedMul *= 1.3; } },
  { id: 'magnet', name: 'ÍMÃ', desc: ['MOEDAS E ITENS VOAM', 'ATÉ VOCÊ DE BEM', 'MAIS LONGE.'], apply: m => { m.magnet = true; } },
  { id: 'shield', name: 'ESCUDINHO', desc: ['BLOQUEIA UM GOLPE.', 'RECARREGA EM', '15 SEGUNDOS.'], apply: m => { m.shield = true; } },
  { id: 'quickCharge', name: 'CARGA RÁPIDA', desc: ['O ATAQUE CARREGADO', 'FICA PRONTO EM', '1,8 SEGUNDO.'], apply: m => { m.quickCharge = true; } },
  { id: 'vitality', name: 'VIDA EXTRA', desc: ['+2 CORAÇÕES', 'DE VIDA MÁXIMA.'], apply: m => { m.hpBonus += 2; } },
];
export const SPELL_BY_ID = Object.fromEntries(SPELLS.map(s => [s.id, s]));

export function baseMods() {
  return { dash: false, airDash: false, doubleJump: false, dmgBonus: 0, speedMul: 1, hpBonus: 0, magnet: false, shield: false, quickCharge: false };
}

export function buildMods(equippedIds = []) {
  const m = baseMods();
  for (const id of equippedIds.slice(0, SLOT_COUNT)) SPELL_BY_ID[id]?.apply(m);
  return m;
}

// Sorteia um feitiço que o jogador ainda não tem (ou null se já tem todos)
export function randomLockedSpell(owned, rnd = Math.random) {
  const pool = SPELLS.filter(s => !owned.includes(s.id));
  return pool.length ? pool[Math.floor(rnd() * pool.length)].id : null;
}

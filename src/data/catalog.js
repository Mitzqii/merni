// Catálogo da casinha e do mercado. Só dados: nada de desenho nem lógica aqui.
// layer: 'floor' (no chão), 'wall' (na parede), 'rug' (tapete, por baixo de tudo).
// use: o que acontece ao interagir.

export const FURNITURE = {
  // ---- móveis
  bed:        { name: 'CAMINHA', layer: 'floor', w: 3, price: 60, use: 'sleep', cat: 'moveis', desc: 'PARA SONECAS LONGAS.' },
  sofa:       { name: 'SOFÁ', layer: 'floor', w: 3, price: 70, use: 'sit', cat: 'moveis', desc: 'FOFO E CONFORTÁVEL.' },
  chair:      { name: 'CADEIRINHA', layer: 'floor', w: 1, price: 20, use: 'sit', cat: 'moveis', desc: 'UM LUGAR PARA SENTAR.' },
  table:      { name: 'MESINHA', layer: 'floor', w: 2, price: 30, use: 'look', cat: 'moveis', desc: 'PARA CHÁ DA TARDE.' },
  stove:      { name: 'FOGÃOZINHO', layer: 'floor', w: 2, price: 80, use: 'cook', cat: 'moveis', desc: 'COZINHE RECEITAS AQUI.' },
  shelf:      { name: 'ESTANTE', layer: 'floor', w: 2, price: 45, use: 'shelf', cat: 'moveis', desc: 'GUARDA SOUVENIRS (ETAPA 5).' },
  lamp:       { name: 'LUMINÁRIA', layer: 'floor', w: 1, price: 25, use: 'lamp', cat: 'moveis', desc: 'LIGA E DESLIGA.' },
  tv:         { name: 'TELEVISÃO', layer: 'floor', w: 2, price: 75, use: 'tv', cat: 'moveis', desc: 'DESENHOS DE PEIXINHO.' },
  beanbag:    { name: 'PUFF', layer: 'floor', w: 2, price: 40, use: 'sit', cat: 'moveis', desc: 'AFUNDA QUE É UMA DELÍCIA.' },
  nightstand: { name: 'CRIADO-MUDO', layer: 'floor', w: 1, price: 25, use: 'look', cat: 'moveis', desc: 'PARA O COPO DE LEITE.' },
  desk:       { name: 'ESCRIVANINHA', layer: 'floor', w: 2, price: 45, use: 'desk', cat: 'moveis', desc: 'CANTINHO DE ESTUDOS.' },
  catTree:    { name: 'ARRANHADOR', layer: 'floor', w: 2, price: 55, use: 'play', cat: 'moveis', desc: 'BRINCADEIRA GARANTIDA.' },
  // ---- decoração
  ball:       { name: 'BOLINHA', layer: 'floor', w: 1, price: 10, use: 'play', cat: 'decor', desc: 'ROLA QUE É UMA BELEZA.' },
  rugPink:    { name: 'TAPETE ROSA', layer: 'rug', w: 4, price: 25, use: null, cat: 'decor', desc: 'MACIO NAS PATINHAS.' },
  rugMint:    { name: 'TAPETE MENTA', layer: 'rug', w: 3, price: 25, use: null, cat: 'decor', desc: 'FRESQUINHO.' },
  curtains:   { name: 'CORTININHA', layer: 'wall', w: 2, price: 30, use: 'window', cat: 'decor', desc: 'JANELA COM CORTINA DE BOLINHA.' },
  window:     { name: 'JANELA', layer: 'wall', w: 2, price: 40, use: 'window', cat: 'decor', desc: 'VISTA PARA O CÉU.' },
  frameHeart: { name: 'QUADRO CORAÇÃO', layer: 'wall', w: 1, price: 15, use: 'look', cat: 'decor', desc: 'ROMÂNTICO.' },
  frameFish:  { name: 'QUADRO PEIXE', layer: 'wall', w: 1, price: 15, use: 'look', cat: 'decor', desc: 'DÁ ATÉ FOME.' },
  frameMoon:  { name: 'QUADRO LUA', layer: 'wall', w: 1, price: 15, use: 'look', cat: 'decor', desc: 'PARA NOITES CALMAS.' },
  clock:      { name: 'RELÓGIO', layer: 'wall', w: 1, price: 30, use: 'clock', cat: 'decor', desc: 'MOSTRA A HORA DE VERDADE.' },
  catPlush:   { name: 'GATO DE PELÚCIA', layer: 'floor', w: 1, price: 30, use: 'look', cat: 'decor', desc: 'UM AMIGUINHO MACIO.' },
  fairyLights:{ name: 'PISCA-PISCA', layer: 'wall', w: 3, price: 35, use: 'lamp', cat: 'decor', desc: 'LUZINHAS COLORIDAS.' },
  mirror:     { name: 'ESPELHO', layer: 'wall', w: 1, price: 30, use: 'mirror', cat: 'decor', desc: 'QUEM É ESSE GATINHO LINDO?' },
  garland:    { name: 'VARALZINHO', layer: 'wall', w: 3, price: 20, use: 'look', cat: 'decor', desc: 'BANDEIRINHAS FESTIVAS.' },
  // ---- pets e plantas
  fishbowl:   { name: 'PEIXINHO', layer: 'floor', w: 1, price: 50, use: 'pet', cat: 'vida', desc: 'COME RAÇÃO DE PEIXE.' },
  hamster:    { name: 'HAMSTER', layer: 'floor', w: 2, price: 90, use: 'pet', cat: 'vida', desc: 'CORRE NA RODINHA.' },
  aquarium:   { name: 'AQUÁRIO', layer: 'floor', w: 2, price: 120, use: 'pet', cat: 'vida', desc: 'VÁRIOS PEIXINHOS.' },
  // ---- banheiro
  litterBox:  { name: 'CAIXINHA DE AREIA', layer: 'floor', w: 2, price: 30, use: 'litter', cat: 'banho', desc: 'PRECISA LIMPAR DE VEZ EM QUANDO.' },
  bathtub:    { name: 'BANHEIRA', layer: 'floor', w: 3, price: 70, use: 'bath', cat: 'banho', desc: 'BANHO DE ESPUMA (ELES ADORAM?).' },
  sink:       { name: 'PIA', layer: 'floor', w: 1, price: 35, use: 'wash', cat: 'banho', desc: 'LAVAR AS PATINHAS.' },
  towel:      { name: 'TOALHINHA', layer: 'wall', w: 1, price: 12, use: 'look', cat: 'banho', desc: 'FOFINHA E CHEIROSA.' },
  duck:       { name: 'PATINHO', layer: 'floor', w: 1, price: 10, use: 'play', cat: 'banho', desc: 'QUÉ QUÉ.' },
  bathRug:    { name: 'TAPETINHO', layer: 'rug', w: 2, price: 15, use: null, cat: 'banho', desc: 'NÃO ESCORREGA.' },
  plantSmall: { name: 'BROTINHO', layer: 'floor', w: 1, price: 15, use: 'plant', cat: 'vida', desc: 'CRESCE SE FOR REGADO.' },
  plantTall:  { name: 'PLANTA ALTA', layer: 'floor', w: 1, price: 30, use: 'plant', cat: 'vida', desc: 'CRESCE SE FOR REGADA.' },
  plantHang:  { name: 'SAMAMBAIA', layer: 'wall', w: 1, price: 25, use: 'plant', cat: 'vida', desc: 'PENDURADA NA PAREDE.' },
};

export const WALLPAPERS = {
  plain:   { name: 'LAVANDA LISO', price: 0 },
  dots:    { name: 'BOLINHAS', price: 35 },
  stripes: { name: 'LISTRAS', price: 35 },
  flowers: { name: 'FLORZINHAS', price: 45 },
  stars:   { name: 'ESTRELINHAS', price: 45 },
  checks:  { name: 'XADREZ', price: 40 },
  tiles:   { name: 'AZULEJO', price: 30 },
  bananas: { name: 'BANANINHAS', price: 0, hidden: true },
};

export const INGREDIENTS = {
  rice:       { name: 'ARROZ', price: 4 },
  seaweed:    { name: 'ALGA', price: 4 },
  egg:        { name: 'OVO', price: 5 },
  milk:       { name: 'LEITE', price: 5 },
  fish:       { name: 'PEIXE', price: 8 },
  strawberry: { name: 'MORANGO', price: 7 },
  banana:     { name: 'BANANA', price: 5 },
  flour:      { name: 'FARINHA', price: 4 },
};

// heal = corações recuperados durante a missão
export const FOODS = {
  onigiri:  { name: 'ONIGIRI', heal: 1 },
  porridge: { name: 'MINGAU', heal: 1 },
  cookie:   { name: 'BISCOITO', heal: 1 },
  omelet:   { name: 'OMELETE', heal: 2 },
  grilled:  { name: 'PEIXE GRELHADO', heal: 2 },
  sushi:    { name: 'SUSHI', heal: 3 },
  cake:     { name: 'BOLO DE MORANGO', heal: 3 },
  smoothie: { name: 'VITAMINA', heal: 1 },
  pancake:  { name: 'PANQUECA', heal: 2 },
  split:    { name: 'BANANA SPLIT', heal: 3 },
};

export const RECIPES = [
  { food: 'onigiri', needs: { rice: 1, seaweed: 1 }, steps: ['cut', 'mash'] },
  { food: 'porridge', needs: { rice: 1, milk: 1 }, steps: ['mash', 'heat'] },
  { food: 'smoothie', needs: { strawberry: 1, milk: 1 }, steps: ['cut', 'mash'] },
  { food: 'omelet', needs: { egg: 2, milk: 1 }, steps: ['mash', 'heat'] },
  { food: 'grilled', needs: { fish: 1, rice: 1 }, steps: ['cut', 'heat'] },
  { food: 'pancake', needs: { flour: 1, egg: 1, milk: 1 }, steps: ['mash', 'heat', 'cut'] },
  { food: 'sushi', needs: { rice: 1, fish: 1, seaweed: 1 }, steps: ['cut', 'cut', 'mash'] },
  { food: 'cake', needs: { flour: 1, egg: 1, strawberry: 2 }, steps: ['mash', 'heat', 'cut'] },
  { food: 'split', needs: { banana: 1, milk: 1, strawberry: 1 }, steps: ['cut', 'mash', 'cut'] },
];

// lanches prontos à venda (mais caros que cozinhar)
export const SNACKS = { cookie: 14 };

export const SUPPLIES = {
  fishFood: { name: 'RAÇÃO (X5)', price: 8, amount: 5, desc: 'COMIDA PARA OS PETS.' },
};

export const SHOP_TABS = [
  { id: 'moveis', name: 'MÓVEIS' },
  { id: 'decor', name: 'DECOR' },
  { id: 'papel', name: 'PAPEL' },
  { id: 'vida', name: 'PETS' },
  { id: 'cozinha', name: 'COMIDA' },
  { id: 'banho', name: 'BANHO' },
];

// Tempo real (ms): quando plantas ficam com sede e pets com fome
export const HOUSE_TIMERS = {
  plantThirsty: 20 * 3600e3,
  plantGrowEvery: 4 * 3600e3,   // regar de novo depois desse tempo faz crescer
  petHungry: 12 * 3600e3,
};

export const HOUSE_CELLS = 49;   // largura da casa em células de 16 px (3 cômodos)
// Cômodos: células de "from" a "to" podem receber móveis; entre eles há uma parede com passagem.
export const ROOMS = [
  { id: 'sala', name: 'SALA', from: 2, to: 23 },
  { id: 'banho', name: 'BANHEIRO', from: 25, to: 33 },
  { id: 'quarto', name: 'QUARTO DO BANANI', from: 35, to: 48, needs: 'banani' },
];

// Casa inicial de quem começa o jogo
export const STARTER_HOUSE = {
  wallpaper: 'plain',
  wallpapers: ['plain', 'tiles'],
  items: [
    { uid: 1, id: 'rugPink', x: 9 },
    { uid: 2, id: 'bed', x: 3 },
    { uid: 3, id: 'stove', x: 18 },
    { uid: 4, id: 'fishbowl', x: 15 },
    { uid: 5, id: 'plantSmall', x: 8 },
    { uid: 6, id: 'window', x: 10 },
    { uid: 7, id: 'frameHeart', x: 4 },
  ],
  nextUid: 8,
  stock: {},          // id -> quantidade guardada (comprada e não posicionada)
  plants: {},         // uid -> { watered, growth }
  pets: {},           // uid -> { fed }
  petFood: 5,
  lampsOff: [],
  litter: 0,          // usos da caixinha desde a última limpeza
  wallpaperBy: { banho: 'tiles', quarto: 'bananas' },
  setup: {},          // cômodos já mobiliados pela primeira vez
};
export const STARTER_PANTRY = { ingredients: { rice: 2, seaweed: 2 }, foods: {} };

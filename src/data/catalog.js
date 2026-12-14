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
  catTree:    { name: 'ARRANHADOR', layer: 'floor', w: 2, price: 55, use: 'play', cat: 'moveis', desc: 'BRINCADEIRA GARANTIDA.' },
  // ---- decoração
  ball:       { name: 'BOLINHA', layer: 'floor', w: 1, price: 10, use: 'play', cat: 'decor', desc: 'ROLA QUE É UMA BELEZA.' },
  rugPink:    { name: 'TAPETE ROSA', layer: 'rug', w: 4, price: 25, use: null, cat: 'decor', desc: 'MACIO NAS PATINHAS.' },
  rugMint:    { name: 'TAPETE MENTA', layer: 'rug', w: 3, price: 25, use: null, cat: 'decor', desc: 'FRESQUINHO.' },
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
};

export const INGREDIENTS = {
  rice:       { name: 'ARROZ', price: 4 },
  seaweed:    { name: 'ALGA', price: 4 },
  egg:        { name: 'OVO', price: 5 },
  milk:       { name: 'LEITE', price: 5 },
  fish:       { name: 'PEIXE', price: 8 },
  strawberry: { name: 'MORANGO', price: 7 },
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
};

export const RECIPES = [
  { food: 'onigiri', needs: { rice: 1, seaweed: 1 } },
  { food: 'porridge', needs: { rice: 1, milk: 1 } },
  { food: 'omelet', needs: { egg: 2, milk: 1 } },
  { food: 'grilled', needs: { fish: 1, rice: 1 } },
  { food: 'sushi', needs: { rice: 1, fish: 1, seaweed: 1 } },
  { food: 'cake', needs: { flour: 1, egg: 1, strawberry: 2 } },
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
  { id: 'cozinha', name: 'COZINHA' },
];

// Tempo real (ms): quando plantas ficam com sede e pets com fome
export const HOUSE_TIMERS = {
  plantThirsty: 20 * 3600e3,
  plantGrowEvery: 4 * 3600e3,   // regar de novo depois desse tempo faz crescer
  petHungry: 12 * 3600e3,
};

export const HOUSE_CELLS = 24;   // largura da casa em células de 16 px

// Casa inicial de quem começa o jogo
export const STARTER_HOUSE = {
  wallpaper: 'plain',
  wallpapers: ['plain'],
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
};
export const STARTER_PANTRY = { ingredients: { rice: 2, seaweed: 2 }, foods: {} };

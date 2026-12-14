// Fonte bitmap 3x5, maiúsculas, com acentos do português. Textos são cacheados.
const G = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
  E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101',
  I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
  Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111',
  0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111', 7: '111001010010010',
  8: '111101111101111', 9: '111101111001110',
  '!': '010010010000010', '?': '110001010000010', '.': '000000000000010', ',': '000000000010100',
  ':': '000010000010000', '-': '000000111000000', '+': '000010111010000', '/': '001001010100100',
  '(': '010100100100010', ')': '010001001001010', '>': '100010001010100', '<': '001010100010001',
  "'": '010010000000000', '=': '000111000111000', '%': '101001010100101', ' ': '000000000000000',
};
const MARKS = {
  acute: [[1, -1], [2, -2]], grave: [[1, -1], [0, -2]], circ: [[0, -1], [1, -2], [2, -1]],
  tilde: [[0, -1], [1, -2], [2, -1], [1, -1]], ced: [[1, 5], [0, 6]],
};
const ACC = {
  'Á': ['A', 'acute'], 'À': ['A', 'grave'], 'Â': ['A', 'circ'], 'Ã': ['A', 'tilde'],
  'É': ['E', 'acute'], 'Ê': ['E', 'circ'], 'Í': ['I', 'acute'], 'Ó': ['O', 'acute'],
  'Ô': ['O', 'circ'], 'Õ': ['O', 'tilde'], 'Ú': ['U', 'acute'], 'Ç': ['C', 'ced'],
};

const cache = new Map();

function render(text, color, scale, shadow) {
  const chars = [...text.toUpperCase()];
  const w = Math.max(1, chars.length * 4 - 1) * scale + (shadow ? scale : 0);
  const h = 9 * scale + (shadow ? scale : 0);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const paint = (col, off) => {
    g.fillStyle = col;
    chars.forEach((ch, i) => {
      let base = ch, mark = null;
      if (ACC[ch]) [base, mark] = ACC[ch];
      const bits = G[base] ?? G['?'];
      const ox = i * 4;
      for (let j = 0; j < 15; j++) if (bits[j] === '1') g.fillRect((ox + j % 3) * scale + off, ((j / 3 | 0) + 2) * scale + off, scale, scale);
      if (mark) for (const [mx, my] of MARKS[mark]) g.fillRect((ox + mx) * scale + off, (my + 2) * scale + off, scale, scale);
    });
  };
  if (shadow) paint(shadow, scale);
  paint(color, 0);
  return c;
}

export function textWidth(text, scale = 1) { return Math.max(1, [...text].length * 4 - 1) * scale; }

// y é o topo das letras (acentos ficam 2px acima)
export function drawText(ctx, text, x, y, { color = '#fff', scale = 1, align = 'left', shadow = '#2a2140' } = {}) {
  const key = `${text}|${color}|${scale}|${shadow}`;
  let img = cache.get(key);
  if (!img) {
    if (cache.size > 300) cache.clear();
    img = render(text, color, scale, shadow);
    cache.set(key, img);
  }
  let dx = x;
  if (align === 'center') dx = x - textWidth(text, scale) / 2;
  else if (align === 'right') dx = x - textWidth(text, scale);
  ctx.drawImage(img, Math.round(dx), Math.round(y - 2 * scale));
}

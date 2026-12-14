// Ferramentas de pixel art procedural: desenha num grid, contorna automaticamente,
// e "assa" o resultado num canvas pequeno (gerado UMA vez e reutilizado).

export function makeSprite(w, h, draw, outline = '#2a2140') {
  const grid = new Array(w * h).fill(null);
  const api = {
    w, h,
    px(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) grid[y * w + x] = c; },
    rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) api.px(x + i, y + j, c); },
    get(x, y) { return x >= 0 && y >= 0 && x < w && y < h ? grid[y * w + x] : null; },
    ellipse(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) api.px(x, y, c);
        }
    },
  };
  draw(api);
  const out = grid.slice();
  if (outline) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (grid[y * w + x]) continue;
      if (api.get(x - 1, y) || api.get(x + 1, y) || api.get(x, y - 1) || api.get(x, y + 1)) out[y * w + x] = outline;
    }
  }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  for (let i = 0; i < out.length; i++) {
    if (!out[i]) continue;
    g.fillStyle = out[i];
    g.fillRect(i % w, (i / w) | 0, 1, 1);
  }
  return c;
}

// Silhueta branca (flash de dano), gerada sob demanda e guardada.
const flashCache = new WeakMap();
export function flashOf(img) {
  let f = flashCache.get(img);
  if (!f) {
    f = document.createElement('canvas');
    f.width = img.width; f.height = img.height;
    const g = f.getContext('2d');
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#ffffff';
    g.fillRect(0, 0, f.width, f.height);
    flashCache.set(img, f);
  }
  return f;
}

// Desenha um sprite ancorado no centro-inferior, espelhando se facing = -1.
// ax = coluna do sprite que fica alinhada com x (padrão: centro).
export function drawSprite(ctx, img, x, y, facing = 1, flash = false, ax = img.width >> 1) {
  const src = flash ? flashOf(img) : img;
  x = Math.round(x); y = Math.round(y);
  if (facing < 0) {
    ctx.save();
    ctx.translate(x + 1, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(src, -ax, y - img.height);
    ctx.restore();
  } else {
    ctx.drawImage(src, x - ax, y - img.height);
  }
}

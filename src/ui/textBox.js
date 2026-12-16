// Caixinha de texto por cima do jogo (DOM), para copiar e colar o código do save.
let box = null;

export function openTextBox({ title, text = '', readOnly = false, hint = '', buttons = [] }) {
  closeTextBox();
  box = document.createElement('div');
  box.id = 'textbox';
  box.innerHTML = `<div class="tb"><h3></h3><p class="hint"></p><textarea spellcheck="false"></textarea><div class="row"></div><p class="msg"></p></div>`;
  box.querySelector('h3').textContent = title;
  box.querySelector('.hint').textContent = hint;
  const ta = box.querySelector('textarea');
  ta.value = text; ta.readOnly = readOnly;
  const msg = m => { box.querySelector('.msg').textContent = m; };
  for (const b of buttons) {
    const el = document.createElement('button');
    el.textContent = b.label;
    el.addEventListener('click', () => b.onClick({ text: ta.value, setText: v => { ta.value = v; }, msg, close: closeTextBox, ta }));
    box.querySelector('.row').appendChild(el);
  }
  // teclas digitadas aqui não vão para o jogo
  box.addEventListener('keydown', e => e.stopPropagation());
  box.addEventListener('keyup', e => e.stopPropagation());
  document.body.appendChild(box);
  if (readOnly) { ta.focus(); ta.select(); } else ta.focus();
  return { close: closeTextBox, msg };
}
export function closeTextBox() { box?.remove(); box = null; }
export const textBoxOpen = () => !!box;

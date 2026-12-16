// CONFIGURAÇÕES: volumes por tipo de som, mapear controles (com 3 presets) e tela/toque.
import { VIEW_W, VIEW_H } from '../config.js';
import { input, keyName, padName } from '../core/input.js';
import { scenes } from '../core/scenes.js';
import { settings, VOLUME_KEYS } from '../core/settings.js';
import { sfx, playMusic } from '../core/audio.js';
import { setTouchGameplay, applyTouchStyle } from '../core/touch.js';
import { display, setLandscapeMode, isTouchDevice } from '../core/renderer.js';
import { drawText } from '../gfx/font.js';
import { drawBackground } from '../gfx/tiles.js';
import { BackButton, panel } from '../ui/menu.js';
import { SCN } from './registry.js';
import { openTextBox, closeTextBox, textBoxOpen } from '../ui/textBox.js';
import { save } from '../core/save.js';
import { backupInfo, writeBackup, isNative } from '../core/backup.js';

const TABS = ['ÁUDIO', 'CONTROLES', 'TELA', 'DADOS'];
const BIND_ACTIONS = [
  ['jump', 'PULAR'], ['attack', 'ATACAR'], ['special', 'MAGIA'], ['dash', 'DASH'], ['item', 'COMER'],
  ['charge', 'CARGA (BOTÃO)'], ['pause', 'PAUSA'], ['left', 'ESQUERDA'], ['right', 'DIREITA'], ['up', 'CIMA'], ['down', 'BAIXO'], ['confirm', 'CONFIRMAR'], ['back', 'VOLTAR'],
];
const PREVIEW = { master: 'confirm', music: null, combat: 'hit', pickup: 'coin', ui: 'move', house: 'meow' };
const SIZES = ['PEQUENO', 'MÉDIO', 'GRANDE'];
const ROW_H = 13, LIST_Y = 40, VISIBLE = 9;

export class SettingsScene {
  constructor() {
    this.t = 0; this.tab = 0; this.row = 0; this.top = 0;
    this.device = input.device === 'gamepad' ? 'pad' : 'keys';
    this.msg = ''; this.msgT = 0;
    this.capturing = null;
    this.presetPick = null;     // { slot, choice }
  }
  enter() {
    setTouchGameplay(false); this.back = new BackButton(); playMusic('title');
    // "modo deitado" precisa agir dentro do toque (tela cheia)
    input.immediateTap = (x, y) => {
      const r = this.rows()[this.row];
      if (this.tab !== 2) return false;
      const i = this.rowAt(y);
      if (i < 0 || this.rows()[i]?.id !== 'land') return false;
      this.row = i; setLandscapeMode(!display.landscape); sfx('confirm');
      void r;
      return true;
    };
  }
  exit() { input.immediateTap = null; input.capture = null; closeTextBox(); }
  say(m) { this.msg = m; this.msgT = 120; }

  rows() {
    if (this.tab === 0) return VOLUME_KEYS.map(v => ({ id: v.id, type: 'slider', name: v.name, get: () => settings.data.volume[v.id], set: n => { settings.setVolume(v.id, n); if (PREVIEW[v.id]) sfx(PREVIEW[v.id]); }, max: 10 }));
    if (this.tab === 1) return [
      { id: 'device', type: 'choice', name: 'MAPEAR PARA', value: () => (this.device === 'keys' ? 'TECLADO' : 'CONTROLE'), act: () => { this.device = this.device === 'keys' ? 'pad' : 'keys'; } },
      ...BIND_ACTIONS.map(([a, n]) => ({ id: a, type: 'bind', name: n, value: () => (input.bindings[this.device][a] || []).map(v => (this.device === 'keys' ? keyName(v) : padName(v))).join(' / ') || '-', act: () => this.startCapture(a, n) })),
      ...[0, 1, 2].map(i => ({ id: 'preset' + i, type: 'action', name: `PRESET ${i + 1}`, value: () => (settings.data.presets[i] ? 'SALVO' : 'VAZIO'), act: () => this.openPreset(i) })),
      { id: 'reset', type: 'action', name: 'RESTAURAR PADRÃO', value: () => '', act: () => { input.resetBindings(); this.say('CONTROLES PADRÃO RESTAURADOS'); } },
    ];
    if (this.tab === 3) return [
      { id: 'export', type: 'action', name: 'EXPORTAR PROGRESSO', value: () => 'GERAR CÓDIGO', act: () => this.exportSave() },
      { id: 'import', type: 'action', name: 'IMPORTAR PROGRESSO', value: () => 'CÓDIGO OU ARQUIVO', act: () => this.importSave() },
      ...(isNative() ? [{ id: 'backup', type: 'action', name: 'BACKUP AUTOMÁTICO', value: () => (backupInfo.error ? 'ERRO' : backupInfo.last ? 'ATIVO' : 'AGUARDANDO'), act: () => this.backupNow() }] : []),
    ];
    return [
      { id: 'land', type: 'choice', name: 'TELA DEITADA', value: () => (display.landscape ? 'SIM' : 'NÃO'), act: () => setLandscapeMode(!display.landscape) },
      { id: 'size', type: 'slider', name: 'BOTÕES DE TOQUE', get: () => settings.data.touch.size, set: n => { settings.data.touch.size = n; settings.save(); applyTouchStyle(); }, max: 2, labels: SIZES },
      { id: 'alpha', type: 'slider', name: 'OPACIDADE DOS BOTÕES', get: () => settings.data.touch.alpha, set: n => { settings.data.touch.alpha = Math.max(2, n); settings.save(); applyTouchStyle(); }, max: 10 },
    ];
  }
  rowAt(y) { const i = Math.floor((y - LIST_Y) / ROW_H); return y >= LIST_Y && i >= 0 && i < VISIBLE ? i + this.top : -1; }

  startCapture(action, name) {
    if (input.device === 'touch' && !isTouchDevice()) void 0;
    this.capturing = name;
    input.capture = (dev, value) => {
      if (dev === 'keys' && value === 'Escape') { this.capturing = null; this.say('CANCELADO'); return; }
      if (dev !== this.device) { this.capturing = null; this.say(dev === 'keys' ? 'ISSO FOI UMA TECLA: MUDE PARA TECLADO' : 'ISSO FOI O CONTROLE: MUDE PARA CONTROLE'); return; }
      input.bind(dev, action, value);
      this.capturing = null; sfx('confirm');
      this.say(`${name}: ${dev === 'keys' ? keyName(value) : padName(value)}`);
    };
  }
  openPreset(i) { this.presetPick = { slot: i, choice: settings.data.presets[i] ? 0 : 1 }; }

  update() {
    this.t++;
    if (this.msgT > 0) this.msgT--;
    if (this.capturing) return;                 // esperando a tecla/botão
    if (this.presetPick) return this.updatePreset();
    if (this.back.hit(input) || input.pressed.back) { scenes.go(SCN.mainMenu); return; }
    const rows = this.rows();
    // toques: abas, linhas, - e +
    const tap = input.consumeTap();
    if (tap) {
      if (tap.y >= 22 && tap.y < 36) { const k = Math.floor((tap.x - 34) / 64); if (k >= 0 && k < TABS.length) { this.setTab(k); return; } }
      const i = this.rowAt(tap.y);
      if (i >= 0 && i < rows.length) {
        this.row = i;
        const r = rows[i];
        if (r.type === 'slider') { if (tap.x >= 225) r.set(Math.min(r.max, r.get() + 1)); else if (tap.x >= 150) r.set(Math.max(0, r.get() - 1)); }
        else { sfx('confirm'); r.act(); }
      }
      return;
    }
    if (textBoxOpen()) return;
    if (input.pressed.special) { this.setTab((this.tab + 1) % TABS.length); return; }
    if (this.row < 0) {                         // foco nas abas
      if (input.pressed.left) this.setTab((this.tab + TABS.length - 1) % TABS.length);
      if (input.pressed.right) this.setTab((this.tab + 1) % TABS.length);
      if (input.pressed.down) { this.row = 0; sfx('move'); }
      return;
    }
    if (input.pressed.up) { this.row--; sfx('move'); }
    if (input.pressed.down) { this.row = Math.min(rows.length - 1, this.row + 1); sfx('move'); }
    if (this.row < 0) { this.top = 0; return; }
    if (this.row < this.top) this.top = this.row;
    if (this.row >= this.top + VISIBLE) this.top = this.row - VISIBLE + 1;
    const r = rows[this.row];
    if (r.type === 'slider') {
      if (input.pressed.left) r.set(Math.max(0, r.get() - 1));
      if (input.pressed.right) r.set(Math.min(r.max, r.get() + 1));
    } else if (input.pressed.confirm || input.pressed.attack) { sfx('confirm'); r.act(); }
    else if (r.type === 'choice' && (input.pressed.left || input.pressed.right)) r.act();
  }
  exportSave() {
    openTextBox({
      title: 'SEU PROGRESSO', readOnly: true, text: save.exportCode(),
      hint: 'Copie este código e guarde (no bloco de notas, no WhatsApp...). Para restaurar, use IMPORTAR PROGRESSO em qualquer versão do jogo.',
      buttons: [
        { label: 'COPIAR', onClick: async ({ text, msg, ta }) => { try { await navigator.clipboard.writeText(text); msg('Copiado!'); } catch { ta.select(); msg('Selecionei o código: use o copiar do celular.'); } } },
        { label: 'FECHAR', onClick: ({ close }) => close() },
      ],
    });
  }
  async backupNow() {
    const ok = await writeBackup();
    this.say(ok ? `BACKUP SALVO EM ${backupInfo.path.toUpperCase()}` : 'NÃO CONSEGUI SALVAR O BACKUP');
  }
  importSave() {
    openTextBox({
      title: 'IMPORTAR PROGRESSO',
      hint: 'Cole o código exportado ou toque em ARQUIVO e escolha merni-save.txt (Documentos > MERNI). Atenção: o progresso atual será substituído.',
      buttons: [
        { label: 'COLAR', onClick: async ({ setText, msg }) => { try { setText(await navigator.clipboard.readText()); } catch { msg('Toque e segure na caixa para colar.'); } } },
        { label: 'ARQUIVO', onClick: ({ setText, msg }) => {
          // escolher o arquivo merni-save.txt (na pasta Documentos/MERNI do celular)
          const inp = document.createElement('input');
          inp.type = 'file'; inp.accept = '.txt,text/plain';
          inp.onchange = async () => { const f = inp.files?.[0]; if (!f) return; setText(await f.text()); msg('Arquivo carregado. Agora toque em IMPORTAR.'); };
          inp.click();
        } },
        { label: 'IMPORTAR', onClick: ({ text, msg, close }) => {
          if (save.importCode(text)) { close(); this.say('PROGRESSO IMPORTADO!'); sfx('victory'); }
          else { msg('Código inválido. Confira se copiou ele inteiro.'); sfx('fail'); }
        } },
        { label: 'CANCELAR', onClick: ({ close }) => close() },
      ],
    });
  }
  setTab(k) { this.tab = k; this.row = 0; this.top = 0; sfx('move'); }

  updatePreset() {
    const p = this.presetPick;
    const tap = input.consumeTap();
    if (input.pressed.back || this.back.hit(input)) { this.presetPick = null; return; }
    if (input.pressed.left || input.pressed.right || input.pressed.up || input.pressed.down) { p.choice = 1 - p.choice; sfx('move'); }
    let go = input.pressed.confirm || input.pressed.attack;
    if (tap) { p.choice = tap.x < VIEW_W / 2 ? 0 : 1; go = true; }
    if (!go) return;
    if (p.choice === 0) {
      const pr = settings.data.presets[p.slot];
      if (!pr) { this.say('ESSE PRESET ESTÁ VAZIO'); sfx('fail'); }
      else { input.setBindings(pr); this.say(`PRESET ${p.slot + 1} CARREGADO`); sfx('confirm'); }
    } else {
      settings.data.presets[p.slot] = structuredClone(input.bindings); settings.save();
      this.say(`CONTROLES SALVOS NO PRESET ${p.slot + 1}`); sfx('confirm');
    }
    this.presetPick = null;
  }

  draw(ctx) {
    drawBackground(ctx, this.t * 0.2, 1);
    ctx.fillStyle = 'rgba(42,33,64,0.45)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    this.back.draw(ctx);
    drawText(ctx, 'CONFIGURAÇÕES', VIEW_W / 2 + 20, 6, { align: 'center', scale: 2, color: '#fff6d6' });
    TABS.forEach((n, i) => {
      const x = 34 + i * 64, on = i === this.tab;
      ctx.fillStyle = on ? '#ffb3c7' : this.row < 0 && on ? '#ffe28a' : '#4a3f6b'; ctx.fillRect(x, 22, 60, 13);
      if (this.row < 0 && on) { ctx.fillStyle = '#ffe28a'; ctx.fillRect(x, 34, 60, 1); }
      drawText(ctx, n, x + 30, 26, { align: 'center', color: on ? '#2a2140' : '#d6cdee', shadow: on ? null : '#2a2140' });
    });
    const rows = this.rows();
    if (this.tab === 1 && input.device === 'touch') drawText(ctx, 'NO TOQUE OS BOTÕES SÃO FIXOS: AJUSTE EM TELA', VIEW_W / 2, 160, { align: 'center', color: '#a99cc9' });
    rows.slice(this.top, this.top + VISIBLE).forEach((r, k) => {
      const i = k + this.top, y = LIST_Y + k * ROW_H, on = i === this.row;
      ctx.fillStyle = on ? 'rgba(255,179,199,0.9)' : 'rgba(74,63,107,0.85)'; ctx.fillRect(20, y, 280, ROW_H - 2);
      const col = on ? '#2a2140' : '#fff6d6';
      drawText(ctx, r.name, 26, y + 3, { color: col, shadow: null });
      if (r.type === 'slider') {
        drawText(ctx, '-', 160, y + 3, { color: col, shadow: null });
        drawText(ctx, '+', 290, y + 3, { color: col, shadow: null });
        if (r.labels) drawText(ctx, r.labels[r.get()], 225, y + 3, { align: 'center', color: col, shadow: null });
        else for (let s = 0; s < r.max; s++) { ctx.fillStyle = s < r.get() ? (on ? '#2a2140' : '#ffe28a') : (on ? '#e48aa6' : '#6a5a96'); ctx.fillRect(170 + s * 11, y + 3, 9, 5); }
      } else drawText(ctx, r.value(), 294, y + 3, { align: 'right', color: on ? '#2a2140' : '#ffe28a', shadow: null });
    });
    if (rows.length > this.top + VISIBLE) drawText(ctx, '...', VIEW_W / 2, LIST_Y + VISIBLE * ROW_H, { align: 'center', color: '#ffe28a' });
    const hint = this.msgT > 0 ? this.msg : input.device === 'touch' ? 'TOQUE NAS ABAS, NAS LINHAS E EM - / +'
      : `${input.label('special')}: TROCAR ABA   < >: AJUSTAR   ${input.label('confirm')}: ESCOLHER`;
    drawText(ctx, hint, VIEW_W / 2, 170, { align: 'center', color: this.msgT > 0 ? '#ffe28a' : '#d6cdee' });

    if (this.capturing) {
      ctx.fillStyle = 'rgba(42,33,64,0.85)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      panel(ctx, 50, 60, 220, 56);
      drawText(ctx, `NOVO BOTÃO PARA ${this.capturing}`, VIEW_W / 2, 70, { align: 'center', color: '#fff6d6' });
      drawText(ctx, this.device === 'keys' ? 'APERTE UMA TECLA (ESC CANCELA)' : 'APERTE UM BOTÃO DO CONTROLE', VIEW_W / 2, 86, { align: 'center', color: (this.t >> 4) & 1 ? '#ffe28a' : '#ffb3c7' });
    }
    if (this.presetPick) {
      const p = this.presetPick;
      ctx.fillStyle = 'rgba(42,33,64,0.8)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      panel(ctx, 60, 56, 200, 66);
      drawText(ctx, `PRESET ${p.slot + 1}`, VIEW_W / 2, 64, { align: 'center', color: '#fff6d6' });
      ['CARREGAR', 'SALVAR AQUI'].forEach((n, i) => {
        const x = 72 + i * 92, on = i === p.choice;
        ctx.fillStyle = on ? '#ffb3c7' : '#6a5a96'; ctx.fillRect(x, 84, 84, 16);
        drawText(ctx, n, x + 42, 89, { align: 'center', color: on ? '#2a2140' : '#fff6d6', shadow: null });
      });
    }
  }
}

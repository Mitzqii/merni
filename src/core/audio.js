// Som 100% sintetizado (Web Audio): nenhum arquivo de áudio, o jogo continua levinho.
// Cada som pertence a uma categoria com volume próprio nas configurações.
// Sem navegador (testes no Node) tudo vira "não faz nada".
import { settings } from './settings.js';

let ctx = null, master = null, noiseBuf = null;
const bus = {};
const CATS = ['music', 'combat', 'pickup', 'ui', 'house'];

export function audioReady() { return !!ctx; }

// Navegadores só liberam som depois de um toque/tecla: chamado no primeiro input.
export function audioUnlock() {
  if (typeof window === 'undefined') return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx) {
    ctx = new AC();
    master = ctx.createGain(); master.connect(ctx.destination);
    for (const c of CATS) { bus[c] = ctx.createGain(); bus[c].connect(master); }
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVolumes();
    settings.onChange(applyVolumes);
    if (pendingSong) playMusic(pendingSong);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}

export function applyVolumes() {
  if (!ctx) return;
  const v = settings.data.volume;
  master.gain.value = (v.master / 10) ** 2 * 0.6;
  for (const c of CATS) bus[c].gain.value = (v[c] / 10) ** 2 * (c === 'music' ? 0.45 : 1);
}

// ---------- blocos de som ----------
function tone(cat, { type = 'square', f0, f1 = f0, dur = 0.1, vol = 0.3, at = 0, attack = 0.005 }) {
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus[cat]);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(cat, { dur = 0.1, vol = 0.3, at = 0, freq = 2000, q = 1, type = 'bandpass' }) {
  const t = ctx.currentTime + at;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(bus[cat]);
  s.start(t); s.stop(t + dur + 0.02);
}
const arp = (cat, notes, step = 0.06, type = 'square', vol = 0.2) => notes.forEach((f, i) => tone(cat, { type, f0: f, dur: step * 1.6, vol, at: i * step }));

// ---------- catálogo de efeitos ----------
const SFX = {
  jump: () => tone('combat', { f0: 280, f1: 620, dur: 0.09, vol: 0.12 }),
  shoot: () => tone('combat', { f0: 920, f1: 420, dur: 0.07, vol: 0.12 }),
  slash: () => { noise('combat', { dur: 0.08, vol: 0.25, freq: 3200, q: 0.8 }); tone('combat', { type: 'triangle', f0: 260, f1: 140, dur: 0.07, vol: 0.15 }); },
  dash: () => noise('combat', { dur: 0.18, vol: 0.2, freq: 900, q: 0.6, type: 'lowpass' }),
  hit: () => { noise('combat', { dur: 0.06, vol: 0.3, freq: 1500 }); tone('combat', { f0: 180, f1: 90, dur: 0.08, vol: 0.18 }); },
  pop: () => { noise('combat', { dur: 0.22, vol: 0.3, freq: 700, type: 'lowpass' }); tone('combat', { type: 'triangle', f0: 600, f1: 1200, dur: 0.1, vol: 0.12, at: 0.03 }); },
  hurt: () => tone('combat', { f0: 420, f1: 110, dur: 0.22, vol: 0.2 }),
  blue: () => { tone('combat', { type: 'sine', f0: 300, f1: 900, dur: 0.25, vol: 0.2 }); tone('combat', { type: 'sine', f0: 450, f1: 1350, dur: 0.25, vol: 0.1, at: 0.03 }); },
  chargeFull: () => arp('combat', [1047, 1568], 0.05, 'square', 0.1),
  big: () => { noise('combat', { dur: 0.35, vol: 0.35, freq: 500, type: 'lowpass' }); tone('combat', { type: 'sawtooth', f0: 160, f1: 60, dur: 0.35, vol: 0.2 }); },
  spirit: () => arp('combat', [523, 659, 784, 1047], 0.05, 'triangle', 0.18),
  roar: () => { tone('combat', { type: 'sawtooth', f0: 140, f1: 55, dur: 0.6, vol: 0.25 }); noise('combat', { dur: 0.5, vol: 0.2, freq: 300, type: 'lowpass' }); },
  shield: () => tone('combat', { type: 'sine', f0: 1200, f1: 600, dur: 0.2, vol: 0.2 }),
  coin: () => { tone('pickup', { f0: 988, dur: 0.05, vol: 0.12 }); tone('pickup', { f0: 1319, dur: 0.12, vol: 0.12, at: 0.05 }); },
  heal: () => arp('pickup', [523, 659, 784], 0.07, 'triangle', 0.22),
  spell: () => arp('pickup', [523, 659, 784, 1047, 1319], 0.07, 'square', 0.12),
  chest: () => arp('pickup', [392, 523, 659, 784], 0.06, 'triangle', 0.2),
  spin: () => arp('pickup', [784, 988, 1319], 0.05, 'square', 0.1),
  move: () => tone('ui', { f0: 660, dur: 0.035, vol: 0.08 }),
  confirm: () => { tone('ui', { f0: 880, dur: 0.05, vol: 0.1 }); tone('ui', { f0: 1320, dur: 0.08, vol: 0.1, at: 0.05 }); },
  back: () => tone('ui', { f0: 520, f1: 330, dur: 0.08, vol: 0.1 }),
  pause: () => arp('ui', [784, 523], 0.06, 'square', 0.1),
  victory: () => arp('ui', [523, 659, 784, 1047, 784, 1047, 1319], 0.11, 'square', 0.14),
  defeat: () => arp('ui', [494, 440, 392, 330], 0.16, 'triangle', 0.18),
  pull: () => { arp('ui', [659, 784, 988, 1175, 1319, 1568], 0.05, 'triangle', 0.12); noise('ui', { dur: 0.4, vol: 0.06, freq: 6000 }); },
  pullRare: () => arp('ui', [523, 659, 784, 1047, 1319, 1568, 2093], 0.06, 'square', 0.12),
  pullGold: () => { arp('ui', [392, 523, 659, 784, 1047, 1319, 1568, 2093], 0.08, 'square', 0.13); tone('ui', { type: 'triangle', f0: 1047, dur: 1.2, vol: 0.12, at: 0.65 }); tone('ui', { type: 'triangle', f0: 1319, dur: 1.2, vol: 0.1, at: 0.65 }); tone('ui', { type: 'triangle', f0: 1568, dur: 1.2, vol: 0.1, at: 0.65 }); },
  meow: () => { tone('house', { type: 'triangle', f0: 620, f1: 900, dur: 0.12, vol: 0.18 }); tone('house', { type: 'triangle', f0: 900, f1: 560, dur: 0.2, vol: 0.16, at: 0.12 }); },
  water: () => { for (let i = 0; i < 4; i++) noise('house', { dur: 0.08, vol: 0.15, freq: 2500 + i * 400, at: i * 0.07 }); },
  sizzle: () => noise('house', { dur: 0.5, vol: 0.12, freq: 5000, q: 0.5 }),
  plop: () => tone('house', { type: 'sine', f0: 500, f1: 180, dur: 0.12, vol: 0.2 }),
  ding: () => { tone('house', { type: 'sine', f0: 1568, dur: 0.6, vol: 0.15 }); tone('house', { type: 'sine', f0: 2093, dur: 0.6, vol: 0.08, at: 0.02 }); },
  bubble: () => { for (let i = 0; i < 3; i++) tone('house', { type: 'sine', f0: 700 + i * 200, f1: 1400 + i * 200, dur: 0.06, vol: 0.12, at: i * 0.09 }); },
  place: () => { noise('house', { dur: 0.06, vol: 0.2, freq: 400, type: 'lowpass' }); tone('house', { type: 'triangle', f0: 220, dur: 0.06, vol: 0.12 }); },
  fail: () => tone('ui', { f0: 200, f1: 160, dur: 0.18, vol: 0.12 }),
};
export const SFX_NAMES = Object.keys(SFX);

const lastPlayed = {};
export function sfx(name) {
  if (!ctx || ctx.state !== 'running' || !SFX[name]) return;
  const now = ctx.currentTime;
  if (lastPlayed[name] && now - lastPlayed[name] < 0.03) return;   // evita empilhar o mesmo som no mesmo instante
  lastPlayed[name] = now;
  try { SFX[name](); } catch { /* nunca derruba o jogo por causa de som */ }
}

// ---------- músicas (chiptune gerado por acordes) ----------
const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const freq = (n, o) => 440 * 2 ** ((NOTE[n] + (o - 4) * 12 - 9) / 12);
// acorde: [fundamental, terça, quinta] como nomes de nota
const CH = {
  C: ['C', 'E', 'G'], Am: ['A', 'C', 'E'], F: ['F', 'A', 'C'], G: ['G', 'B', 'D'], Em: ['E', 'G', 'B'], Dm: ['D', 'F', 'A'],
  Cm: ['C', 'D#', 'G'], 'G#': ['G#', 'C', 'D#'], 'A#': ['A#', 'D', 'F'], Fm: ['F', 'G#', 'C'], Bb: ['A#', 'D', 'F'], Gm: ['G', 'A#', 'D'], D: ['D', 'F#', 'A'], Bm: ['B', 'D', 'F#'],
};
// melodias: índices nas notas do acorde (0-2, 3 = oitava acima da fundamental), '.' = silêncio
const SONGS = {
  title: { bpm: 96, chords: ['C', 'Am', 'F', 'G'], lead: '0 . 2 . 3 . 2 1 . 1 2 . 0 . . .|2 . 3 . 2 . 1 . 0 . 1 2 1 . . .', wave: 'triangle', drums: 'k . h . s . h . k . h k s . h .', arp: true },
  mission: { bpm: 132, chords: ['C', 'G', 'Am', 'F'], lead: '0 0 2 . 3 . 2 0 . 1 2 . 1 . 0 .|3 . 2 1 2 . 0 . 1 1 2 3 2 . . .', wave: 'square', drums: 'k . h h s . h . k k h . s . h h', bass8: true },
  boss: { bpm: 152, chords: ['Am', 'F', 'G', 'Em'], lead: '0 . 0 2 3 . 2 . 1 . 1 2 0 . . .|3 3 2 . 3 . 2 1 0 . 2 . 1 . 0 .', wave: 'square', drums: 'k h s h k k s h k h s h k k s s', bass8: true },
  house: { bpm: 84, chords: ['F', 'C', 'Dm', 'C'], lead: '2 . . 1 0 . . . 1 . 2 . 0 . . .|3 . 2 . 1 . 2 . 0 . . . . . . .', wave: 'triangle', drums: 'k . . . h . . . k . . . h . . .', arp: true },
  banner: { bpm: 118, chords: ['D', 'Bm', 'G', 'A'], lead: '3 . 2 . 1 2 3 . 2 . 1 . 0 . 1 .|0 1 2 3 . 3 2 . 1 . 2 . 3 . . .', wave: 'square', drums: 'k . h . s . h h k . h . s h h .', arp: true },
};
CH.A = ['A', 'C#', 'E'];

let current = null, pendingSong = null, timer = null, step = 0, nextTime = 0;
export function playMusic(id) {
  pendingSong = id;
  if (!ctx || current === id) return;
  stopMusic();
  current = id; step = 0; nextTime = ctx.currentTime + 0.05;
  timer = setInterval(schedule, 40);
}
export function stopMusic() { clearInterval(timer); timer = null; current = null; }
export const currentSong = () => current;

function schedule() {
  const s = SONGS[current];
  if (!s || !ctx) return;
  const stepDur = 60 / s.bpm / 4;
  const leads = s.lead.split('|').map(p => p.split(' '));
  const drums = s.drums.split(' ');
  while (nextTime < ctx.currentTime + 0.2) {
    const bar = Math.floor(step / 16) % s.chords.length, i = step % 16;
    const ch = CH[s.chords[bar]];
    const phrase = leads[Math.floor(step / 32) % leads.length];
    const at = nextTime - ctx.currentTime;
    const sym = phrase[i];
    if (sym && sym !== '.') {
      const k = Number(sym), name = ch[k % 3], oct = k === 3 ? 6 : 5;
      tone('music', { type: s.wave, f0: freq(name, oct), dur: stepDur * 1.8, vol: 0.09, at });
    }
    if (i % (s.bass8 ? 4 : 8) === 0) tone('music', { type: 'triangle', f0: freq(ch[0], 2), dur: stepDur * (s.bass8 ? 3.5 : 7), vol: 0.22, at });
    if (s.arp && i % 2 === 1) tone('music', { type: 'sine', f0: freq(ch[(i >> 1) % 3], 4), dur: stepDur * 1.2, vol: 0.035, at });
    const d = drums[i];
    if (d === 'k') tone('music', { type: 'sine', f0: 140, f1: 45, dur: 0.12, vol: 0.35, at });
    if (d === 's') noise('music', { dur: 0.09, vol: 0.12, freq: 1800, at });
    if (d === 'h') noise('music', { dur: 0.03, vol: 0.05, freq: 8000, at });
    nextTime += stepDur;
    step++;
  }
}

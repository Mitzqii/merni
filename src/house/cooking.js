// Minigame de cozinha: cada receita tem 2 ou 3 etapas (cortar, mexer, esquentar).
// Sem DOM: a cena só passa "apertou" e "está segurando" a cada frame.
export const STEP_INFO = {
  cut: { name: 'CORTAR', hint: 'APERTE QUANDO A FACA ESTIVER NO VERDE' },
  mash: { name: 'MEXER', hint: 'APERTE O MAIS RÁPIDO QUE PUDER!' },
  heat: { name: 'ESQUENTAR', hint: 'SEGURE E SOLTE NA FAIXA DOURADA' },
};
export const MASH = { frames: 150, good: 7, great: 12 };
export const HEAT = { rise: 0.011, lo: 0.66, hi: 0.86, okLo: 0.52, okHi: 0.95 };
const FEEDBACK = 45;

export class CookingGame {
  constructor(recipe, rng = Math.random) {
    this.recipe = recipe; this.rng = rng;
    this.steps = recipe.steps || ['cut', 'mash'];
    this.i = 0; this.scores = []; this.done = false;
    this.startStep();
  }
  get type() { return this.steps[this.i]; }
  startStep() {
    this.t = 0; this.fb = 0; this.label = '';
    this.center = 0.3 + this.rng() * 0.4; this.zone = 0.16; this.perfect = 0.05; this.speed = 0.045 + this.rng() * 0.02;
    this.count = 0; this.level = 0; this.wasHeld = false;
  }
  get needle() { return (1 - Math.cos(this.t * this.speed)) / 2; }
  finish(score) {
    this.scores.push(score);
    this.label = score === 2 ? 'PERFEITO!' : score === 1 ? 'BOM!' : this.type === 'heat' && this.level >= HEAT.okHi ? 'QUEIMOU UM POUCO...' : 'ERROU...';
    this.fb = FEEDBACK;
  }
  // press: apertou neste frame; held: está segurando
  update(press, held) {
    if (this.done) return;
    if (this.fb > 0) {                         // mostrando o resultado da etapa
      if (--this.fb === 0) { this.i++; if (this.i >= this.steps.length) this.done = true; else this.startStep(); }
      return;
    }
    this.t++;
    if (this.type === 'cut') {
      if (press) { const d = Math.abs(this.needle - this.center); this.finish(d <= this.perfect ? 2 : d <= this.zone / 2 ? 1 : 0); }
      else if (this.t > 480) this.finish(0);      // esqueceu? a receita segue
    } else if (this.type === 'mash') {
      if (press) this.count++;
      if (this.t >= MASH.frames) this.finish(this.count >= MASH.great ? 2 : this.count >= MASH.good ? 1 : 0);
    } else {
      if (held) this.level = Math.min(1, this.level + HEAT.rise);
      const released = this.wasHeld && !held;
      this.wasHeld = held;
      const L = this.level;
      if (!held && L === 0 && this.t > 300) return this.finish(0);
      if (L >= 1 || (released && L > 0.05)) this.finish(L >= HEAT.lo && L <= HEAT.hi ? 2 : L >= HEAT.okLo && L < HEAT.okHi ? 1 : 0);
    }
  }
  get ratio() { return this.scores.reduce((a, b) => a + b, 0) / (2 * this.steps.length); }
  get rating() { const r = this.ratio; return r >= 0.8 ? 'PERFEITO' : r >= 0.4 ? 'BOM' : 'QUASE QUEIMOU'; }
  get stars() { const r = this.ratio; return r >= 0.8 ? 3 : r >= 0.4 ? 2 : 1; }
  get portions() { return this.ratio >= 0.8 ? 2 : 1; }   // capricho rende porção dupla
}

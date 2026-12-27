'use strict';
// Tous les sons sont synthétisés : aucun fichier audio à charger.
const Sons = {
  ctx: null, actif: true, sortie: null,
  demarre() {
    if (!this.ctx) try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.sortie = this.ctx.createGain(); this.sortie.gain.value = .5; this.sortie.connect(this.ctx.destination);
      const n = this.ctx.sampleRate * .4, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.souffle = b;
    } catch (e) { this.ctx = null; }
    if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  },
  note(f1, f2, duree, vol = .3, type = 'sine', retard = 0) {
    if (!this.ctx || !this.actif || vol < .01) return;
    const t = this.ctx.currentTime + retard, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + duree);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + duree);
    o.connect(g).connect(this.sortie); o.start(t); o.stop(t + duree + .02);
  },
  bruit(freq, duree, vol = .3) {
    if (!this.ctx || !this.actif || vol < .01) return;
    const t = this.ctx.currentTime, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.souffle; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(90, t + duree);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + duree);
    s.connect(f).connect(g).connect(this.sortie); s.start(t); s.stop(t + duree);
  },
  joue(nom, v = 1) {
    switch (nom) {
      case 'bulles': this.note(520 + Math.random() * 120, 1050, .09, .16 * v); break;
      case 'spores': this.bruit(2600, .22, .35 * v); this.note(260, 90, .16, .2 * v, 'triangle'); break;
      case 'tartes': this.note(170, 420, .2, .3 * v, 'triangle'); break;
      case 'arc': this.note(1300, 320, .22, .22 * v, 'triangle'); break;
      case 'splash': this.bruit(1300, .38, .5 * v); this.note(150, 50, .3, .35 * v); break;
      case 'touche': this.note(900, 1500, .07, .2 * v, 'square'); break;
      case 'aie': this.note(330, 170, .16, .3, 'sawtooth'); break;
      case 'choc': this.note(230, 110, .12, .28 * v, 'triangle'); this.bruit(700, .08, .16 * v); break;
      case 'boing': this.note(130, 620, .32, .4 * v, 'triangle'); break;
      case 'saut': this.note(260, 480, .12, .14); break;
      case 'pose': this.note(210, 130, .1, .35, 'square'); this.bruit(900, .1, .2); break;
      case 'casse': this.bruit(1700, .25, .3 * v); break;
      case 'coffre': [523, 659, 784, 1047].forEach((f, i) => this.note(f, f, .2, .2 * v, 'triangle', i * .07)); break;
      case 'dodo': [700, 560, 420].forEach((f, i) => this.note(f, f * 1.1, .14, .22 * v, 'sine', i * .09)); break;
      case 'zone': [392, 330].forEach((f, i) => this.note(f, f, .3, .22, 'triangle', i * .22)); break;
      case 'gagne': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.note(f, f, .3, .28, 'triangle', i * .13)); break;
      case 'perdu': [440, 392, 349, 294].forEach((f, i) => this.note(f, f, .3, .22, 'triangle', i * .18)); break;
    }
  }
};

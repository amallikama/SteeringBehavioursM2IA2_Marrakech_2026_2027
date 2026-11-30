// Son du jeu, entièrement généré par la Web Audio API (aucun fichier : pas de question de licence).
// Effets : aboiement, bêlements (plus aigus pour les agneaux), hurlement du loup, eau de la rivière,
// cloche de l’église, vent. Ambiances : oiseaux (printemps), grillons (été), pluie et vent (automne),
// tempête (hiver). Musique : thème calme par saison, tendu pendant une chasse ; jingles de victoire et de
// défaite. Son spatialisé : volume et panoramique selon la position de la source par rapport à la caméra.
// Le contexte audio démarre au premier clic (règle des navigateurs).
const SCALES = { spring: [0, 2, 4, 7, 9], summer: [0, 2, 4, 5, 7, 9], autumn: [0, 2, 3, 7, 8], winter: [0, 3, 5, 7, 10] };
const ROOT = { spring: 293.7, summer: 261.6, autumn: 220, winter: 196 };

export class Audio3D {
  constructor() {
    this.ctx = null;
    this.settings = { master: 0.8, music: 0.5, effects: 0.8, muted: false };
    this.season = 'spring';
    this.tension = 0;
    this.listener = { x: 0, z: 0, yaw: 0 };
    this.nextNote = 0; this.nextBell = 30; this.nextAmb = 0;
  }

  // Premier geste de l’utilisateur : création du graphe audio.
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    const ctx = this.ctx = new C();
    this.master = ctx.createGain(); this.master.connect(ctx.destination);
    this.musicBus = ctx.createGain(); this.musicBus.connect(this.master);
    this.fxBus = ctx.createGain(); this.fxBus.connect(this.master);
    this.noise = this.noiseBuffer();
    // Boucles continues : rivière (bruit filtré), vent (bruit en bande), pluie.
    this.river = this.loop(800, 'lowpass', 0); this.wind = this.loop(500, 'bandpass', 0); this.rain = this.loop(3000, 'highpass', 0);
    // Vrai aboiement : enregistrement (« dog tripple bark », crazymonke9, Freesound, CC BY 4.0). En cas
    // d’échec du chargement, l’aboiement synthétisé sert de secours.
    fetch('assets/sons/aboiement.wav').then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(buf => { this.barkBuffer = buf; }).catch(() => {});
    this.apply();
  }

  apply() {
    if (!this.ctx) return;
    const s = this.settings, t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(s.muted ? 0 : s.master, t, 0.05);
    this.musicBus.gain.setTargetAtTime(s.music * 0.5, t, 0.05);
    this.fxBus.gain.setTargetAtTime(s.effects, t, 0.05);
  }
  set(key, value) { this.settings[key] = value; this.apply(); }

  noiseBuffer() {
    const b = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3 + w * 0.15; }
    return b;
  }
  loop(freq, type, gain) {
    const src = this.ctx.createBufferSource(); src.buffer = this.noise; src.loop = true;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = gain;
    const pan = this.ctx.createStereoPanner();
    src.connect(f).connect(g).connect(pan).connect(this.fxBus); src.start();
    return { g, f, pan };
  }

  // Panoramique et volume d’une source (x, z en mètres) selon la caméra.
  spatial(x, z) {
    if (x === undefined) return { pan: 0, gain: 1 };
    const dx = x - this.listener.x, dz = z - this.listener.z, d = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz) - this.listener.yaw;
    return { pan: Math.max(-1, Math.min(1, Math.sin(angle))), gain: 1 / (1 + d / 12) };
  }
  out(x, z, volume = 1) {
    const s = this.spatial(x, z), g = this.ctx.createGain(), p = this.ctx.createStereoPanner();
    g.gain.value = volume * s.gain; p.pan.value = s.pan; g.connect(p).connect(this.fxBus);
    return g;
  }
  osc(type, freq, t0, dur, dest, env = [0.01, 0.6]) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(env[1], t0 + env[0]); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(dest); o.start(t0); o.stop(t0 + dur + 0.05);
    return o;
  }

  bark(x, z) {
    if (!this.ctx) return;
    if (this.barkBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.barkBuffer; src.playbackRate.value = 0.95 + Math.random() * 0.1;
      src.connect(this.out(x, z, 1)); src.start();
      return;
    }
    const t = this.ctx.currentTime, dest = this.out(x, z, 0.9);
    for (const k of [0, 0.16]) {
      const o = this.osc('sawtooth', 420, t + k, 0.14, dest, [0.005, 0.5]);
      o.frequency.exponentialRampToValueAtTime(180, t + k + 0.13);
      const n = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
      n.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = 900; g.gain.setValueAtTime(0.6, t + k); g.gain.exponentialRampToValueAtTime(0.001, t + k + 0.12);
      n.connect(f).connect(g).connect(dest); n.start(t + k, Math.random()); n.stop(t + k + 0.15);
    }
  }
  bleat(x, z, lamb = false) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, dest = this.out(x, z, 0.35), base = lamb ? 620 : 330 + Math.random() * 60;
    const o = this.osc('sawtooth', base, t, 0.65, dest, [0.05, 0.4]);
    const lfo = this.ctx.createOscillator(), lg = this.ctx.createGain();
    lfo.frequency.value = 13; lg.gain.value = base * 0.06; lfo.connect(lg).connect(o.frequency); lfo.start(t); lfo.stop(t + 0.7);
    o.frequency.linearRampToValueAtTime(base * 0.9, t + 0.6);
  }
  howl(x, z) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, dest = this.out(x, z, 0.5);
    const o = this.osc('sine', 300, t, 2.4, dest, [0.4, 0.5]);
    o.frequency.linearRampToValueAtTime(560, t + 0.7); o.frequency.linearRampToValueAtTime(420, t + 2.2);
  }
  bell(x, z) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, dest = this.out(x, z, 0.5);
    for (const [r, a] of [[1, 0.5], [2.4, 0.25], [3.0, 0.15], [4.2, 0.1]]) this.osc('sine', 392 * r, t, 3.5, dest, [0.005, a]);
  }
  jingle(win) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, notes = win ? [523, 659, 784, 1046] : [392, 349, 311, 262];
    notes.forEach((f, i) => this.osc('triangle', f, t + i * 0.18, 0.5, this.musicBus, [0.01, 0.5]));
  }
  setSeason(key) { this.season = key; }

  // Chaque image : position d’écoute, boucles (rivière, vent, pluie), ambiance, musique.
  update(dt, listener, ctx) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    this.listener = listener;
    const t = this.ctx.currentTime, s = this.season;
    // Rivière : volume selon la distance au bras ouest (z ≈ 44,8 m) ou à la rivière de l’est (x ≈ 89 m).
    const dRiver = Math.min(Math.abs(listener.z - 44.8), Math.abs(listener.x - 89));
    this.river.g.gain.setTargetAtTime(s === 'winter' ? 0.03 : 0.5 / (1 + dRiver / 6), t, 0.3);
    this.wind.g.gain.setTargetAtTime(s === 'winter' ? 0.6 : s === 'autumn' ? 0.35 : 0.08, t, 0.5);
    this.wind.f.frequency.setTargetAtTime(400 + 250 * Math.sin(t * 0.3), t, 0.5);
    this.rain.g.gain.setTargetAtTime(s === 'autumn' ? 0.22 : 0, t, 0.5);
    this.tension += ((ctx.hunting ? 1 : 0) - this.tension) * Math.min(1, dt * 0.8);
    // Ambiance : oiseaux (printemps), grillons (été).
    this.nextAmb -= dt;
    if (this.nextAmb <= 0) {
      this.nextAmb = 0.4 + Math.random() * 1.6;
      if (s === 'spring') { const o = this.osc('sine', 2400 + Math.random() * 1500, t, 0.18, this.fxBus, [0.01, 0.05]); o.frequency.exponentialRampToValueAtTime(3800, t + 0.12); }
      if (s === 'summer') for (let k = 0; k < 4; k++) this.osc('square', 4300, t + k * 0.05, 0.03, this.fxBus, [0.002, 0.012]);
    }
    // Cloche de l’église de temps en temps.
    this.nextBell -= dt;
    if (this.nextBell <= 0) { this.nextBell = 70 + Math.random() * 50; if (ctx.church) this.bell(ctx.church.x, ctx.church.z); }
    // Musique : une note de la gamme de la saison ; plus rapide et plus grave pendant une chasse.
    this.nextNote -= dt;
    if (this.nextNote <= 0) {
      const tense = this.tension > 0.5, scale = tense ? [0, 1, 3, 6, 7] : SCALES[s], root = ROOT[s] * (tense ? 0.5 : 1);
      const f = root * Math.pow(2, scale[Math.floor(Math.random() * scale.length)] / 12) * (Math.random() < 0.3 ? 2 : 1);
      this.osc(tense ? 'sawtooth' : 'triangle', f, t, tense ? 0.35 : 1.6, this.musicBus, [tense ? 0.01 : 0.25, tense ? 0.12 : 0.22]);
      if (Math.random() < 0.25 || tense) this.osc('sine', root / 2, t, tense ? 0.4 : 2.5, this.musicBus, [0.3, 0.18]);
      this.nextNote = tense ? 0.22 : 0.7 + Math.random() * 0.6;
    }
  }
}

// Moteur audio : guitare (synthèse Karplus-Strong), basse, batterie, métronome.
// Tout est synthétisé dans le navigateur, aucun fichier son à télécharger.
import { TUNING, midiFreq, mod12, CHORDS } from './theory.js';

let ctx = null, master, comp, reverb, revSend, buses = {}, body = [];
const ksCache = new Map();

export function ensureCtx() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.2;
  master = ctx.createGain(); master.gain.value = 0.9;
  master.connect(comp); comp.connect(ctx.destination);
  // réverbe légère (réponse impulsionnelle générée)
  reverb = ctx.createConvolver();
  const len = ctx.sampleRate * 1.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  reverb.buffer = ir;
  revSend = ctx.createGain(); revSend.gain.value = 0.16;
  revSend.connect(reverb); reverb.connect(master);
  newBuses();
  return ctx;
}

// Les « bus » sont recréés à chaque arrêt : tout ce qui était déjà programmé devient muet immédiatement.
function newBuses() {
  const old = buses;
  buses = {};
  for (const b of ['guitar', 'bass', 'drums', 'click']) {
    buses[b] = ctx.createGain();
    buses[b].gain.value = currentVol[b] ?? 0.7;
  }
  // caisse de résonance de la guitare : bosses à ~100 Hz et ~210 Hz, aigus adoucis
  const f1 = ctx.createBiquadFilter(); f1.type = 'peaking'; f1.frequency.value = 105; f1.Q.value = 1.1;
  const f2 = ctx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 215; f2.Q.value = 1.3;
  const f3 = ctx.createBiquadFilter(); f3.type = 'peaking'; f3.frequency.value = 2600; f3.Q.value = 0.8;
  const f4 = ctx.createBiquadFilter(); f4.type = 'highshelf'; f4.frequency.value = 5000;
  body = [f1, f2, f3, f4];
  setBody(lastTimbre);
  const gIn = ctx.createGain();
  buses.guitarIn = gIn;
  gIn.connect(f1); f1.connect(f2); f2.connect(f3); f3.connect(f4); f4.connect(buses.guitar);
  for (const b of ['guitar', 'bass', 'drums', 'click']) {
    buses[b].connect(master);
    if (b !== 'click') buses[b].connect(revSend);
  }
  // coupe proprement les anciens bus
  for (const k in old) {
    try { old[k].gain.setTargetAtTime(0, ctx.currentTime, 0.015); } catch {}
    const node = old[k];
    setTimeout(() => { try { node.disconnect(); } catch {} }, 300);
  }
}
let lastTimbre = 'acoustic';
function setBody(timbre) {
  lastTimbre = timbre;
  if (!body.length) return;
  const B = {
    acoustic: [4, 3, -2, -5], nylon: [5, 3.5, -3, -9], strat: [0, 1, 1.5, -3], lespaul: [1, 2, 0, -7]
  }[timbre] || [3, 2, -2, -5];
  body.forEach((f, i) => f.gain.value = B[i]);
}

let currentVol = { guitar: 0.8, bass: 0.7, drums: 0.6, click: 0.5 };
export function setVolumes(v) {
  currentVol = Object.assign(currentVol, v);
  if (!ctx) return;
  for (const k of ['guitar', 'bass', 'drums', 'click']) buses[k].gain.value = currentVol[k] ?? 0.7;
}

// ---------------- Guitare : guide d'onde (Karplus-Strong amélioré)
// - délai fractionnaire : accordage exact sur tout le manche
// - excitation douce + position d'attaque (enlève les harmoniques « pincées » du clavecin)
// - amortissement dépendant de la hauteur (les graves tiennent plus longtemps)
const TIMBRE = {
  acoustic: { exc: 0.45, damp: 0.78, t60: 7, pick: 0.16, attack: 0.0015, dur: 3.2, lp: 7000, gain: 1.0 },
  nylon:    { exc: 0.22, damp: 0.6, t60: 5.5, pick: 0.22, attack: 0.004,  dur: 2.8, lp: 4200, gain: 1.25 },
  strat:    { exc: 0.5,  damp: 0.7,  t60: 8, pick: 0.12, attack: 0.0015, dur: 3.4, lp: 5600, gain: 0.95 },
  lespaul:  { exc: 0.38, damp: 0.55, t60: 9, pick: 0.2,  attack: 0.002,  dur: 3.6, lp: 3800, gain: 0.85, drive: true }
};
function ksBuffer(midi, timbre) {
  const key = midi + timbre;
  if (ksCache.has(key)) return ksCache.get(key);
  const T = TIMBRE[timbre];
  const sr = ctx.sampleRate, f = midiFreq(midi);
  const len = Math.floor(sr * T.dur);
  const buf = ctx.createBuffer(1, len, sr), out = buf.getChannelData(0);
  const P = sr / f;
  const E = Math.round(P);
  // excitation : une période de bruit filtré, puis filtre en peigne (position du médiator)
  const exc = new Float32Array(E);
  let lpE = 0;
  for (let i = 0; i < E; i++) { lpE += T.exc * ((Math.random() * 2 - 1) - lpE); exc[i] = lpE; }
  const pk = Math.max(1, Math.round(E * T.pick));
  const exc2 = new Float32Array(E);
  for (let i = 0; i < E; i++) exc2[i] = exc[i] - (i >= pk ? exc[i - pk] : 0) * 0.9;
  // retard total de la boucle = période ; on retire le retard des filtres
  const lpDelay = (1 - T.damp) / T.damp;
  const D = Math.max(2, P - 0.5 - lpDelay);
  // gain par aller-retour pour obtenir le temps de décroissance voulu (plus court dans l'aigu)
  const t60 = T.t60 * Math.pow(110 / f, 0.6);
  const g = Math.pow(10, -3 / (t60 * f));
  let lp = 0;
  for (let i = 0; i < len; i++) {
    const idx = i - D;
    let fb = 0;
    if (idx >= 1) {
      const i0 = Math.floor(idx), fr = idx - i0;
      const x0 = out[i0] * (1 - fr) + out[i0 + 1 < i ? i0 + 1 : i0] * fr;
      const x1 = out[i0 - 1] * (1 - fr) + out[i0] * fr;
      const avg = 0.5 * (x0 + x1);
      lp += T.damp * (avg - lp);
      fb = g * lp;
    }
    out[i] = (i < E ? exc2[i] : 0) + fb;
  }
  // attaque légèrement adoucie (doigt / médiator) et normalisation
  const A = Math.floor(sr * T.attack);
  for (let i = 0; i < A; i++) out[i] *= i / A;
  let mx = 0; for (let i = 0; i < Math.min(len, 6000); i++) mx = Math.max(mx, Math.abs(out[i]));
  if (mx > 0) for (let i = 0; i < len; i++) out[i] /= mx;
  ksCache.set(key, buf);
  return buf;
}
let driveCurve = null;
function getDrive() {
  if (driveCurve) return driveCurve;
  const n = 1024; driveCurve = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / n * 2 - 1; driveCurve[i] = Math.tanh(2.2 * x); }
  return driveCurve;
}

export function playNote(t, midi, { timbre = 'acoustic', vel = 0.7, dur = 1.5, muted = false } = {}) {
  ensureCtx();
  const T = TIMBRE[timbre];
  if (timbre !== lastTimbre) setBody(timbre);
  const src = ctx.createBufferSource();
  src.buffer = ksBuffer(midi, timbre);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = muted ? 1200 : T.lp;
  const g = ctx.createGain();
  const peak = vel * 0.32 * T.gain;
  g.gain.setValueAtTime(peak, t);
  const end = t + (muted ? 0.06 : dur);
  g.gain.setValueAtTime(peak, Math.max(t, end - 0.08));
  g.gain.exponentialRampToValueAtTime(0.0005, end);
  src.connect(lp);
  if (T.drive && !muted) { const ws = ctx.createWaveShaper(); ws.curve = getDrive(); lp.connect(ws); ws.connect(g); }
  else lp.connect(g);
  g.connect(buses.guitarIn);
  src.start(t); src.stop(end + 0.05);
}
function chuck(t, timbre) {
  const len = 0.05;
  const src = noiseSrc(len);
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = timbre === 'nylon' ? 900 : 1800; bp.Q.value = 0.9;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  src.connect(bp); bp.connect(g); g.connect(buses.guitarIn); src.start(t); src.stop(t + len);
}

// Joue un événement de rythmique (gratté, pincé…) à l'instant t
export function playGuitarEvent(t, ev, timbre, stepDur) {
  ensureCtx();
  if (ev.type === 'chuck') { chuck(t, timbre); ev.notes.forEach(n => {}); return; }
  const notes = ev.notes.filter(n => n.f !== 'x').map(n => ({ s: n.s, midi: TUNING[n.s] + n.f }));
  const order = ev.type === 'up' ? notes.sort((a, b) => b.s - a.s) : notes.sort((a, b) => a.s - b.s);
  const spread = ev.type === 'down' || ev.type === 'up' ? (timbre === 'nylon' ? 0.022 : 0.012) : 0;
  const vel = ev.type === 'up' ? 0.5 : ev.type === 'boogie' ? 0.8 : 0.7;
  const dur = ev.type === 'boogie' ? stepDur * 0.9 : Math.max(0.5, stepDur * 6);
  const hum = (Math.random() - 0.5) * 0.008;
  order.forEach((n, i) => playNote(t + hum + i * spread * (0.85 + Math.random() * 0.3), n.midi, { timbre, vel: vel * (1 - i * 0.03) * (0.9 + Math.random() * 0.2), dur }));
}

export function strumChord(frets, timbre = 'acoustic', t = null) {
  ensureCtx();
  t = t ?? ctx.currentTime + 0.02;
  frets.forEach((f, s) => { if (f >= 0) playNote(t + s * 0.03, TUNING[s] + f, { timbre, vel: 0.7, dur: 2.2 }); });
}
export function playMidiSeq(midis, timbre = 'acoustic', gap = 0.32) {
  ensureCtx();
  const t0 = ctx.currentTime + 0.05;
  midis.forEach((m, i) => playNote(t0 + i * gap, m, { timbre, vel: 0.7, dur: gap * 2 }));
}

// ---------------- Basse
function bassNote(t, midi, dur, vel = 0.8) {
  const f = midiFreq(midi);
  const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
  const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2;
  const g2 = ctx.createGain(); g2.gain.value = 0.18;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.5;
  lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(380, t + 0.18);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.55 * vel, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.32 * vel, t + 0.2);
  g.gain.setValueAtTime(0.32 * vel, t + Math.max(0.05, dur - 0.05));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(buses.bass);
  o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
}
// Lignes de basse par style, sur une grille de 16 doubles croches : [pas, intervalle, durée en pas]
// Intervalles : 0 = fondamentale, 7 = quinte, 12 = octave, 'A' = note d'approche vers l'accord suivant, 'W' = walking
const BASS = {
  pop:        [[0,0,6],[6,0,2],[8,0,4],[12,7,4]],
  rock:       [[0,0,2],[2,0,2],[4,0,2],[6,0,2],[8,0,2],[10,0,2],[12,0,2],[14,0,2]],
  blues:      [[0,0,3],[4,4,3],[8,7,3],[12,9,3]],
  funk:       [[0,0,1],[3,12,1],[6,0,1],[7,10,1],[10,0,2],[14,'A',2]],
  jazz:       'W',
  bossa:      [[0,0,6],[6,7,2],[8,7,6],[14,0,2]],
  neosoul:    [[0,0,5],[6,0,2],[10,7,3],[14,'A',2]],
  reggae:     [[2,0,3],[6,7,2],[8,0,4],[12,12,2],[14,7,2]],
  flamenco:   [[0,0,4],[6,7,2],[8,0,4],[12,7,4]],
  ballade:    [[0,0,8],[8,7,6],[14,'A',2]],
  fingerstyle:[[0,0,8],[8,7,8]],
  country:    [[0,0,4],[8,7,4]],
  gospel:     [[0,0,6],[6,0,2],[8,7,4],[12,12,2],[14,'A',2]],
  metal:      [[0,0,2],[2,0,2],[4,0,2],[6,0,2],[8,0,2],[10,0,2],[12,0,2],[14,0,2]],
  punk:       [[0,0,2],[2,0,2],[4,0,2],[6,0,2],[8,0,2],[10,0,2],[12,0,2],[14,0,2]],
  manouche:   'W',
  celtic:     [[0,0,6],[6,7,2],[8,0,6],[14,7,2]],
  latin:      [[3,0,3],[6,7,2],[11,0,3],[14,7,2]],
  lofi:       [[0,0,5],[7,0,3],[10,7,4],[14,'A',2]],
  cinema:     [[0,0,16]],
  afro:       [[0,0,3],[3,7,1],[6,0,2],[8,12,3],[12,7,2],[14,0,2]],
  chanson:    [[0,0,6],[8,7,6]]
};
function bassMidi(pc) { let m = 28 + mod12(pc - 4); return m; } // de Mi1 (28) à Ré#2
function playBassBar(t0, sd, chords, nextRoot, style) {
  const pat = BASS[style] || BASS.pop;
  const at = step => chords.length > 1 && step >= 8 ? chords[1] : chords[0];
  if (pat === 'W') {
    // walking bass : 4 noires, fondamentale, notes de l'accord, approche chromatique
    for (let b = 0; b < 4; b++) {
      const c = at(b * 4); const root = bassMidi(c.root);
      const iv = CHORDS[c.q].iv;
      let m;
      if (b === 0 || (chords.length > 1 && b === 2)) m = root;
      else if (b === 3 || (chords.length > 1 && b === 1)) {
        const tgt = bassMidi(b === 1 ? chords[1].root : nextRoot);
        m = tgt + (Math.random() < 0.5 ? -1 : 1);
      } else m = root + (Math.random() < 0.5 ? iv[1] : iv[2]);
      bassNote(t0 + b * 4 * sd, m, sd * 3.6, b === 0 ? 0.9 : 0.75);
    }
    return;
  }
  for (const [step, iv, len] of pat) {
    const c = at(step);
    let m = bassMidi(c.root);
    if (iv === 'A') {
      const tgt = bassMidi(step >= 8 || chords.length === 1 ? nextRoot : chords[1].root);
      m = tgt - 1;
    } else m += iv;
    if (iv === 4 && CHORDS[c.q].iv.includes(3)) m -= 1; // tierce mineure si l'accord est mineur
    bassNote(t0 + step * sd, m, len * sd * 0.95, step === 0 ? 0.95 : 0.8);
  }
}

// ---------------- Batterie
function noiseSrc(dur) {
  const len = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = b; return s;
}
const DRUM = {
  kick(t, v) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9 * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
    o.connect(g); g.connect(buses.drums); o.start(t); o.stop(t + 0.4);
  },
  snare(t, v) {
    const n = noiseSrc(0.2), bp = ctx.createBiquadFilter(); bp.type = 'highpass'; bp.frequency.value = 1500;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.45 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    n.connect(bp); bp.connect(g); g.connect(buses.drums); n.start(t); n.stop(t + 0.2);
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.06);
    og.gain.setValueAtTime(0.35 * v, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    o.connect(og); og.connect(buses.drums); o.start(t); o.stop(t + 0.1);
  },
  hat(t, v, open) {
    const d = open ? 0.25 : 0.045;
    const n = noiseSrc(d), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7500;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.2 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    n.connect(hp); hp.connect(g); g.connect(buses.drums); n.start(t); n.stop(t + d);
  },
  ride(t, v) {
    const n = noiseSrc(0.5), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 6200; bp.Q.value = 2.5;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.22 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    n.connect(bp); bp.connect(g); g.connect(buses.drums); n.start(t); n.stop(t + 0.5);
  },
  rim(t, v) {
    const o = ctx.createOscillator(), g = ctx.createGain(), bp = ctx.createBiquadFilter();
    o.type = 'square'; o.frequency.value = 1700; bp.type = 'bandpass'; bp.frequency.value = 1700;
    g.gain.setValueAtTime(0.18 * v, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    o.connect(bp); bp.connect(g); g.connect(buses.drums); o.start(t); o.stop(t + 0.04);
  },
  shaker(t, v) {
    const n = noiseSrc(0.06), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 5000;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.12 * v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
    n.connect(bp); bp.connect(g); g.connect(buses.drums); n.start(t); n.stop(t + 0.07);
  },
  clap(t, v) {
    for (let i = 0; i < 3; i++) {
      const tt = t + i * 0.012, n = noiseSrc(0.08), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1200;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.3 * v, tt); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.08);
      n.connect(bp); bp.connect(g); g.connect(buses.drums); n.start(tt); n.stop(tt + 0.09);
    }
  }
};
// Grooves (16 pas). Chiffres = vélocité 1..9, '.' = rien, 'o' = charley ouvert
const GROOVES = {
  pop:        { kick:'9.....6.9.......', snare:'....9.......9...', hat:'6.4.6.4.6.4.6.4.' },
  rock:       { kick:'9.....9.9.....6.', snare:'....9.......9...', hat:'7.7.7.7.7.7.7.7.' },
  blues:      { kick:'8.......7.......', snare:'....8.......8...', ride:'7...5.7.7...5.7.' },
  funk:       { kick:'9..6..9...6.....', snare:'....9..3.3..9..4', hat:'5454545454545o54' },
  jazz:       { kick:'3...............', hat:'....6.......6...', ride:'7...6.6.7...6.6.' },
  bossa:      { kick:'7..6.7..7..6.7..', rim:'6..6..6...6..6..', shaker:'5353535353535353' },
  neosoul:    { kick:'9.....5..7......', snare:'....8.......8..3', hat:'5.4.5.45.4.5.4.4' },
  reggae:     { kick:'........9.......', snare:'........9.......', hat:'..5...5...5...5.', rim:'....5.......5...' },
  flamenco:   { clap:'....7.......7...', kick:'7.......6.......', shaker:'4.4.4.4.4.4.4.4.' },
  ballade:    { kick:'7.......6.......', snare:'........6.......', hat:'4...4...4...4...' },
  fingerstyle:{ kick:'5.......4.......', shaker:'3.3.3.3.3.3.3.3.' },
  country:    { kick:'8.......8.......', snare:'....7.......7...', hat:'5.3.5.3.5.3.5.3.' },
  gospel:     { kick:'8.......7.....5.', clap:'....8.......8...', hat:'5.4.5.4.5.4.5.4.' },
  metal:      { kick:'9.9.9.9.9.9.9.9.', snare:'....9.......9...', hat:'7...7...7...7...' },
  punk:       { kick:'9...9.9.9...9.9.', snare:'....9.......9...', hat:'7.7.7.7.7.7.7.7.' },
  manouche:   { snare:'....4.......4...', ride:'6...5.5.6...5.5.' },
  celtic:     { kick:'7.......7.......', rim:'....6.......6...', shaker:'4.3.4.3.4.3.4.3.' },
  latin:      { rim:'7..7...7..7.7...', kick:'6.....6.6.....6.', shaker:'5353535353535353' },
  lofi:       { kick:'8......6..7.....', snare:'....7.......7...', hat:'4.3.4.34.3.4.3.4' },
  cinema:     { kick:'7...............', snare:'............5...', shaker:'3...3...3...3...' },
  afro:       { kick:'8..6..8...6..6..', rim:'..5...5...5...5.', shaker:'5454545454545454', snare:'....6.......6...' },
  chanson:    { kick:'6.......5.......', rim:'....5.......5...' }
};
function playDrumStep(t, step, style) {
  const g = GROOVES[style] || GROOVES.pop;
  for (const inst in g) {
    const ch = g[inst][step];
    if (!ch || ch === '.') continue;
    if (ch === 'o') DRUM.hat(t, 0.6, true);
    else DRUM[inst](t, (+ch) / 9);
  }
}
function click(t, accent) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.value = accent ? 1600 : 1000;
  g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  o.connect(g); g.connect(buses.click); o.start(t); o.stop(t + 0.06);
}

// ---------------- Lecteur (transport)
// song : { bars:[{ chords:[{root,q}], guitarEv:[...], gSteps }], style, swing, timbre }
let timer = null, playing = false;
export function isPlaying() { return playing; }
export function stop() { const was = playing; playing = false; clearTimeout(timer); timer = null; if (ctx && was) newBuses(); }
export function hush() { if (ctx) newBuses(); }

export function play(song, opts) {
  ensureCtx(); stop();
  playing = true;
  const { guitar = true, bass = true, drums = true, metro = false, countIn = true, loop = true,
          onBar = () => {}, onBeat = () => {}, onLoop = () => {}, onEnd = () => {} } = opts;
  // tempo lu à chaque mesure : il peut changer pendant la lecture (tempo progressif)
  const getBpm = typeof opts.bpm === 'function' ? opts.bpm : () => opts.bpm || 90;
  const from = Math.max(0, opts.from ?? 0);
  const to = Math.min(song.bars.length - 1, opts.to ?? song.bars.length - 1);
  const swing = song.swing;
  let t = ctx.currentTime + 0.1;
  let bar = countIn ? -1 : from;
  let loops = 0;
  const later = (time, fn) => setTimeout(() => playing && fn(), Math.max(0, (time - ctx.currentTime) * 1000));
  function scheduleBar() {
    if (!playing) return;
    const sd = 60 / getBpm() / 4; // durée d'une double croche
    const swingOffset = step => (swing && step % 4 === 2) ? sd * 0.66 : 0; // croches ternaires
    const t0 = t;
    if (bar === -1) {
      for (let b = 0; b < 4; b++) { click(t0 + b * 4 * sd, b === 0); later(t0 + b * 4 * sd, () => onBeat(-1, b)); }
      later(t0, () => onBar(-1));
    } else {
      const B = song.bars[bar];
      const nextRoot = song.bars[bar + 1 <= to ? bar + 1 : from].chords[0].root;
      if (drums) for (let s = 0; s < 16; s++) playDrumStep(t0 + s * sd + swingOffset(s), s, song.style);
      if (metro) for (let b = 0; b < 4; b++) click(t0 + b * 4 * sd, b === 0);
      if (bass) playBassBar(t0, sd, B.chords, nextRoot, song.style);
      if (guitar) {
        const mult = 16 / B.gSteps;
        for (const ev of B.guitarEv) {
          const step = ev.step * mult;
          playGuitarEvent(t0 + step * sd + swingOffset(step), ev, song.timbre, sd * mult);
        }
      }
      const b = bar;
      later(t0, () => onBar(b));
      for (let k = 0; k < 4; k++) later(t0 + k * 4 * sd, () => onBeat(b, k));
    }
    t += 16 * sd;
    bar = bar === -1 ? from : bar + 1;
    if (bar > to) {
      if (!loop) { later(t, () => { playing = false; onEnd(); }); return; }
      bar = from; loops++;
      onLoop(loops); // appelé avant de planifier le tour suivant : un nouveau tempo s'applique tout de suite
    }
    // planifie la mesure suivante juste avant qu'elle commence
    timer = setTimeout(scheduleBar, Math.max(0, (t - ctx.currentTime - 0.3) * 1000));
  }
  scheduleBar();
}

// Séquence de notes (exercices) : peut boucler, s'arrête avec stop()
// seq : [{ t (en pas), midi:[...] }], total = nombre de pas d'un tour
export function playSequence(seq, { stepDur, total, loop = true, timbre = 'acoustic', metro = true, stepsPerBeat = 2, onEnd = () => {} }) {
  ensureCtx(); stop(); playing = true;
  let t0 = ctx.currentTime + 0.15;
  const tour = () => {
    if (!playing) return;
    seq.forEach(n => n.midi.forEach(m => playNote(t0 + n.t * stepDur, m, { timbre, vel: 0.7, dur: stepDur * 2.5 })));
    if (metro) for (let s = 0; s < total; s += stepsPerBeat) click(t0 + s * stepDur, s % (stepsPerBeat * 4) === 0);
    t0 += total * stepDur;
    if (!loop) { timer = setTimeout(() => { playing = false; onEnd(); }, Math.max(0, (t0 - ctx.currentTime) * 1000)); return; }
    timer = setTimeout(tour, Math.max(0, (t0 - ctx.currentTime - 0.3) * 1000));
  };
  tour();
}

// Métronome seul
export function playMetronome(bpm) {
  ensureCtx(); stop(); playing = true;
  const beat = 60 / bpm; let t = ctx.currentTime + 0.1, n = 0;
  (function tick() {
    if (!playing) return;
    while (t < ctx.currentTime + 0.3) { click(t, n % 4 === 0); t += beat; n++; }
    timer = setTimeout(tick, 100);
  })();
}

// Son de référence pour l'accordeur
let refOsc = null;
export function refTone(midi) {
  ensureCtx(); stopRef();
  playNote(ctx.currentTime + 0.02, midi, { timbre: 'acoustic', vel: 0.9, dur: 2.5 });
}
export function stopRef() {}
export function getCtx() { return ensureCtx(); }

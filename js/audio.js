// Moteur audio : guitare et basse (vrais instruments enregistrés, dossier samples/), batterie et métronome synthétisés.
// Tant que les enregistrements ne sont pas chargés (ou s'ils manquent), une guitare et une basse de synthèse prennent le relais.
import { TUNING, midiFreq, mod12, CHORDS } from './theory.js';
import { bassLine, drumBar } from './groove.js';

let ctx = null, master, comp, reverb, revSend, buses = {};
const ksCache = new Map();

// iPhone : sans ce réglage (iOS 17 et plus), le son de l'app est coupé quand le téléphone est en mode silencieux.
// « playback » = comme une app de musique ; « play-and-record » = pendant l'accordeur, qui a besoin du micro.
export function audioSession(type) {
  if (type !== 'playback') silence?.pause();
  try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {}
}
// Deuxième méthode, pour les iPhone où le réglage ci-dessus ne suffit pas : un lecteur <audio> qui joue du silence en boucle.
// iOS classe alors la page parmi les lecteurs de musique, que le bouton silencieux ne coupe pas.
let silence = null;
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function keepAudible() {
  if (!isIOS || navigator.audioSession?.type === 'play-and-record') return; // accordeur : le micro a la priorité
  if (!silence) {
    silence = document.createElement('audio');
    silence.src = 'samples/silence.mp3';
    silence.loop = true; silence.preload = 'auto'; silence.setAttribute('playsinline', '');
    // app en arrière-plan sans lecture en cours : on rend la main aux autres apps
    document.addEventListener('visibilitychange', () => { if (document.hidden && !playing) silence.pause(); });
  }
  if (silence.paused) silence.play().catch(() => {}); // refusé hors d'un appui : on réessaie au prochain son
}

export function ensureCtx() {
  keepAudible();
  if (ctx) { if (ctx.state !== 'running') ctx.resume(); return ctx; } // « suspended » ou, sur iPhone après un appel, « interrupted »
  audioSession('playback');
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
  strings.length = 0;
  connectAmp();
  // basse : un léger grain ajoute des harmoniques, sinon les graves disparaissent sur un haut-parleur de téléphone
  buses.bassIn = ctx.createGain();
  const grit = ctx.createWaveShaper(); grit.curve = driveCurve(1.4);
  const mid = filter('peaking', 900, 6, 0.6), low = filter('lowshelf', 90, 3);
  chain(buses.bassIn, low, grit, mid, filter('lowpass', 3800), buses.bass);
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

const filter = (type, freq, gain = 0, Q = 0.7) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.gain.value = gain; f.Q.value = Q; return f; };
const chain = (...nodes) => nodes.reduce((x, y) => (x.connect(y), y));
function driveCurve(k) { return Float32Array.from({ length: 1025 }, (_, i) => Math.tanh(k * (i / 512 - 1)) / k); }

// Ce qui suit les cordes : table d'harmonie pour les acoustiques, ampli et haut-parleur pour les électriques.
// Toutes les notes passent par le même ampli : un accord sature ensemble, comme en vrai.
const AMP = {
  acoustic: () => [filter('highpass', 70), filter('peaking', 190, -4, 1), filter('highshelf', 2200, 6)],
  nylon:    () => [filter('highpass', 65), filter('peaking', 220, -1.5, 1), filter('highshelf', 2500, 2.5)],
  strat:    () => [filter('highpass', 85), filter('peaking', 300, -4), filter('highshelf', 1800, 7), shaper(1.6), filter('lowpass', 7500)],
  lespaul:  () => [filter('highpass', 80), filter('peaking', 700, 3), shaper(5), filter('peaking', 2400, 5), filter('lowpass', 4800)]
};
const OUT = { acoustic: 0.62, nylon: 0.6, strat: 0.72, lespaul: 0.85 }; // même volume perçu pour les quatre guitares
function shaper(k) { const w = ctx.createWaveShaper(); w.curve = driveCurve(k); w.oversample = '2x'; return w; }
let lastTimbre = 'acoustic', ampOut = null;
function connectAmp() {
  ampOut = ctx.createGain(); ampOut.gain.value = OUT[lastTimbre];
  buses.guitarIn = ctx.createGain();
  chain(buses.guitarIn, ...AMP[lastTimbre](), ampOut, buses.guitar);
}
function setTimbre(timbre) {
  if (timbre === lastTimbre) return;
  lastTimbre = timbre;
  const old = [buses.guitarIn, ampOut];
  connectAmp();
  setTimeout(() => old.forEach(n => n.disconnect()), 3000); // laisse mourir les notes déjà lancées
}

let currentVol = { guitar: 0.8, bass: 0.7, drums: 0.6, click: 0.5 };
export function setVolumes(v) {
  currentVol = Object.assign(currentVol, v);
  if (!ctx) return;
  for (const k of ['guitar', 'bass', 'drums', 'click']) buses[k].gain.value = currentVol[k] ?? 0.7;
}

// ---------------- Instruments enregistrés : quelques notes par instrument, transposées vers la plus proche
const seq = (a, b, step) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);
const SAMPLES = {
  folk: [...seq(38, 72, 2), 73, 74],
  nylon: [38, 40, 42, 44, 45, 47, 49, 50, 52, 54, 55, 57, 59, 61, 63, 64, 66, 68, 69, 71, 73, 75, 76, 78, 79, 80, 81],
  elec: [40, ...seq(42, 84, 3)],
  basse: seq(25, 49, 3)
};
const SOURCE = { acoustic: 'folk', nylon: 'nylon', strat: 'elec', lespaul: 'elec' };
const recorded = {}, loading = {};
// Le décodage n'a pas besoin d'un appui de l'utilisateur : tout est prêt avant le premier son.
function load(name) {
  return loading[name] ??= (async () => {
    const dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
    const bank = new Map();
    await Promise.all(SAMPLES[name].map(async midi => {
      try {
        const r = await fetch(`samples/${name}-${midi}.mp3`);
        if (!r.ok) return;
        const data = await r.arrayBuffer();
        bank.set(midi, await new Promise((ok, no) => dec.decodeAudioData(data, ok, no)));
      } catch {}
    }));
    // trop de notes manquantes : on garde la synthèse, et on réessaiera
    if (bank.size > SAMPLES[name].length / 2) recorded[name] = bank; else delete loading[name];
  })();
}
export function preload(timbre) { return Promise.all([load(SOURCE[timbre]), load('basse')]); }
// Laisse au plus 1,5 s aux enregistrements pour arriver, puis joue
function whenReady(timbre, fn) {
  if (recorded[SOURCE[timbre]] && recorded.basse) return fn();
  Promise.race([preload(timbre), new Promise(r => setTimeout(r, 1500))]).then(fn);
}
function sampleSrc(name, midi) {
  const bank = recorded[name];
  if (!bank) return null;
  let best = null;
  for (const m of bank.keys()) if (best === null || Math.abs(m - midi) < Math.abs(best - midi)) best = m;
  const src = ctx.createBufferSource();
  src.buffer = bank.get(best);
  src.playbackRate.value = Math.pow(2, (midi - best + (Math.random() - 0.5) * 0.06) / 12); // jamais deux notes exactement pareilles
  return src;
}

// ---------------- Guitare de secours : guide d'onde (Karplus-Strong amélioré)
// - délai fractionnaire : accordage exact sur tout le manche
// - excitation douce + position d'attaque (enlève les harmoniques « pincées » du clavecin)
// - amortissement dépendant de la hauteur (les graves tiennent plus longtemps)
const TIMBRE = {
  acoustic: { exc: 0.45, damp: 0.78, t60: 7, pick: 0.16, attack: 0.0015, dur: 3.2, lp: 7000, gain: 1.0 },
  nylon:    { exc: 0.22, damp: 0.6, t60: 5.5, pick: 0.22, attack: 0.004,  dur: 2.8, lp: 4200, gain: 1.25 },
  strat:    { exc: 0.5,  damp: 0.7,  t60: 8, pick: 0.12, attack: 0.0015, dur: 3.4, lp: 5600, gain: 0.95 },
  lespaul:  { exc: 0.38, damp: 0.55, t60: 9, pick: 0.2,  attack: 0.002,  dur: 3.6, lp: 3800, gain: 0.85 }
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
// Ouverture du son selon la force d'attaque : jouer doucement donne un son plus rond
const TONE = { acoustic: 12000, nylon: 7500, strat: 10000, lespaul: 6000 };
const strings = []; // note en cours sur chaque corde : une corde ne peut en jouer qu'une à la fois
function damp(s, t) {
  const v = strings[s];
  if (!v || v.t >= t) return;
  v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 0.012);
  try { v.src.stop(Math.min(v.stop, t + 0.12)); } catch {}
  strings[s] = null;
}

export function playNote(t, midi, { timbre = 'acoustic', vel = 0.7, dur = 1.5, muted = false, string = null } = {}) {
  ensureCtx();
  setTimbre(timbre);
  const rec = sampleSrc(SOURCE[timbre], midi);
  let src = rec, peak = vel;
  if (!rec) { src = ctx.createBufferSource(); src.buffer = ksBuffer(midi, timbre); peak = vel * 0.32 * TIMBRE[timbre].gain; load(SOURCE[timbre]); }
  const lp = filter('lowpass', muted ? 900 : (rec ? TONE[timbre] : TIMBRE[timbre].lp) * (0.35 + vel * 0.9));
  const g = ctx.createGain(), end = t + (muted ? 0.045 : dur), stop = end + 0.35;
  g.gain.setValueAtTime(peak, t);
  g.gain.setTargetAtTime(0, end, muted ? 0.015 : 0.05); // le doigt relâche la corde
  chain(src, lp, g, buses.guitarIn);
  if (string !== null) { damp(string, t); strings[string] = { src, g, t, stop }; }
  src.start(t); src.stop(stop);
}
// Cordes étouffées frappées : hauteur à peine perceptible, plus le bruit du médiator
function chuck(t, ev, timbre) {
  for (let s = 0; s < 6; s++) damp(s, t);
  ev.notes.forEach((n, i) => playNote(t + i * 0.004, TUNING[n.s] + 7, { timbre, vel: 0.4, muted: true }));
  const src = noiseSrc(0.04), g = ctx.createGain();
  g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
  chain(src, filter('bandpass', timbre === 'nylon' ? 900 : 1800, 0, 0.9), g, buses.guitarIn);
  src.start(t); src.stop(t + 0.04);
}

// Accords secs : dans ces styles la main gauche se relâche aussitôt l'accord joué (durée en temps)
const SHORT = { reggae: 0.35, manouche: 0.6, funk: 0.5 };
// Joue un événement de rythmique (gratté, pincé…) à l'instant t
export function playGuitarEvent(t, ev, timbre, stepDur, style, beat) {
  ensureCtx();
  if (ev.type === 'chuck') { chuck(t, ev, timbre); return; }
  const notes = ev.notes.filter(n => n.f !== 'x').map(n => ({ s: n.s, midi: TUNING[n.s] + n.f }));
  const strum = ev.type === 'down' || ev.type === 'up';
  const order = notes.sort((a, b) => ev.type === 'up' ? b.s - a.s : a.s - b.s);
  const spread = strum ? (timbre === 'nylon' ? 0.018 : 0.011) : 0;
  const vel = ev.type === 'up' ? 0.5 : ev.type === 'boogie' ? 0.8 : 0.7;
  const dur = ev.type === 'boogie' ? stepDur * 0.9 : SHORT[style] && notes.length > 2 ? SHORT[style] * beat : Math.max(0.5, stepDur * 6);
  const start = t + (Math.random() - 0.5) * 0.008;
  // un gratté vers le bas change d'accord : les cordes qu'il ne joue pas s'arrêtent
  if (ev.type === 'down') for (let s = 0; s < 6; s++) if (!notes.some(n => n.s === s)) damp(s, start);
  order.forEach((n, i) => playNote(start + i * spread * (0.85 + Math.random() * 0.3), n.midi,
    { timbre, vel: vel * (1 - i * 0.03) * (0.9 + Math.random() * 0.2), dur, string: n.s }));
}

export function strumChord(frets, timbre = 'acoustic') {
  ensureCtx();
  whenReady(timbre, () => {
    const t = ctx.currentTime + 0.02;
    frets.forEach((f, s) => { if (f >= 0) playNote(t + s * 0.03, TUNING[s] + f, { timbre, vel: 0.7, dur: 2.6, string: s }); else damp(s, t); });
  });
}
export function playMidiSeq(midis, timbre = 'acoustic', gap = 0.32) {
  ensureCtx();
  whenReady(timbre, () => {
    const t0 = ctx.currentTime + 0.05;
    midis.forEach((m, i) => playNote(t0 + i * gap, m, { timbre, vel: 0.7, dur: gap * 2 }));
  });
}

// ---------------- Basse
const BASS_LEVEL = 1.5;
function bassNote(t, midi, dur, vel = 0.8) {
  const src = sampleSrc('basse', midi);
  if (!src) return synthBass(t, midi, dur, vel);
  const g = ctx.createGain(), end = t + Math.max(0.06, dur);
  g.gain.setValueAtTime(vel * BASS_LEVEL, t);
  g.gain.setTargetAtTime(0, end - 0.03, 0.03); // la main gauche étouffe avant la note suivante
  chain(src, filter('lowpass', 1500 + vel * 3000), g, buses.bassIn);
  src.start(t); src.stop(end + 0.25);
}
function synthBass(t, midi, dur, vel) {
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
function bassMidi(pc) { let m = 28 + mod12(pc - 4); return m; } // de Mi1 (28) à Ré#2
function playBassBar(t0, sd, chords, nextRoot, style, pos, swingOffset) {
  const pat = bassLine(style, pos);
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
    if (iv === 'B') m = bassMidi(nextRoot) - 2; // double approche : un ton, puis un demi-ton sous le prochain accord
    else if (iv === 'A') {
      const tgt = bassMidi(step >= 8 || chords.length === 1 ? nextRoot : chords[1].root);
      m = tgt - 1;
    } else m += iv;
    if (iv === 4 && CHORDS[c.q].iv.includes(3)) m -= 1; // tierce mineure si l'accord est mineur
    bassNote(t0 + step * sd + swingOffset(step), m, len * sd * 0.95, step === 0 ? 0.95 : 0.8);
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
  tom(t, v, f = 130) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.07);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.6 * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g); g.connect(buses.drums); o.start(t); o.stop(t + 0.32);
  },
  tomHi(t, v) { DRUM.tom(t, v, 165); },
  tomLo(t, v) { DRUM.tom(t, v, 92); },
  crash(t, v) {
    const n = noiseSrc(1.4), hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 4200;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + 1.3);
    n.connect(hp); hp.connect(g); g.connect(buses.drums); n.start(t); n.stop(t + 1.4);
  },
  clap(t, v) {
    for (let i = 0; i < 3; i++) {
      const tt = t + i * 0.012, n = noiseSrc(0.08), bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1200;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.3 * v, tt); g.gain.exponentialRampToValueAtTime(0.001, tt + 0.08);
      n.connect(bp); bp.connect(g); g.connect(buses.drums); n.start(tt); n.stop(tt + 0.09);
    }
  }
};
// Joue une mesure de batterie préparée par groove.js : [{ inst, step, vel }]
function playDrumBar(t0, sd, hits, swingOffset) {
  for (const h of hits) {
    const t = Math.max(ctx.currentTime, t0 + h.step * sd + swingOffset(h.step) + (h.step ? (Math.random() - 0.5) * 0.006 : 0));
    if (h.inst === 'openhat') DRUM.hat(t, h.vel, true);
    else DRUM[h.inst](t, h.vel);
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
let timer = null, playing = false, run = 0;
export function isPlaying() { return playing; }
export function stop() { const was = playing; playing = false; run++; clearTimeout(timer); timer = null; if (ctx && was) newBuses(); }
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
  let t;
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
      // place de la mesure dans la phrase : elle décide des variations et des relances
      const pos = { bar: bar - from, total: to - from + 1, loops, loop };
      if (drums) playDrumBar(t0, sd, drumBar(song.style, pos, swing), swingOffset);
      if (metro) for (let b = 0; b < 4; b++) click(t0 + b * 4 * sd, b === 0);
      if (bass) playBassBar(t0, sd, B.chords, nextRoot, song.style, pos, swingOffset);
      if (guitar) {
        const mult = 16 / B.gSteps;
        for (const ev of B.guitarEv) {
          const step = ev.step * mult;
          playGuitarEvent(t0 + step * sd + swingOffset(step), ev, song.timbre, sd * mult, song.style, sd * 4);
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
  const me = run; // un arrêt pendant le chargement annule le départ
  whenReady(song.timbre, () => { if (playing && me === run) { t = ctx.currentTime + 0.1; scheduleBar(); } });
}

// Séquence de notes (exercices) : peut boucler, s'arrête avec stop()
// seq : [{ t (en pas), midi:[...] }], total = nombre de pas d'un tour
export function playSequence(seq, { stepDur, total, loop = true, timbre = 'acoustic', metro = true, stepsPerBeat = 2, onEnd = () => {} }) {
  ensureCtx(); stop(); playing = true;
  let t0;
  const tour = () => {
    if (!playing) return;
    seq.forEach(n => n.midi.forEach(m => playNote(t0 + n.t * stepDur, m, { timbre, vel: 0.7, dur: stepDur * 2.5 })));
    if (metro) for (let s = 0; s < total; s += stepsPerBeat) click(t0 + s * stepDur, s % (stepsPerBeat * 4) === 0);
    t0 += total * stepDur;
    if (!loop) { timer = setTimeout(() => { playing = false; onEnd(); }, Math.max(0, (t0 - ctx.currentTime) * 1000)); return; }
    timer = setTimeout(tour, Math.max(0, (t0 - ctx.currentTime - 0.3) * 1000));
  };
  const me = run;
  whenReady(timbre, () => { if (playing && me === run) { t0 = ctx.currentTime + 0.15; tour(); } });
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
export function refTone(midi) {
  ensureCtx();
  whenReady('acoustic', () => playNote(ctx.currentTime + 0.02, midi, { vel: 0.9, dur: 3 }));
}
export function getCtx() { return ensureCtx(); }

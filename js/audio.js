// Moteur audio : guitare et basse (vrais instruments enregistrés, dossier samples/), batterie et métronome synthétisés.
// Une guitare et une basse de synthèse prennent le relais si les enregistrements sont introuvables.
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
  const limit = ctx.createDynamicsCompressor(); // garde-fou contre la saturation
  limit.threshold.value = -4; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.002; limit.release.value = 0.08;
  const out = ctx.createGain(); out.gain.value = 0.85;
  master.connect(comp); comp.connect(limit); limit.connect(out); out.connect(ctx.destination);
  // réverbe légère (réponse impulsionnelle générée)
  reverb = ctx.createConvolver();
  const len = Math.floor(ctx.sampleRate * 1.3), ir = ctx.createBuffer(2, len, ctx.sampleRate);
  // petite pièce : quelques premières réflexions, puis une traîne qui s'assourdit
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c); let lp = 0;
    for (let i = 0; i < len; i++) { const x = i / len; lp += (0.75 - 0.6 * x) * ((Math.random() * 2 - 1) - lp); d[i] = lp * Math.pow(1 - x, 4) * Math.min(1, i / 900); }
    for (const ms of c ? [11, 19, 31, 43] : [13, 23, 29, 47]) d[Math.floor(ms / 1000 * ctx.sampleRate)] += 0.9 * (1 - ms / 70);
  }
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
  // basse : prise directe et ampli déjà mélangés ; un peu de médium pour les haut-parleurs de téléphone
  buses.bassIn = ctx.createGain();
  chain(buses.bassIn, filter('highpass', 32), filter('peaking', 900, 4, 0.7), buses.bass);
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
function driveCurve(k) { return Float32Array.from({ length: 2049 }, (_, i) => (Math.tanh(k * (i / 1024 - 1) + 0.12) - Math.tanh(0.12)) / k); } // légèrement asymétrique, comme une lampe

// Ce qui suit les cordes. Folk et classique : presque rien, la prise de son contient déjà la caisse.
// Électriques : un ampli et son haut-parleur, plus ou moins poussés selon le style. Toutes les notes passent
// par le même ampli : un accord sature ensemble, comme en vrai.
const DRIVE = { metal: 'lourd', punk: 'crunch', rock: 'crunch', blues: 'leger' };
const cab = () => [filter('peaking', 130, 3, 1), filter('peaking', 420, -3, 0.9), filter('peaking', 2700, 4, 1), filter('lowpass', 4900), filter('lowpass', 5200)];
const AMP = {
  acoustic: () => [filter('highpass', 60), filter('peaking', 200, -4, 0.9), filter('highshelf', 3000, 4), level(1.15)],
  nylon: () => [filter('highpass', 60), filter('peaking', 210, -3, 0.9), filter('highshelf', 1800, 5), level(1.15)],
  strat: { net: () => [filter('highpass', 75), level(0.95)],
    leger: () => [filter('highpass', 90), level(1.2), shaper(2.2), filter('lowpass', 6500), level(1.15)],
    crunch: () => [filter('highpass', 110), level(2), shaper(4), ...cab(), level(1.1)],
    lourd: () => [filter('highpass', 130), level(4), shaper(6), ...cab(), level(1.2)] },
  lespaul: { net: () => [filter('highpass', 70), filter('peaking', 250, -2, 0.8), filter('lowpass', 4200), level(1.15)],
    leger: () => [filter('highpass', 90), level(1.6), shaper(2.5), ...cab(), level(1.1)],
    crunch: () => [filter('highpass', 110), level(3), shaper(5), ...cab(), level(1.15)],
    lourd: () => [filter('highpass', 120), filter('peaking', 750, 4, 0.7), level(7), shaper(8), filter('peaking', 550, -4, 0.8), ...cab(), level(1.35)] }
};
function level(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
function shaper(k) { const w = ctx.createWaveShaper(); w.curve = driveCurve(k); w.oversample = '4x'; return w; }
let lastTimbre = 'acoustic', lastStyle = 'pop', ampOut = null;
function connectAmp() {
  const amp = AMP[lastTimbre];
  ampOut = ctx.createGain();
  buses.guitarIn = ctx.createGain();
  chain(buses.guitarIn, ...(typeof amp === 'function' ? amp : amp[DRIVE[lastStyle] || 'net'])(), ampOut, buses.guitar);
}
function setAmp(timbre, style) {
  if (timbre === lastTimbre && style === lastStyle) return;
  lastTimbre = timbre; lastStyle = style;
  if (!ctx) return;
  const old = [buses.guitarIn, ampOut];
  connectAmp();
  setTimeout(() => old.forEach(n => n.disconnect()), 3000); // laisse mourir les notes déjà lancées
}
// Le style de la grille règle l'ampli de la guitare électrique et le jeu de la basse (doigts ou médiator)
export function setStyle(style) { setAmp(lastTimbre, style); load(bassBank()); }

let currentVol = { guitar: 0.8, bass: 0.7, drums: 0.6, click: 0.5 };
export function setVolumes(v) {
  currentVol = Object.assign(currentVol, v);
  if (!ctx) return;
  for (const k of ['guitar', 'bass', 'drums', 'click']) buses[k].gain.value = currentVol[k] ?? 0.7;
}

// ---------------- Instruments enregistrés
// Un fichier par instrument : des notes mp3 mises bout à bout. index.json donne pour chacune
// [corde (-1 : inconnue), hauteur exacte, nuance (0 douce, 1 forte), taille en octets].
const BANK = { acoustic: 'folk', nylon: 'nylon', strat: 'strat', lespaul: 'humbucker' };
const GUITAR_BANKS = Object.values(BANK);
const bassBank = () => ['rock', 'metal', 'punk'].includes(lastStyle) ? 'basse-mediator' : 'basse';
const recorded = {}, loading = {};
let index = null, tell = () => {};
export function onStatus(fn) { tell = fn; } // 'attente' : sons en cours de chargement ; 'secours' : sons de synthèse
async function get(file, how) {
  for (let essai = 0; ; essai++) {
    try { const r = await fetch('samples/' + file); if (!r.ok) throw r.status; return await r[how](); }
    catch (e) { if (essai === 2) throw e; await new Promise(r => setTimeout(r, 400 * (essai + 1))); }
  }
}
// Le décodage n'a pas besoin d'un appui de l'utilisateur : tout peut être prêt avant le premier son.
function load(name) {
  return loading[name] ??= (async () => {
    try {
      index ??= get('index.json', 'json').catch(e => { index = null; throw e; });
      const [notes, data] = await Promise.all([index, get(name + '.mp3', 'arrayBuffer')]);
      const dec = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, 1, 44100);
      let at = 0;
      const jobs = notes[name].map(([string, midi, layer, size]) => ({ string, midi, layer, bytes: data.slice(at, at += size) }));
      const bank = [];
      for (let i = 0; i < jobs.length; i += 8) { // par paquets, pour ne pas étouffer un téléphone
        await Promise.all(jobs.slice(i, i + 8).map(async j => {
          const buf = await new Promise((ok, no) => dec.decodeAudioData(j.bytes, ok, no));
          bank.push({ string: j.string, midi: j.midi, layer: j.layer, buf, start: onset(buf) });
        }));
      }
      if (GUITAR_BANKS.includes(name)) { // deux guitares en mémoire au plus
        const others = GUITAR_BANKS.filter(k => recorded[k] && k !== BANK[lastTimbre]);
        if (others.length > 1) { delete recorded[others[0]]; delete loading[others[0]]; }
      }
      recorded[name] = bank;
    } catch { delete loading[name]; }
  })();
}
// Chaque navigateur ajoute un court silence en décodant du mp3 : on le mesure pour jouer pile en rythme
function onset(buf) {
  const d = buf.getChannelData(0), n = Math.min(d.length, 8000);
  let max = 0; for (let i = 0; i < n; i++) max = Math.max(max, Math.abs(d[i]));
  let i = 0; while (i < n && Math.abs(d[i]) < max * 0.08) i++;
  return Math.max(0, i / buf.sampleRate - 0.004);
}
const needed = timbre => [BANK[timbre], bassBank(), ...(timbre === 'strat' || timbre === 'lespaul' ? ['etouffe'] : [])];
export function preload(timbre) { return Promise.all(needed(timbre).map(load)); }
// Attend les enregistrements avant le premier son ; la synthèse ne sert que s'ils sont introuvables
function whenReady(timbre, fn) {
  const ok = () => needed(timbre).every(k => recorded[k]);
  if (ok()) return fn();
  const slow = setTimeout(() => tell('attente'), 350);
  Promise.race([preload(timbre), new Promise(r => setTimeout(r, 15000))]).then(() => { clearTimeout(slow); if (!ok()) tell('secours'); fn(); });
}
// Choisit l'enregistrement : la bonne corde, la bonne nuance, la case la plus proche, et jamais deux fois de suite le même
let lastTake = null;
function sampleSrc(name, midi, layer = 0, string = null) {
  let pool = recorded[name];
  if (!pool) return null;
  const only = f => { const p = pool.filter(f); if (p.length) pool = p; };
  only(x => x.layer === layer);
  only(x => x.string === string || x.string < 0);
  const dist = Math.min(...pool.map(x => Math.abs(x.midi - midi)));
  only(x => Math.abs(x.midi - midi) < dist + 0.6);
  only(x => x !== lastTake);
  const take = lastTake = pool[Math.floor(Math.random() * pool.length)];
  const src = ctx.createBufferSource();
  src.buffer = take.buf; src.offset = take.start;
  src.playbackRate.value = midi ? Math.pow(2, (midi - take.midi + (Math.random() - 0.5) * 0.05) / 12) : 1;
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
const strings = []; // note en cours sur chaque corde : une corde ne peut en jouer qu'une à la fois
function damp(s, t) {
  const v = strings[s];
  if (!v || v.t >= t) return;
  v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 0.012);
  try { v.src.stop(Math.min(v.stop, t + 0.12)); } catch {}
  strings[s] = null;
}

// Corde la plus naturelle pour une note seule : la plus grave qui l'atteint sans monter au-delà de la 4e case
const naturalString = midi => { const s = TUNING.findIndex((open, i) => midi >= open && (midi <= open + 4 || i === 5)); return s < 0 ? 0 : s; };
const FORTE = 0.62; // au-dessus : enregistrements joués fort
export function playNote(t, midi, { timbre = 'acoustic', vel = 0.7, dur = 1.5, muted = false, string = null } = {}) {
  ensureCtx();
  setAmp(timbre, lastStyle);
  const layer = vel >= FORTE ? 1 : 0;
  let src = sampleSrc(BANK[timbre], midi, layer, string ?? naturalString(midi)), peak = vel * (layer ? 1.25 : 1.7), first = null;
  if (!src) {
    src = ctx.createBufferSource(); src.buffer = ksBuffer(midi, timbre); src.offset = 0;
    peak = vel * 0.32 * TIMBRE[timbre].gain; first = filter('lowpass', TIMBRE[timbre].lp); load(BANK[timbre]);
  }
  if (muted) first = filter('lowpass', 1100);
  const g = ctx.createGain(), end = t + (muted ? 0.045 : dur), stop = end + 0.4;
  g.gain.setValueAtTime(peak, t);
  g.gain.setTargetAtTime(0, end, muted ? 0.018 : 0.06); // le doigt relâche la corde
  chain(src, ...(first ? [first] : []), g, buses.guitarIn);
  if (string !== null) { damp(string, t); strings[string] = { src, g, t, stop }; }
  src.start(t, src.offset); src.stop(stop);
}
// Cordes étouffées frappées
function chuck(t, ev, timbre, vel) {
  for (let s = 0; s < 6; s++) damp(s, t);
  const src = timbre === 'strat' || timbre === 'lespaul' ? sampleSrc('etouffe', 0) : null;
  if (src) { const g = level(vel * 1.6); chain(src, filter('highpass', 220), g, buses.guitarIn); src.start(t, src.offset); return; }
  ev.notes.forEach((n, i) => playNote(t + i * 0.005, TUNING[n.s] + 7, { timbre, vel: vel * 0.7, muted: true }));
  const n = noiseSrc(0.03), g = ctx.createGain();
  g.gain.setValueAtTime(0.03, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.03);
  chain(n, filter('bandpass', timbre === 'nylon' ? 900 : 2200, 0, 0.8), g, buses.guitarIn);
  n.start(t); n.stop(t + 0.03);
}

// Accords secs : dans ces styles la main gauche se relâche aussitôt l'accord joué (durée en temps)
const SHORT = { reggae: 0.35, manouche: 0.6, funk: 0.5 };
// Joue un événement de rythmique (gratté, pincé…) à l'instant t
export function playGuitarEvent(t, ev, timbre, stepDur, style, beat = stepDur * 2, step = 0) {
  ensureCtx();
  // l'accent tombe sur le temps, le premier de la mesure un peu plus ; le reste est plus léger
  const accent = step === 0 ? 1.1 : step % 4 === 0 ? 1 : 0.86;
  const start = t + (Math.random() - 0.5) * 0.01;
  if (ev.type === 'chuck') { chuck(start, ev, timbre, 0.5 * accent); return; }
  const notes = ev.notes.filter(n => n.f !== 'x').map(n => ({ s: n.s, midi: TUNING[n.s] + n.f }));
  const up = ev.type === 'up', strum = up || ev.type === 'down';
  const order = notes.sort((a, b) => up ? b.s - a.s : a.s - b.s);
  // le médiator traverse les cordes : plus le tempo est lent, plus le geste est ample
  const spread = strum ? Math.min(timbre === 'nylon' ? 0.02 : 0.016, beat * 0.022) : notes.length > 1 ? 0.004 : 0;
  const vel = (up ? 0.5 : strum || ev.type === 'boogie' ? 0.7 : 0.58) * accent * (0.94 + Math.random() * 0.12);
  const dur = ev.type === 'boogie' ? stepDur * 0.9 : SHORT[style] && notes.length > 2 ? SHORT[style] * beat : Math.max(1.2, beat * 4);
  // nouvelle mesure ou gratté vers le bas : les cordes que l'accord ne joue pas s'arrêtent
  if (step === 0 || ev.type === 'down') for (let s = 0; s < 6; s++) if (!notes.some(n => n.s === s)) damp(s, start);
  order.forEach((n, i) => playNote(start + i * spread * (0.8 + Math.random() * 0.4), n.midi,
    { timbre, vel: vel * (strum ? 0.8 : 1) * (1 - i * 0.025) * (0.92 + Math.random() * 0.16) , dur, string: n.s }));
}

export function strumChord(frets, timbre = 'acoustic') {
  ensureCtx();
  whenReady(timbre, () => {
    const t = ctx.currentTime + 0.02;
    frets.forEach((f, s) => { if (f >= 0) playNote(t + s * 0.03, TUNING[s] + f, { timbre, vel: 0.6 + Math.random() * 0.06, dur: 3.2, string: s }); else damp(s, t); });
  });
}
export function playMidiSeq(midis, timbre = 'acoustic', gap = 0.32) {
  ensureCtx();
  whenReady(timbre, () => {
    const t0 = ctx.currentTime + 0.05;
    midis.forEach((m, i) => playNote(t0 + i * gap, m, { timbre, vel: 0.6, dur: gap * 1.6 }));
  });
}

// ---------------- Basse
const BASS_LEVEL = 1.1;
function bassNote(t, midi, dur, vel = 0.8) {
  const s = [28, 33, 38, 43].findIndex((open, i) => midi <= open + 4 || i === 3); // corde naturelle de la note
  const src = sampleSrc(bassBank(), midi, 0, s);
  if (!src) return synthBass(t, midi, dur, vel);
  const g = ctx.createGain(), end = t + Math.max(0.07, dur);
  g.gain.setValueAtTime(vel * BASS_LEVEL * (0.93 + Math.random() * 0.14), t);
  g.gain.setTargetAtTime(0, end - 0.03, 0.025); // la main gauche étouffe avant la note suivante
  chain(src, g, buses.bassIn);
  src.start(t, src.offset); src.stop(end + 0.25);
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
  setAmp(song.timbre, song.style);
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
          playGuitarEvent(t0 + step * sd + swingOffset(step), ev, song.timbre, sd * mult, song.style, sd * 4, step);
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

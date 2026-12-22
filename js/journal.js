// Journal de pratique : temps joué, grilles travaillées, accords rencontrés, oreille.
// Tout reste dans le téléphone (localStorage). Sert aussi à proposer « la suite logique ».
import { getProgress, exercisesFor } from './exercises.js';

const KEY = 'glab2_journal';
const LV = { deb:0, int:1, adv:2 };
const blank = () => ({ days: {}, grids: [], quals: {}, chords: {}, methods: {}, styles: {}, artists: {}, ear: {}, impro: 0, stage: 0, progTempo: 0 });
let J = load();

function load() {
  try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { return blank(); }
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(J)); } catch {} }
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function data() { return J; }

// ---------------------------------------------------------------- enregistrement
// Temps de pratique en secondes, par jour et par activité (grid, impro, exo, ear)
export function addTime(sec, kind = 'grid') {
  const d = J.days[today()] || (J.days[today()] = { s: 0 });
  d.s += sec; d[kind] = (d[kind] || 0) + sec;
  persist();
}
// Une grille compte comme « travaillée » quand on l'a jouée en entier au moins une fois
export function logGrid(song, extra) {
  const sig = song.chords.map(c => c.name).join(' ');
  const g = Object.assign({ d: Date.now(), t: song.title, sig, method: song.method, style: song.style, artist: song.artist, guitar: song.guitar, level: song.level,
    names: [...new Set(song.chords.map(c => c.name))], qs: [...new Set(song.chords.map(c => c.q))] }, extra);
  J.grids = [g].concat(J.grids.filter(x => x.sig !== sig)).slice(0, 30);
  song.chords.forEach(c => { J.quals[c.q] = (J.quals[c.q] || 0) + 1; J.chords[c.name] = (J.chords[c.name] || 0) + 1; });
  if (song.artist) J.artists[song.artist] = (J.artists[song.artist] || 0) + 1;
  if (!['custom', 'artist'].includes(song.method)) J.methods[song.method] = (J.methods[song.method] || 0) + 1;
  J.styles[song.style] = (J.styles[song.style] || 0) + 1;
  persist();
}
export function logEar(mode, ok) {
  const e = J.ear[mode] || (J.ear[mode] = { ok: 0, tot: 0, last: [] });
  e.tot++; if (ok) e.ok++;
  e.last = e.last.concat(ok ? 1 : 0).slice(-12);
  persist();
}
export function earRate(mode) {
  const e = J.ear[mode];
  if (!e || !e.last.length) return null;
  return Math.round(e.last.reduce((a, b) => a + b, 0) / e.last.length * 100);
}
export function mark(k) { J[k] = (J[k] || 0) + 1; persist(); }
export function resetAll() { J = blank(); persist(); }

// ---------------------------------------------------------------- statistiques
export function streak() {
  let n = 0; const d = new Date();
  if (!(J.days[today(d)]?.s >= 60)) d.setDate(d.getDate() - 1); // la série n'est pas perdue tant que la journée n'est pas finie
  while (J.days[today(d)]?.s >= 60) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
export function week() {
  const out = []; const d = new Date();
  for (let i = 6; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); const k = today(x); out.push({ k, label: 'DLMMJVS'[x.getDay()], s: J.days[k]?.s || 0 }); }
  return out;
}

// ---------------------------------------------------------------- suite logique
// Ordre pédagogique des accords et des méthodes harmoniques
const QUAL_PATH = {
  deb: [['', 'accords majeurs'], ['m', 'accords mineurs'], ['7', 'septièmes de dominante'], ['sus4', 'accords sus4'], ['sus2', 'accords sus2']],
  int: [['maj7', 'accords maj7'], ['m7', 'accords m7'], ['7', 'septièmes de dominante'], ['dim', 'accords diminués'], ['6', 'accords de sixte'], ['add9', 'accords add9']],
  adv: [['m7b5', 'demi-diminués (m7♭5)'], ['9', 'neuvièmes'], ['dim7', 'diminués 7'], ['13', 'treizièmes'], ['7b9', '7♭9'], ['maj9', 'maj9'], ['m9', 'm9'], ['6/9', 'six-neuf']]
};
const METHOD_PATH = {
  deb: ['library', 'functional', 'markov', 'borrow'],
  int: ['library', 'functional', 'markov', 'borrow', 'modal', 'cliche', 'reharm'],
  adv: ['library', 'functional', 'markov', 'borrow', 'modal', 'cliche', 'reharm', 'neo', 'coltrane']
};
const METHOD_WHY = {
  library: 'Les grilles célèbres : la base de milliers de chansons, à connaître par cœur.',
  functional: 'Comprendre tension et repos (tonique, sous-dominante, dominante) : c\'est la grammaire de l\'harmonie.',
  markov: 'Des enchaînements tirés des statistiques d\'un répertoire : pour entendre ce qui est courant ou surprenant.',
  borrow: 'Emprunter un accord au mode mineur donne tout de suite de la couleur (le fameux iv mineur).',
  modal: 'Les vamps modaux : 2 accords, une couleur de mode. Idéal pour improviser.',
  cliche: 'Une voix qui descend ou monte d\'un demi-ton à l\'intérieur d\'un accord : le son des ballades et des génériques.',
  reharm: 'Réharmoniser : remplacer des accords par des substitutions jazz (ii–V, tritons).',
  neo: 'Néo-riemannien : des accords qui changent d\'une seule note, le son des musiques de film.',
  coltrane: 'Cycles de tierces : le défi harmonique de Giant Steps.'
};
export const EAR_PATH = { deb: ['mm', 'cad', 'deg', 'grid', 'iv'], int: ['grid', 'deg', 'cad', 'prog', 'qual', 'iv'], adv: ['prog', 'qual', 'grid', 'iv', 'deg'] };

// Renvoie jusqu'à 3 suggestions variées : { icon, title, why, act }
export function suggestions(S, ctx) {
  const out = [];
  const nGrids = J.grids.length;
  const prog = getProgress();
  const exos = exercisesFor(S.level);
  // 1) Harmonie : une méthode jamais essayée, puis un type d'accord jamais joué
  const m = METHOD_PATH[S.level].find(k => !J.methods[k] && ctx.methods[k]);
  if (nGrids === 0) out.push({ cat: 'h', icon: '🎸', title: 'Joue ta première grille en entier', why: 'Lance « Écouter » ou le mode jeu et joue la grille jusqu\'au bout : elle sera notée dans ton parcours.', act: { type: 'tab', tab: 'prog' } });
  else if (m) out.push({ cat: 'h', icon: '🧠', title: `Découvrir : ${ctx.methods[m].name}`, why: METHOD_WHY[m] || ctx.methods[m].desc, act: { type: 'method', method: m } });
  const q = QUAL_PATH[S.level].find(([k]) => !J.quals[k]);
  if (q && nGrids > 0) out.push({ cat: 'c', icon: '✋', title: `Nouveaux accords : ${q[1]}`, why: 'Tu n\'en as encore jamais joué dans une grille. Les grilles « Grilles célèbres » et « Fonctions tonales » en contiennent souvent.', act: { type: 'method', method: q[0] === 'm7b5' || q[0] === 'dim7' || q[0] === '7b9' ? 'reharm' : 'functional' } });
  // 2) Technique : un exercice pas encore validé
  const ex = exos.find(e => !prog[e.id]);
  if (ex) out.push({ cat: 't', icon: '🎯', title: `Exercice : ${ex.name}`, why: 'Il n\'est pas encore validé. Il reprend les accords de ta grille actuelle.', act: { type: 'exo', id: ex.id } });
  else {
    const slow = exos.filter(e => prog[e.id]?.bpm).sort((a, b) => prog[a.id].bpm - prog[b.id].bpm)[0];
    if (slow) out.push({ cat: 't', icon: '⏩', title: `Accélérer : ${slow.name}`, why: `Ton tempo validé est ${prog[slow.id].bpm} BPM : c'est l'exercice le plus lent. Vise ${prog[slow.id].bpm + 5} BPM.`, act: { type: 'exo', id: slow.id } });
  }
  // 3) Oreille : un mode jamais fait ou en dessous de 70 %
  const earM = EAR_PATH[S.level].filter(k => ctx.ear[k]);
  const weak = earM.find(k => !J.ear[k]) || earM.filter(k => earRate(k) !== null && earRate(k) < 70).sort((a, b) => earRate(a) - earRate(b))[0];
  if (weak) out.push({ cat: 'e', icon: '👂', title: `Oreille : ${ctx.ear[weak].name}`, why: J.ear[weak] ? `Réussite récente : ${earRate(weak)} %. Dix questions par jour suffisent pour progresser.` : 'Tu ne l\'as pas encore essayé. Reconnaître à l\'oreille, c\'est ce qui permet de relever des morceaux.', act: { type: 'ear', mode: weak } });
  // 4) Impro guidée
  if (!J.impro && nGrids > 0) out.push({ cat: 'i', icon: '🎶', title: 'Improviser sur ta grille', why: 'L\'impro guidée montre quoi jouer sur chaque accord pendant que la grille tourne en boucle.', act: { type: 'impro' } });
  // 5) Tempo progressif
  if (nGrids >= 3 && !J.progTempo) out.push({ cat: 't', icon: '🔁', title: 'Boucle avec tempo progressif', why: 'En mode jeu, fais tourner la grille en accélérant de 2 BPM à chaque tour : le moyen le plus sûr de gagner en aisance.', act: { type: 'stage' } });
  // 6) Monter de niveau
  const done = exos.filter(e => prog[e.id]).length;
  if (S.level !== 'adv' && done >= exos.length - 1 && nGrids >= 6) {
    const nx = S.level === 'deb' ? 'int' : 'adv';
    out.unshift({ cat: 'l', icon: '🚀', title: `Passer au niveau ${nx === 'int' ? 'Intermédiaire' : 'Avancé'}`, why: `Tu as validé ${done} exercices sur ${exos.length} et travaillé ${nGrids} grilles : tu es prêt pour des accords plus riches.`, act: { type: 'level', level: nx } });
  }
  // 7) Style pas encore joué, conseillé pour la guitare
  const st = ctx.styles.find(k => !J.styles[k]);
  if (st && nGrids >= 2) out.push({ cat: 's', icon: '🌍', title: `Explorer un style : ${ctx.styleName(st)}`, why: `Conseillé pour ta guitare, pas encore joué. À écouter : ${ctx.infl[st] || ''}.`, act: { type: 'style', style: st } });
  // un seul conseil par catégorie, 3 au maximum
  const seen = new Set(), pick = [];
  for (const s of out) { if (seen.has(s.cat)) continue; seen.add(s.cat); pick.push(s); if (pick.length === 3) break; }
  return pick;
}

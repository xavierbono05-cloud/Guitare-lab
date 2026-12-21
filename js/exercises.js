// Exercices générés à partir de la grille en cours : ils travaillent exactement
// les accords, la gamme et le rythme du morceau, et s'adaptent au niveau.
import { TUNING, mod12, CHORDS, SCALES, noteName, intervalLabel } from './theory.js';
import { renderTabLine } from './rhythm.js';

const LV = { deb:0, int:1, adv:2 };

// Convertit une liste de notes (une par croche) en lignes de tablature
function notesToTab(bars, labels, steps = 8) {
  const per = steps === 16 ? 1 : 2; // mesures par ligne
  const pat = { seq: Array(steps).fill('-').join(' ') };
  const lines = [];
  for (let i = 0; i < bars.length; i += per) {
    const evs = bars.slice(i, i + per).map(b => b.map((n, k) => n ? { step: k, tok: '', type: 'pluck', notes: Array.isArray(n) ? n : [n] } : null).filter(Boolean));
    lines.push(renderTabLine(evs, pat, labels.slice(i, i + per)));
  }
  return lines.join('\n\n');
}
const midiOf = n => TUNING[n.s] + n.f;
function audioFromBars(bars, steps = 8) {
  const seq = [];
  bars.forEach((b, bi) => b.forEach((n, k) => { if (n) seq.push({ t: bi * steps + k, midi: (Array.isArray(n) ? n : [n]).map(midiOf) }); }));
  return { seq, steps };
}

// Toutes les positions d'une note (pitch class) dans une fenêtre de cases
function positionsIn(pcs, lo, hi, strings = [0,1,2,3,4,5]) {
  const out = [];
  for (const s of strings) for (let f = Math.max(0, lo); f <= hi; f++) {
    if (pcs.includes(mod12(TUNING[s] + f))) out.push({ s, f, midi: TUNING[s] + f });
  }
  return out.sort((a, b) => a.midi - b.midi || a.s - b.s);
}
// Enlève les doublons de hauteur (garde la position la plus confortable)
function uniqPitch(list) {
  const m = new Map();
  for (const n of list) if (!m.has(n.midi)) m.set(n.midi, n);
  return [...m.values()].sort((a, b) => a.midi - b.midi);
}

export function scaleForProgression(song) {
  if (song.scale) return song.scale;
  if (song.style === 'blues') return song.mode === 'minor' ? 'bluesMin' : 'bluesMin';
  if (song.method === 'neo') return null;
  return song.mode === 'minor' ? 'aeolian' : 'ionian';
}

// ---------------------------------------------------------------------------
export const EXERCISES = [
  {
    id:'changes', name:'Changements d\'accords en 1 minute', lvl:'deb', type:'changes',
    why:'Le principal frein des guitaristes, c\'est la vitesse de changement d\'accord. Compter combien de fois vous enchaînez deux accords en une minute est la méthode la plus efficace pour progresser vite.',
    how:'Lancez le chrono, alternez les deux accords en grattant une fois chacun, comptez les changements propres. Notez votre score : visez +5 à chaque séance.'
  },
  {
    id:'arp', name:'Arpèges des accords de la grille', lvl:'deb', type:'tab',
    why:'Jouer chaque accord note par note vérifie que toutes les cordes sonnent, et entraîne la main droite.',
    how:'Une note par croche, en montant puis en descendant. Gardez les doigts de la main gauche posés pendant toute la mesure.',
    build(song) {
      const bars = [], labels = [];
      song.chords.forEach(c => {
        const pl = []; for (let s = 0; s < 6; s++) if (c.v.frets[s] >= 0) pl.push({ s, f: c.v.frets[s] });
        const up = pl, down = pl.slice(0, -1).reverse().slice(0, Math.max(0, 8 - up.length));
        let seq = up.concat(down);
        while (seq.length < 8) seq = seq.concat(up).slice(0, 8);
        bars.push(seq.slice(0, 8)); labels.push([c.name]);
      });
      return { tab: notesToTab(bars, labels), audio: audioFromBars(bars), bpm: [60, 70, 80, 90, 100, 110, 120] };
    }
  },
  {
    id:'scale', name:'La gamme de la grille, en position', lvl:'deb', type:'tab',
    why:'C\'est la gamme qui « colle » à toute la grille : la connaître dans la position où vous jouez les accords vous permet d\'improviser sans bouger la main.',
    how:'Débutant : montez et descendez. Intermédiaire : par groupes de 3. Avancé : en tierces. Dites le nom des notes à voix haute.',
    build(song, level) {
      const sk = scaleForProgression(song) || 'ionian';
      const iv = SCALES[sk].iv, pcs = iv.map(i => mod12(song.key + i));
      // position : on cherche la tonique sur la 6e corde près de la position moyenne des accords
      const avg = song.chords.reduce((a, c) => a + (c.v.avg || 3), 0) / song.chords.length;
      let p = 0, best = 99;
      for (let f = 0; f <= 12; f++) if (mod12(TUNING[0] + f) === song.key && Math.abs(f - avg) < best) { best = Math.abs(f - avg); p = f; }
      const lo = Math.max(0, p - 1), hi = lo + 4;
      const notes = uniqPitch(positionsIn(pcs, lo, hi));
      let seq;
      if (level === 'deb') seq = notes.concat(notes.slice(0, -1).reverse());
      else if (level === 'int') { seq = []; for (let i = 0; i + 2 < notes.length; i++) seq.push(notes[i], notes[i + 1], notes[i + 2]); }
      else { seq = []; for (let i = 0; i + 2 < notes.length; i++) seq.push(notes[i], notes[i + 2]); }
      const bars = [], labels = [];
      for (let i = 0; i < seq.length; i += 8) { bars.push(seq.slice(i, i + 8).map(n => ({ s: n.s, f: n.f }))); labels.push([i === 0 ? `${noteName(song.key, song.flat)} ${SCALES[sk].name}` : '']); }
      return { tab: notesToTab(bars, labels), audio: audioFromBars(bars), bpm: [60, 72, 84, 96, 108, 120],
        extra: `Gamme : <b>${noteName(song.key, song.flat)} ${SCALES[sk].name}</b> — notes : ${pcs.map(pc => noteName(pc, song.flat)).join(' ')} — position : cases ${lo || 'à vide'} à ${hi}.` };
    }
  },
  {
    id:'rhythm', name:'Rythmique du style', lvl:'deb', type:'rhythm',
    why:'La main droite fait le style. Ce motif est celui choisi pour la grille : on le travaille seul, sur un accord, puis sur les changements.',
    how:'1) Sur un seul accord avec le métronome lent. 2) Sur deux accords. 3) Sur toute la grille avec la basse et la batterie. Augmentez de 5 BPM quand c\'est propre 3 fois de suite.'
  },
  {
    id:'posarp', name:'Arpèges dans une seule position', lvl:'int', type:'tab',
    why:'Les notes des accords sont la base de l\'improvisation mélodique. Ici, la main reste dans 5 cases et vous trouvez les notes de chaque accord au même endroit : c\'est ce que font les improvisateurs.',
    how:'Montez l\'arpège de chaque accord (R-3-5-7) puis redescendez. Repérez la tierce de chaque accord : c\'est la note qui « dit » l\'accord.',
    build(song) {
      const avg = Math.round(song.chords.reduce((a, c) => a + (c.v.avg || 3), 0) / song.chords.length);
      const lo = Math.max(1, avg - 2), hi = lo + 4;
      const bars = [], labels = [];
      let last = null;
      song.chords.forEach(c => {
        const pcs = CHORDS[c.q].iv.slice(0, 4).map(i => mod12(c.root + i));
        const notes = uniqPitch(positionsIn(pcs, lo, hi));
        // partir de la note de l'accord la plus proche de la dernière jouée (conduite des voix)
        let start = 0;
        if (last) { let bd = 99; notes.forEach((n, i) => { const d = Math.abs(n.midi - last.midi); if (d < bd && i <= notes.length - 4) { bd = d; start = i; } }); }
        let seq = notes.slice(start, start + 5);
        seq = seq.concat(seq.slice(0, -1).reverse()).slice(0, 8);
        while (seq.length < 8) seq.push(seq[seq.length - 1]);
        last = seq[7];
        bars.push(seq.map(n => ({ s: n.s, f: n.f }))); labels.push([c.name]);
      });
      return { tab: notesToTab(bars, labels), audio: audioFromBars(bars), bpm: [60, 70, 80, 90, 100], extra: `Position fixe : cases ${lo} à ${hi}.` };
    }
  },
  {
    id:'guide', name:'Notes guides : tierces et septièmes', lvl:'int', type:'tab',
    why:'La tierce et la septième définissent la couleur de chaque accord. En passant d\'un accord à l\'autre, elles ne bougent que d\'un demi-ton ou d\'un ton : jouer cette « ligne de guide » vous fait entendre l\'harmonie de l\'intérieur.',
    how:'Jouez les deux notes ensemble (blanche) puis séparément. Ensuite, essayez de chanter la ligne du dessus.',
    build(song) {
      const bars = [], labels = [];
      let prev = null;
      song.chords.forEach(c => {
        const iv = CHORDS[c.q].iv;
        const third = iv.find(i => i === 3 || i === 4 || i === 5) ?? iv[1];
        const sev = iv.find(i => i === 10 || i === 11 || i === 9) ?? iv.find(i => i === 6 || i === 7 || i === 8);
        const a = mod12(c.root + third), b = mod12(c.root + sev);
        // cherche une paire (3ce, 7e) sur deux cordes voisines parmi D-G-B
        let best = null, bd = 1e9;
        for (const s1 of [2, 3]) for (let f1 = 1; f1 <= 12; f1++) for (const s2 of [s1 + 1]) for (let f2 = Math.max(1, f1 - 3); f2 <= f1 + 3; f2++) {
          const p1 = mod12(TUNING[s1] + f1), p2 = mod12(TUNING[s2] + f2);
          if (!((p1 === a && p2 === b) || (p1 === b && p2 === a))) continue;
          const m = (f1 + f2) / 2;
          const d = prev ? Math.abs(TUNING[s1] + f1 - prev[0]) + Math.abs(TUNING[s2] + f2 - prev[1]) : Math.abs(m - 5);
          if (d < bd) { bd = d; best = [{ s: s1, f: f1 }, { s: s2, f: f2 }]; }
        }
        if (!best) best = [{ s: 2, f: 0 }];
        prev = best.map(midiOf);
        const bar = new Array(8).fill(null);
        bar[0] = best; bar[4] = best[0]; bar[6] = best[1] || best[0];
        bars.push(bar);
        labels.push([`${c.name} (${intervalLabel(third, c.q)}+${intervalLabel(sev, c.q)})`]);
      });
      return { tab: notesToTab(bars, labels), audio: audioFromBars(bars), bpm: [60, 70, 80, 90] };
    }
  },
  {
    id:'target', name:'Improvisation ciblée', lvl:'adv', type:'tab',
    why:'Technique des jazzmen : on arrive sur une note de l\'accord (la tierce) au temps 1. Pour la mettre en valeur, on l\'« encadre » juste avant : une note de la gamme au-dessus, puis un demi-ton au-dessous.',
    how:'Jouez la ligne écrite, puis improvisez en gardant seulement la règle : tierce de l\'accord au temps 1, encadrement sur les deux dernières croches de la mesure précédente.',
    build(song) {
      const avg = Math.round(song.chords.reduce((a, c) => a + (c.v.avg || 3), 0) / song.chords.length);
      const lo = Math.max(1, avg - 2), hi = lo + 5;
      const sk = scaleForProgression(song) || 'ionian';
      const scalePcs = SCALES[sk].iv.map(i => mod12(song.key + i));
      const bars = [], labels = [];
      let cur = 62;
      song.chords.forEach((c, i) => {
        const iv = CHORDS[c.q].iv;
        const tgtPcs = [iv[1], iv[3] ?? iv[2]].map(x => mod12(c.root + x));
        const cands = uniqPitch(positionsIn(tgtPcs, lo, hi, [1,2,3,4,5]));
        const tgt = cands.reduce((b, n) => Math.abs(n.midi - cur) < Math.abs(b.midi - cur) ? n : b, cands[0]);
        // ligne : cible (temps 1), puis descente dans la gamme, puis approche chromatique de la cible suivante
        const next = song.chords[(i + 1) % song.chords.length];
        const nIv = CHORDS[next.q].iv;
        const nT = uniqPitch(positionsIn([mod12(next.root + nIv[1])], lo, hi, [1,2,3,4,5]));
        const nTgt = nT.reduce((b, n) => Math.abs(n.midi - tgt.midi) < Math.abs(b.midi - tgt.midi) ? n : b, nT[0] || tgt);
        const pool = uniqPitch(positionsIn(scalePcs.concat(tgtPcs), lo, hi, [1,2,3,4,5]));
        const idx = pool.findIndex(n => n.midi === tgt.midi);
        const at = k => pool[Math.max(0, Math.min(pool.length - 1, idx + k))] || tgt;
        // vague autour de la cible, puis « encadrement » de la cible suivante : note de gamme au-dessus, demi-ton au-dessous
        const line = [0, -1, -2, -1, 0, 1].map(at);
        const above = pool.find(n => n.midi > nTgt.midi) || nTgt;
        const below = positionsIn([mod12(nTgt.midi - 1)], lo - 1, hi + 1, [1,2,3,4,5]).find(n => n.midi === nTgt.midi - 1) || above;
        line.push(above, below);
        cur = nTgt.midi;
        bars.push(line.map(n => ({ s: n.s, f: n.f }))); labels.push([c.name]);
      });
      return { tab: notesToTab(bars, labels), audio: audioFromBars(bars), bpm: [60, 70, 80, 90, 100] };
    }
  }
];

export function exercisesFor(level) { return EXERCISES.filter(e => LV[e.lvl] <= LV[level]); }

// ---------------------------------------------------------------------------
// Exercice « à la manière de » : la phrase d'un artiste (voir artists.js) posée sur les accords de la grille
const near = (list, midi) => list.reduce((b, n) => !b || Math.abs(n.midi - midi) < Math.abs(b.midi - midi) ? n : b, null);
export function artistExercise(a) {
  const x = a.exo, steps = x.steps || 8;
  return { id: 'art-' + a.id, name: x.name, lvl: x.lvl, type: 'tab', why: x.why, how: x.how, artist: a.name,
    build(song) {
      const chords = song.chords.slice(0, 8);
      const avg = Math.round(chords.reduce((s, c) => s + (c.v.avg || 3), 0) / chords.length);
      const lo = Math.max(1, avg - 2), hi = lo + 4;
      const strs = x.oct ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5];
      const grid = SCALES[a.scales.find(k => SCALES[k] && gridFits(SCALES[k].iv, song))] || SCALES[scaleForProgression(song) || 'ionian'];
      const target = c => { const iv = CHORDS[c.q].iv; return mod12(c.root + (x.t === '3' ? iv.find(i => i >= 2 && i <= 5) ?? iv[1] : 0)); };
      let cur = x.t === 'R' ? 52 : 62;
      const spots = chords.map(c => { // note visée de chaque accord, la plus proche de la précédente
        const n = near(positionsIn([target(c)], lo, hi, strs), (cur + 60) / 2); cur = n.midi; return n;
      });
      const bars = [], labels = [];
      chords.forEach((c, i) => {
        const iv = CHORDS[c.q].iv, next = spots[(i + 1) % spots.length];
        const minor = iv.includes(3) && !iv.includes(4) || c.q === '5';
        const played = c.v.frets.map((f, s) => ({ s, f, midi: TUNING[s] + f })).filter(n => n.f >= 0);
        const bass = played[0], alt = played.slice(1, 4).find(n => mod12(n.midi - bass.midi) === 7) || played[1];
        let pool, zero;
        if (x.pool === 'shape') { pool = played.slice(1); zero = pool.length - 1; }
        else {
          const rel = x.pool === 'arp' ? iv : x.pool === 'grid' ? null : iv.includes(6) ? iv : minor ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9];
          const pcs = (rel ? rel.map(k => mod12(c.root + k)) : grid.iv.map(k => mod12(song.key + k))).concat(target(c));
          pool = uniqPitch(positionsIn(pcs, lo, hi, strs)); zero = pool.findIndex(n => n.midi === spots[i].midi);
        }
        const at = k => pool[Math.max(0, Math.min(pool.length - 1, zero + k))];
        const note = tok => {
          if (tok === '.') return null;
          if (tok === '>') return [pool.find(n => n.midi > next.midi) || next];
          if (tok === '<') return [positionsIn([mod12(next.midi - 1)], lo - 1, hi, strs).find(n => n.midi === next.midi - 1) || next];
          const [p, q] = tok.split('&').map(k => at(+k));
          if (x.oct) { const d = p.s < 2 ? 2 : 3; return [p, { s: p.s + 2, f: p.f + d }]; }
          if (!q || q.midi === p.midi) return [p];
          if (q.s !== p.s) return [p, q];
          // deux notes sur la même corde : la plus grave se joue sur la corde d'en dessous
          const [low, high] = p.midi < q.midi ? [p, q] : [q, p];
          const other = positionsIn([mod12(low.midi)], lo, hi + 3, [low.s - 1]).find(n => n.midi === low.midi);
          return other ? [other, high] : [p];
        };
        const seq = (i % 2 ? x.b : x.a).split(' ').map(note);
        if (x.bass) x.bass.split(' ').forEach((k, j) => { if (k !== '.') seq[j] = [k === 'A' ? alt : bass].concat((seq[j] || []).filter(n => n.s !== (k === 'A' ? alt : bass).s)); });
        bars.push(seq.map(l => l && l.map(n => ({ s: n.s, f: n.f }))));
        labels.push([c.name]);
      });
      const start = Math.max(40, Math.round(a.bpm * 0.5 / 5) * 5);
      return { tab: notesToTab(bars, labels, steps), audio: audioFromBars(bars, steps), bpm: [0, 10, 20, 30, 40].map(d => start + d) };
    } };
}
// La gamme convient-elle à toutes les fondamentales de la grille ?
function gridFits(iv, song) { return song.chords.every(c => iv.includes(mod12(c.root - song.key))); }

// Suivi de progression (stocké sur l'appareil)
const PKEY = 'glab2_progress';
export function getProgress() { try { return JSON.parse(localStorage.getItem(PKEY)) || {}; } catch { return {}; } }
export function saveProgress(id, data) {
  const p = getProgress(); p[id] = Object.assign(p[id] || {}, data, { date: Date.now() });
  try { localStorage.setItem(PKEY, JSON.stringify(p)); } catch {}
  return p[id];
}

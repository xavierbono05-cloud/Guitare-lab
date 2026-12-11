// Moteur de voicings : calcule des doigtés jouables à partir de la théorie,
// adaptés au type de guitare, au style et au niveau. Les doigtés sont toujours justes :
// chaque note jouée appartient à l'accord demandé.
import { CHORDS, TUNING, mod12 } from './theory.js';

// Profil de jeu selon guitare + style + niveau
export function profileFor(guitar, style, level, q) {
  const p = { minStr: 4, maxStr: 6, strings: [0,1,2,3,4,5], allowSkip: false, openBonus: 0, posTarget: 3,
              posWeight: 0.6, rootBass: true, maxStretch: level === 'deb' ? 3 : 4, barrePenalty: level === 'deb' ? 4 : 1,
              fullBonus: 0.8, label: '' };
  if (guitar === 'acoustic') {
    Object.assign(p, { minStr: level === 'deb' ? 4 : 4, openBonus: 2.2, posTarget: 1, posWeight: 0.9, fullBonus: 1.2,
      label: 'Accords ouverts et cordes à vide qui résonnent : idéal en folk.' });
    if (style === 'fingerstyle' || style === 'ballade') p.openBonus = 2.6;
  } else if (guitar === 'nylon') {
    Object.assign(p, { minStr: 4, maxStr: 5, allowSkip: true, openBonus: 0.6, posTarget: 4, posWeight: 0.5, fullBonus: 0.2,
      label: 'Voicings à 4 voix sans doublure, joués aux doigts (p-i-m-a) : couleur bossa/jazz.' });
  } else if (guitar === 'strat') {
    Object.assign(p, { posTarget: 6, posWeight: 0.45, openBonus: level === 'deb' ? 0.2 : -0.6, fullBonus: 0.3,
      label: 'Voicings serrés dans le milieu du manche : son clair et précis.' });
    if (['funk','reggae','neosoul'].includes(style) && !/^(9|13|7#9|m9|m11)$/.test(q)) {
      Object.assign(p, { strings: [2,3,4,5], minStr: 3, maxStr: 4, rootBass: false, posTarget: 8, fullBonus: 0,
        label: 'Petites triades et accords sur les cordes aiguës : le son « cocotte » de la Strat.' });
    }
  } else if (guitar === 'lespaul') {
    Object.assign(p, { posTarget: 5, posWeight: 0.4, openBonus: -0.5, fullBonus: 0.5,
      label: 'Barrés et power chords bien pleins : sustain et saturation de la Les Paul.' });
    if (q === '5') Object.assign(p, { minStr: 2, maxStr: 3, strings: [0,1,2,3], fullBonus: 0.4,
      label: 'Power chords (fondamentale + quinte) : clairs même avec beaucoup de saturation.' });
  }
  if (q === '5' && guitar !== 'lespaul') Object.assign(p, { minStr: 2, maxStr: 3, strings: [0,1,2,3], openBonus: Math.max(p.openBonus, 0), fullBonus: 0.4,
    label: 'Power chords (fondamentale + quinte) : le son du rock, du punk et du metal.' });
  if (level === 'deb') { p.maxStretch = 3; }
  return p;
}

const cache = new Map();

// Retourne une liste de voicings triés (meilleur d'abord). Chaque voicing : { frets:[6], score, pos }
export function findVoicings(rootPc, q, prof, limit = 8) {
  const key = rootPc + '|' + q + '|' + JSON.stringify(prof);
  if (cache.has(key)) return cache.get(key);
  const ch = CHORDS[q];
  const tones = new Set(ch.iv.map(i => mod12(rootPc + i)));
  const req = ch.req.map(i => mod12(rootPc + i));
  const rootPcN = mod12(rootPc);
  const out = [];
  const seen = new Set();

  for (let base = 0; base <= 12; base++) {
    // options par corde : -1 (étouffée), 0 (à vide si note de l'accord), frettes base..base+maxStretch
    const opts = TUNING.map((open, s) => {
      const o = [-1];
      if (!prof.strings.includes(s)) return o;
      if (tones.has(mod12(open)) && prof.openBonus > -0.5) o.push(0);
      for (let f = Math.max(1, base); f <= base + prof.maxStretch; f++) if (tones.has(mod12(open + f))) o.push(f);
      return o;
    });
    const cur = new Array(6);
    const rec = s => {
      if (s === 6) { evaluate(cur.slice()); return; }
      for (const f of opts[s]) { cur[s] = f; rec(s + 1); }
    };
    rec(0);
  }

  function evaluate(fr) {
    const played = [];
    for (let s = 0; s < 6; s++) if (fr[s] >= 0) played.push(s);
    const n = played.length;
    if (n < prof.minStr || n > prof.maxStr) return;
    // trous (cordes étouffées entre deux cordes jouées)
    let gaps = 0;
    for (let s = played[0]; s <= played[n - 1]; s++) if (fr[s] < 0) gaps++;
    if (gaps > (prof.allowSkip ? 1 : 0)) return;
    const pcs = played.map(s => mod12(TUNING[s] + fr[s]));
    for (const r of req) if (!pcs.includes(r)) return;
    const bass = pcs[0];
    if (prof.rootBass && bass !== rootPcN) return;
    const fretted = played.filter(s => fr[s] > 0).map(s => fr[s]);
    const minF = fretted.length ? Math.min(...fretted) : 0;
    const maxF = fretted.length ? Math.max(...fretted) : 0;
    if (maxF - minF > prof.maxStretch - 1) return;
    // doigts : les notes sur la frette la plus basse peuvent être barrées
    const atMin = fretted.filter(f => f === minF).length;
    let fingers = fretted.length;
    let barre = false;
    if (atMin >= 2 && fretted.length > 4) { fingers = fretted.length - atMin + 1; barre = true; }
    else if (atMin >= 3) { fingers = fretted.length - atMin + 1; barre = true; }
    if (fingers > 4) return;
    // une barre doit couvrir toutes les cordes entre ses extrémités sans note plus basse dessous
    if (barre) {
      const bs = played.filter(s => fr[s] === minF);
      for (let s = bs[0]; s <= bs[bs.length - 1]; s++) if (fr[s] >= 0 && fr[s] < minF) return;
    }
    // pas de corde à vide si la position est haute (difficile et sonne étrangement)
    const opens = played.filter(s => fr[s] === 0).length;
    if (opens && maxF > 4) return;
    const k = fr.join(',');
    if (seen.has(k)) return;
    seen.add(k);

    const avg = fretted.length ? fretted.reduce((a, b) => a + b, 0) / fretted.length : 0;
    let score = Math.abs(avg - prof.posTarget) * prof.posWeight;
    score -= opens * prof.openBonus;
    score -= n * prof.fullBonus;
    if (barre) {
      score += prof.barrePenalty;
      // note grave jouée hors de la barre, côté basses : extension inconfortable
      const bs = played.filter(s => fr[s] === minF);
      if (played.some(s => s < bs[0] && fr[s] > minF)) score += 2.5;
    }
    score += (maxF - minF) * 0.6;
    score += gaps * 1.5;
    if (!prof.rootBass && bass !== rootPcN) score += 0.8; // renversement : légère pénalité
    // éviter la tierce doublée et les notes facultatives en surnombre
    const thirdCount = pcs.filter(p => p === mod12(rootPc + 3) || p === mod12(rootPc + 4)).length;
    if (thirdCount > 1) score += 1.2;
    // la note la plus aiguë : préférer une note caractéristique en haut pour les accords enrichis
    if (fingers === 4) score += 0.5;
    out.push({ frets: fr, score, pos: minF, avg, barre });
  }

  out.sort((a, b) => a.score - b.score);
  const res = out.slice(0, limit);
  cache.set(key, res);
  return res;
}

// Choisit, pour une suite d'accords, la combinaison de voicings qui minimise
// à la fois la difficulté et les déplacements de la main (conduite des voix).
export function voiceProgression(chords, profFn) {
  const cands = chords.map(c => {
    let list = findVoicings(c.root, c.q, profFn(c.q), 8);
    if (!list.length) {
      // repli : relâche les contraintes
      const p = Object.assign({}, profFn(c.q), { rootBass: false, allowSkip: true, minStr: 3, maxStretch: 4, strings: [0,1,2,3,4,5] });
      list = findVoicings(c.root, c.q, p, 8);
    }
    return list;
  });
  const n = chords.length;
  const cost = [], back = [];
  for (let i = 0; i < n; i++) {
    cost.push([]); back.push([]);
    cands[i].forEach((v, j) => {
      if (i === 0) { cost[i][j] = v.score; back[i][j] = -1; return; }
      let best = Infinity, bk = 0;
      cands[i - 1].forEach((u, k) => {
        const c = cost[i - 1][k] + v.score + moveCost(u, v);
        if (c < best) { best = c; bk = k; }
      });
      cost[i][j] = best; back[i][j] = bk;
    });
  }
  const res = new Array(n);
  let j = cost[n - 1].indexOf(Math.min(...cost[n - 1]));
  for (let i = n - 1; i >= 0; i--) { res[i] = cands[i][j] || null; j = back[i][j]; }
  return res;
}

function moveCost(a, b) {
  // distance de la main + nombre de doigts qui bougent
  let moved = 0;
  for (let s = 0; s < 6; s++) if (a.frets[s] !== b.frets[s]) moved++;
  return Math.abs(a.avg - b.avg) * 0.9 + moved * 0.15;
}

export function fretsToString(fr) { return fr.map(f => f < 0 ? 'x' : f).join('-'); }

// Accompagnement : grooves de batterie et lignes de basse par style, avec variantes et relances.
// Pour chaque style : une version principale (…) et une variante (…_B) sur 16 doubles croches.
// Pour ajouter un style : le renseigner dans BASS, BASS_B, GROOVES et GROOVES_B.

// Lignes de basse par style, sur une grille de 16 doubles croches : [pas, intervalle, durée en pas]
// Intervalles : 0 = fondamentale, 7 = quinte, 12 = octave, 'A' = note d'approche vers l'accord suivant, 'W' = walking, 'B' = un ton sous l'accord suivant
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
// Variante de chaque ligne, qui amène plus souvent l'accord suivant
const BASS_B = {
  pop:        [[0,0,4],[4,0,2],[6,7,2],[8,0,4],[12,0,2],[14,'A',2]],
  rock:       [[0,0,2],[2,0,2],[4,0,2],[6,0,2],[8,0,2],[10,0,2],[12,7,2],[14,'A',2]],
  blues:      [[0,0,3],[4,4,3],[8,7,3],[12,10,3]],
  funk:       [[0,0,2],[4,12,1],[6,10,1],[7,0,1],[10,7,1],[11,10,1],[14,'A',2]],
  jazz:       'W',
  bossa:      [[0,0,6],[6,0,2],[8,7,6],[14,'A',2]],
  neosoul:    [[0,0,3],[3,12,2],[6,10,2],[10,7,3],[14,'A',2]],
  reggae:     [[0,0,3],[4,0,2],[6,7,2],[10,0,3],[14,7,2]],
  flamenco:   [[0,0,3],[3,7,3],[8,0,4],[12,12,2],[14,'A',2]],
  ballade:    [[0,0,6],[6,7,2],[8,12,4],[12,7,4]],
  fingerstyle:[[0,0,8],[8,7,6],[14,'A',2]],
  country:    [[0,0,4],[8,7,4],[12,'B',2],[14,'A',2]],
  gospel:     [[0,0,4],[4,7,2],[6,12,4],[12,'B',2],[14,'A',2]],
  metal:      [[0,0,1],[2,0,1],[3,0,1],[4,0,2],[6,0,2],[8,0,1],[10,0,1],[11,0,1],[12,0,2],[14,'A',2]],
  punk:       [[0,0,2],[2,0,2],[4,0,2],[6,0,2],[8,7,2],[10,7,2],[12,'B',2],[14,'A',2]],
  manouche:   'W',
  celtic:     [[0,0,4],[4,7,4],[8,0,4],[12,7,2],[14,'A',2]],
  latin:      [[3,0,3],[6,7,2],[11,0,2],[14,'A',2]],
  lofi:       [[0,0,4],[5,7,2],[10,12,4],[14,'A',2]],
  cinema:     [[0,0,8],[8,0,8]],
  afro:       [[0,0,2],[3,0,1],[6,7,2],[8,0,2],[11,12,1],[14,7,2]],
  chanson:    [[0,0,6],[8,7,4],[12,'B',2],[14,'A',2]]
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
// Variante de chaque groove, jouée une mesure sur deux ou presque : même balancement, accents déplacés
const GROOVES_B = {
  pop:        { kick:'9..5..6.9.......', snare:'....9.......9..3', hat:'6.4.6.4.6.4.6.o.' },
  rock:       { kick:'9.5...9.9.9.....', snare:'....9.......9...', hat:'7.7.7.7.7.7.7.o.' },
  blues:      { kick:'8.....5.7.......', snare:'....8.....2.8...', ride:'7...5.7.7...5.7.' },
  funk:       { kick:'9..6....9.6..5..', snare:'..3.9..3.3..9...', hat:'5454o45454545454' },
  jazz:       { kick:'3.........3.....', snare:'......2.......3.', hat:'....6.......6...', ride:'7...6.6.7.6.6...' },
  bossa:      { kick:'7..6.7..7..6.7..', rim:'..6...6..6..6...', shaker:'5353535353535353' },
  neosoul:    { kick:'9..4....7.5.....', snare:'....8..2....8...', hat:'5.4.5.4.5.45.4.o' },
  reggae:     { kick:'........9.....4.', snare:'........9.......', hat:'..5...5.4.5...5.', rim:'....5..3....5...' },
  flamenco:   { clap:'....7..4....7.4.', kick:'7.......6..4....', shaker:'4.4.4.4.4.4.4.4.' },
  ballade:    { kick:'7.....4.6.......', snare:'........6.......', hat:'4...4...4...4.4.' },
  fingerstyle:{ kick:'5.....3.4.......', shaker:'3.3.3.3.3.3.3.4.' },
  country:    { kick:'8.......8.....5.', snare:'....7..3....7..3', hat:'5.3.5.3.5.3.5.3.' },
  gospel:     { kick:'8.....5.7.......', clap:'....8.......8.4.', hat:'5.4.5.4.5.4.5.o.' },
  metal:      { kick:'9.999.999.999.99', snare:'....9.......9...', hat:'7...7...7...7...' },
  punk:       { kick:'9.9...9.9.9...9.', snare:'....9.......9...', hat:'7.7.7.7.7.7.7.o.' },
  manouche:   { snare:'....4.....2.4...', ride:'6...5.5.6...5...' },
  celtic:     { kick:'7.....5.7.......', rim:'....6.......6.4.', shaker:'4.3.4.3.4.3.4.3.' },
  latin:      { rim:'..7.7...7..7..7.', kick:'6.....6.6.....6.', shaker:'5353535353535353' },
  lofi:       { kick:'8..4....7....5..', snare:'....7.......7..2', hat:'4.3.4.3.4.34.3.4' },
  cinema:     { kick:'7.........4.....', snare:'............5...', shaker:'3...3...3...3.3.' },
  afro:       { kick:'8..6..8...6.6...', rim:'..5...5..5..5...', shaker:'5454545454545454', snare:'....6..3....6...' },
  chanson:    { kick:'6.....3.5.......', rim:'....5.......5.3.' }
};
// Relances de fin de phrase : elles remplacent la 2e moitié de la mesure (pas 8 à 15)
const FILLS = {
  kit: [
    { snare:'........6.6.7788' }, { snare:'........7.......', tomHi:'..........77....', tom:'............7.7.', tomLo:'...............8' },
    { snare:'............7788', kick:'........8.......' }, { tomHi:'........7.7.....', tom:'..........7.....', tomLo:'............8.8.' }
  ],
  swing: [ // croches ternaires seulement
    { snare:'........5...5.7.', ride:'........6.......' }, { snare:'............6.7.', tomLo:'........6.......' }, { tomHi:'........5.5.....', tom:'............6...', tomLo:'..............7.' }
  ],
  perc: [
    { rim:'........6..6.66.' }, { tomHi:'........6.6.....', tom:'............6.6.', shaker:'........4.4.4.4.' }, { rim:'........6.......', tomHi:'...........6.6..', tom:'..............7.' }
  ],
  palmas: [{ clap:'........5.5.6.7.' }, { clap:'........6..6..7.', kick:'........6.......' }],
  soft: [{ rim:'............4.5.' }, { shaker:'........3.3.4.5.' }]
};
const FILL_OF = { blues:'swing', jazz:'swing', manouche:'swing', bossa:'perc', reggae:'perc', celtic:'perc', latin:'perc', afro:'perc', flamenco:'palmas',
  ballade:'soft', fingerstyle:'soft', cinema:'soft', chanson:'soft' };
const CRASH = ['pop','rock','funk','punk','metal','country','gospel']; // styles où la cymbale marque la reprise

const rnd = a => a[Math.floor(Math.random() * a.length)];
// Fin de phrase : dernière mesure de la boucle, ou toutes les 4 mesures dans une grille plus longue
const endsPhrase = ({ bar, total }) => total > 1 && (bar === total - 1 || (bar % 4 === 3 && total - bar > 2));
function read(track, inst, from, to, out) {
  for (let s = from; s < to; s++) {
    const ch = track[s];
    if (!ch || ch === '.') continue;
    out.push(ch === 'o' ? { inst: 'openhat', step: s, vel: 0.6 } : { inst, step: s, vel: +ch / 9 });
  }
}

// Une mesure de batterie. pos = { bar, total, loops, loop } : place de la mesure dans la boucle.
export function drumBar(style, pos, swing = false) {
  const st = GROOVES[style] ? style : 'pop';
  const base = pos.bar % 2 === 1 && Math.random() < 0.75 ? GROOVES_B[st] : GROOVES[st];
  const last = pos.bar === pos.total - 1;
  // relance à chaque fin de boucle, et une fois sur deux aux fins de phrase intermédiaires ; une boucle courte n'en a qu'un tour sur deux
  const fill = endsPhrase(pos) && (last ? pos.total > 2 || pos.loops % 2 === 1 : Math.random() < 0.5)
    ? rnd(FILLS[swing && !FILL_OF[st] ? 'swing' : FILL_OF[st] || 'kit']) : null;
  const hits = [];
  for (const inst in base) read(base[inst], inst, 0, fill ? 8 : 16, hits);
  if (fill) for (const inst in fill) read(fill[inst], inst, 8, 16, hits);
  if (pos.bar === 0 && pos.loops > 0 && CRASH.includes(st)) hits.push({ inst: 'crash', step: 0, vel: 0.8 });
  // jeu humain : la force de chaque coup varie un peu
  return hits.map(h => Object.assign(h, { vel: Math.min(1, h.vel * (0.88 + Math.random() * 0.2)) }));
}

// Une mesure de basse : ligne principale, variante, et approche de l'accord suivant en fin de phrase
export function bassLine(style, pos) {
  const st = BASS[style] ? style : 'pop';
  if (BASS[st] === 'W') return 'W';
  if (endsPhrase(pos)) return BASS_B[st];
  return pos.bar % 2 === 1 && Math.random() < 0.6 ? BASS_B[st] : BASS[st];
}

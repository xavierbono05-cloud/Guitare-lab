// Théorie musicale de base : notes, intervalles, accords, gammes.

export const SHARP = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export const FLAT  = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
export const FR = { C:'Do', 'C#':'Do#', Db:'Réb', D:'Ré', 'D#':'Ré#', Eb:'Mib', E:'Mi', F:'Fa', 'F#':'Fa#', Gb:'Solb', G:'Sol', 'G#':'Sol#', Ab:'Lab', A:'La', 'A#':'La#', Bb:'Sib', B:'Si' };

// Tonalités proposées (nom affiché, pitch class, utilise les bémols ?)
export const KEYS = [
  { n:'C', pc:0, flat:false }, { n:'Db', pc:1, flat:true }, { n:'D', pc:2, flat:false },
  { n:'Eb', pc:3, flat:true }, { n:'E', pc:4, flat:false }, { n:'F', pc:5, flat:true },
  { n:'F#', pc:6, flat:false }, { n:'G', pc:7, flat:false }, { n:'Ab', pc:8, flat:true },
  { n:'A', pc:9, flat:false }, { n:'Bb', pc:10, flat:true }, { n:'B', pc:11, flat:false }
];

export const mod12 = n => ((n % 12) + 12) % 12;
export function noteName(pc, flat) { return (flat ? FLAT : SHARP)[mod12(pc)]; }

// Accords : intervalles, notes indispensables (req) et facultatives (opt) pour le voicing.
// Les intervalles > 12 sont des extensions (9 = 14, 11 = 17, 13 = 21).
export const CHORDS = {
  '':      { iv:[0,4,7],          req:[0,4],        opt:[7],     name:'majeur' },
  'm':     { iv:[0,3,7],          req:[0,3],        opt:[7],     name:'mineur' },
  'dim':   { iv:[0,3,6],          req:[0,3,6],      opt:[],      name:'diminué' },
  'aug':   { iv:[0,4,8],          req:[0,4,8],      opt:[],      name:'augmenté' },
  'sus2':  { iv:[0,2,7],          req:[0,2],        opt:[7],     name:'sus2' },
  'sus4':  { iv:[0,5,7],          req:[0,5],        opt:[7],     name:'sus4' },
  '5':     { iv:[0,7],            req:[0,7],        opt:[],      name:'power chord' },
  '6':     { iv:[0,4,7,9],        req:[0,4,9],      opt:[7],     name:'sixte' },
  'm6':    { iv:[0,3,7,9],        req:[0,3,9],      opt:[7],     name:'mineur sixte' },
  'maj7':  { iv:[0,4,7,11],       req:[0,4,11],     opt:[7],     name:'majeur 7' },
  'm7':    { iv:[0,3,7,10],       req:[0,3,10],     opt:[7],     name:'mineur 7' },
  '7':     { iv:[0,4,7,10],       req:[0,4,10],     opt:[7],     name:'septième de dominante' },
  '7sus4': { iv:[0,5,7,10],       req:[0,5,10],     opt:[7],     name:'7 sus4' },
  'm7b5':  { iv:[0,3,6,10],       req:[0,3,6,10],   opt:[],      name:'demi-diminué' },
  'dim7':  { iv:[0,3,6,9],        req:[0,3,6,9],    opt:[],      name:'diminué 7' },
  'mMaj7': { iv:[0,3,7,11],       req:[0,3,11],     opt:[7],     name:'mineur majeur 7' },
  'add9':  { iv:[0,4,7,14],       req:[0,4,2],      opt:[7],     name:'add9 (avec 9e ajoutée)' },
  '6/9':   { iv:[0,4,7,9,14],     req:[0,4,9,2],    opt:[7],     name:'six-neuf' },
  'maj9':  { iv:[0,4,7,11,14],    req:[0,4,11,2],   opt:[7],     name:'majeur 9' },
  'm9':    { iv:[0,3,7,10,14],    req:[0,3,10,2],   opt:[7],     name:'mineur 9' },
  '9':     { iv:[0,4,7,10,14],    req:[0,4,10,2],   opt:[7],     name:'neuvième de dominante' },
  'm11':   { iv:[0,3,7,10,14,17], req:[0,3,10,5],   opt:[7,2],   name:'mineur 11' },
  '13':    { iv:[0,4,7,10,14,21], req:[0,4,10,9],   opt:[2],     name:'treizième' },
  '7b9':   { iv:[0,4,7,10,13],    req:[0,4,10,1],   opt:[7],     name:'7 bémol 9' },
  '7#9':   { iv:[0,4,7,10,15],    req:[0,4,10,3],   opt:[7],     name:'7 dièse 9 (Hendrix)' },
  'maj7#11':{ iv:[0,4,7,11,18],   req:[0,4,11,6],   opt:[7,2],   name:'majeur 7 #11 (lydien)' }
};

// Nom d'intervalle (en demi-tons, modulo 12) relativement à la fondamentale de l'accord
const IV_NAMES = { 0:'R', 1:'b9', 2:'9', 3:'b3', 4:'3', 5:'11', 6:'b5', 7:'5', 8:'#5', 9:'6', 10:'b7', 11:'7' };
export function intervalLabel(semi, quality) {
  const s = mod12(semi);
  if (s === 3 && quality && /7#9/.test(quality)) return '#9';
  if (s === 9 && quality && /13/.test(quality)) return '13';
  if (s === 9 && quality && /dim7/.test(quality)) return 'bb7';
  if (s === 6 && quality && /#11/.test(quality)) return '#11';
  if (s === 8 && quality === 'aug') return '#5';
  return IV_NAMES[s];
}
// Catégorie de couleur pour l'affichage (fondamentale, tierce, quinte, septième, extension)
export function intervalRole(semi) {
  const s = mod12(semi);
  if (s === 0) return 'R';
  if (s === 3 || s === 4) return '3';
  if (s === 6 || s === 7 || s === 8) return '5';
  if (s === 10 || s === 11) return '7';
  return 'x';
}

export function chordPcs(rootPc, q) { return CHORDS[q].iv.map(i => mod12(rootPc + i)); }

// Simplifie un accord selon le niveau : deb = triades (et 7 de dominante), int = septièmes
const TO_TRIAD = { 'add9':'', 'maj7':'', '6':'', '6/9':'', 'maj9':'', 'maj7#11':'', 'm7':'m', 'm6':'m', 'm9':'m', 'm11':'m', 'mMaj7':'m',
  '9':'7', '13':'7', '7b9':'7', '7#9':'7', 'm7b5':'dim', 'dim7':'dim', '7sus4':'sus4' };
const TO_SEVENTH = { '6/9':'6', 'maj9':'maj7', 'maj7#11':'maj7', 'm9':'m7', 'm11':'m7', '9':'7', '13':'7', '7b9':'7', '7#9':'7' };
export function simplify(q, level) {
  if (level === 'deb') return TO_TRIAD[q] !== undefined ? TO_TRIAD[q] : q;
  if (level === 'int') return TO_SEVENTH[q] !== undefined ? TO_SEVENTH[q] : q;
  return q;
}
// Enrichit un accord de septième selon le style (niveau avancé)
export function enrich(q, style) {
  const table = {
    jazz:    { 'maj7':'maj9', 'm7':'m9', '7':'13', '':'6/9', 'm':'m9' },
    bossa:   { 'maj7':'maj9', 'm7':'m9', '7':'9', '':'6/9', 'm':'m6' },
    neosoul: { 'maj7':'maj9', 'm7':'m11', '7':'9', '':'maj9', 'm':'m9' },
    funk:    { '7':'9', 'm7':'m9', 'm':'m7' },
    blues:   { '7':'9' },
    flamenco:{ '7':'7b9' },
    gospel:  { 'maj7':'maj9', 'm7':'m9', '7':'13', '':'6/9' },
    lofi:    { 'maj7':'maj9', 'm7':'m9', '7':'9', 'm':'m9' },
    manouche:{ '':'6', 'm':'m6', '7':'9' },
    latin:   { '7':'7b9', 'm':'m7' },
    cinema:  { '':'add9', 'm':'m9' }
  }[style];
  return table && table[q] ? table[q] : q;
}

// Gammes et modes
export const SCALES = {
  ionian:     { name:'Ionien (majeur)',       iv:[0,2,4,5,7,9,11] },
  dorian:     { name:'Dorien',                iv:[0,2,3,5,7,9,10] },
  phrygian:   { name:'Phrygien',              iv:[0,1,3,5,7,8,10] },
  lydian:     { name:'Lydien',                iv:[0,2,4,6,7,9,11] },
  mixolydian: { name:'Mixolydien',            iv:[0,2,4,5,7,9,10] },
  aeolian:    { name:'Éolien (mineur naturel)', iv:[0,2,3,5,7,8,10] },
  locrian:    { name:'Locrien',               iv:[0,1,3,5,6,8,10] },
  harmMin:    { name:'Mineur harmonique',     iv:[0,2,3,5,7,8,11] },
  melMin:     { name:'Mineur mélodique',      iv:[0,2,3,5,7,9,11] },
  phrygDom:   { name:'Phrygien dominant (espagnol)', iv:[0,1,4,5,7,8,10] },
  penta:      { name:'Pentatonique majeure',  iv:[0,2,4,7,9] },
  pentaMin:   { name:'Pentatonique mineure',  iv:[0,3,5,7,10] },
  bluesMin:   { name:'Gamme blues',           iv:[0,3,5,6,7,10] },
  bluesMaj:   { name:'Blues majeur',          iv:[0,2,3,4,7,9] },
  altered:    { name:'Altérée',               iv:[0,1,3,4,6,8,10] },
  dimHW:      { name:'Diminuée demi-ton/ton', iv:[0,1,3,4,6,7,9,10] }
};

// Gamme conseillée pour improviser sur un accord, selon sa qualité et sa fonction
export function scaleForChord(q, fnCode) {
  if (fnCode === 'blues') return q.startsWith('m') ? 'pentaMin' : 'mixolydian';
  if (fnCode === 'flam' && (q === '' || q === '7' || q === '7b9')) return 'phrygDom';
  switch (q) {
    case '': case '6': case '6/9': case 'maj7': case 'maj9': return fnCode === 'IV' ? 'lydian' : 'ionian';
    case 'maj7#11': return 'lydian';
    case 'm': case 'm7': case 'm9': case 'm11': case 'm6':
      return fnCode === 'vi' || fnCode === 'i' ? 'aeolian' : (fnCode === 'iii' ? 'phrygian' : 'dorian');
    case '7': case '9': case '13': case '7sus4': case 'sus4': return 'mixolydian';
    case '7b9': return fnCode === 'sec' ? 'phrygDom' : 'dimHW';
    case '7#9': return 'pentaMin';
    case 'm7b5': case 'dim': return 'locrian';
    case 'dim7': return 'dimHW';
    case 'mMaj7': return 'melMin';
    case '5': return 'pentaMin';
    default: return 'ionian';
  }
}

// Fréquence d'une note MIDI
export const midiFreq = m => 440 * Math.pow(2, (m - 69) / 12);

// Accordage standard : MIDI des cordes, de la 6e (grave) à la 1re (aiguë)
export const TUNING = [40, 45, 50, 55, 59, 64];
export const STRING_NAMES = ['E','A','D','G','B','e'];

// Symbole d'accord lisible
export function chordSymbol(rootPc, q, flat) { return noteName(rootPc, flat) + q; }

// Chiffrage romain : degré (en demi-tons depuis la tonique) + qualité
const ROMAN = ['I','bII','II','bIII','III','IV','#IV','V','bVI','VI','bVII','VII'];
export function roman(offset, q) {
  let r = ROMAN[mod12(offset)];
  const SHARPN = { 1:'#I', 3:'#II', 6:'#IV', 8:'#V' };
  if ((q === 'dim7' || q === 'dim') && SHARPN[mod12(offset)]) r = SHARPN[mod12(offset)];
  const minor = q.startsWith('m') && !q.startsWith('maj') || q === 'dim' || q === 'm7b5' || q === 'dim7';
  if (minor) r = r.toLowerCase().replace('b', 'b');
  let suffix = q;
  if (q === 'm') suffix = '';
  else if (q.startsWith('m') && !q.startsWith('maj')) suffix = q.slice(1);
  if (q === 'dim') suffix = '°';
  if (q === 'm7b5') suffix = 'ø7';
  if (q === 'dim7') suffix = '°7';
  return r + suffix;
}

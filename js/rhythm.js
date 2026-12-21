import { TUNING } from './theory.js';
// Motifs rythmiques par style et rendu en tablature.
// Jetons : D = gratté vers le bas, U = vers le haut (cordes aiguës), X = étouffé (chuck),
// B = basse, A = basse alternée, 1/2/3 = 1re/2e/3e corde aiguë jouée, T = pincé des 3 aiguës,
// P = basse + aiguë ensemble, 5/6 = riff boogie (quinte / sixte au-dessus de la basse), - = silence.
// Un jeton composé (ex. "BT") joue plusieurs choses en même temps.

export const PATTERNS = {
  pop: [
    { id:'p1', name:'Noires régulières', lvl:'deb', steps:8, seq:'D - D - D - D -', tip:'Un coup vers le bas par temps. Gardez le bras qui bouge en rythme même sans toucher.' },
    { id:'p2', name:'Pop classique', lvl:'deb', steps:8, seq:'D - D U - U D U', tip:'Le fameux « bas, bas-haut, haut-bas-haut ». Le bras ne s\'arrête jamais : sur les « - », il passe sans toucher.' },
    { id:'p3', name:'Basse + grattés', lvl:'int', steps:8, seq:'B - D U A - D U', tip:'Jouez la basse seule sur 1 et 3, puis grattez les cordes aiguës.' },
    { id:'p4', name:'Pop syncopée', lvl:'int', steps:16, seq:'D - - - D - U - - - U - D - U -', tip:'En doubles croches : comptez « 1-e-et-a ». Les accents tombent à contretemps.' },
    { id:'p5', name:'Accents et chucks', lvl:'adv', steps:16, seq:'D - U - X - U - D - U D X - U -', tip:'Le chuck (X) : main droite qui frappe les cordes étouffées sur le temps 2 et 4, comme une caisse claire.' }
  ],
  rock: [
    { id:'r1', name:'Croches en continu', lvl:'deb', steps:8, seq:'D D D D D D D D', tip:'Huit coups vers le bas, réguliers. Son serré : relâchez un peu la main gauche entre deux accords.' },
    { id:'r2', name:'Rock à contretemps', lvl:'int', steps:8, seq:'D - D U - U D U', tip:'Accent sur les temps 2 et 4.' },
    { id:'r3', name:'Galop palm-mute', lvl:'int', steps:16, seq:'B - B B B - B B B - B B B - B B', tip:'Tranche de la main droite posée sur le chevalet (palm mute), uniquement la basse.' },
    { id:'r4', name:'Riff avec chucks', lvl:'adv', steps:16, seq:'D - - D - - D - X - D - D U X U', tip:'Rythmique syncopée « 3-3-2 » puis chucks. Très rock.' }
  ],
  blues: [
    { id:'b1', name:'Shuffle simple', lvl:'deb', steps:8, swing:true, seq:'D - D - D - D -', tip:'Jouez « ternaire » : chaque temps est divisé en 3 (long-court).' },
    { id:'b2', name:'Boogie (5te / 6te)', lvl:'int', steps:8, swing:true, seq:'5 5 6 6 5 5 6 6', tip:'Le riff boogie : basse + quinte, puis basse + sixte (annulaire). En ternaire.' },
    { id:'b3', name:'Shuffle avec accents', lvl:'adv', steps:8, swing:true, seq:'5 5 6 6 X 5 6 U', tip:'Riff boogie avec un chuck sur le temps 3 et une attaque haute à la fin.' },
    { id:'b4', name:'Blues lent à la basse', lvl:'deb', steps:8, swing:true, seq:'B - D - B - D U', tip:'Basse au pouce sur 1 et 3, accord sur 2 et 4 : la guitare fait la basse et la caisse claire.' },
    { id:'b5', name:'Appel et réponse', lvl:'int', steps:8, swing:true, seq:'B - T - - 1 2 3', tip:'L\'accord pose la question, les trois notes aiguës répondent. Laissez le silence du temps 3.' },
    { id:'b6', name:'Basse continue et pincés', lvl:'adv', steps:8, swing:true, seq:'B 1 BT 2 B 1 BT U', tip:'Pouce régulier sur chaque temps (blues du Delta), les doigts jouent entre les basses.' }
  ],
  funk: [
    { id:'f1', name:'Cocotte croches', lvl:'deb', steps:8, seq:'D X D X D X D X', tip:'Accord sur le temps, chuck à contretemps. Relâchez la main gauche pour étouffer.' },
    { id:'f2', name:'Cocotte doubles croches', lvl:'int', steps:16, seq:'D X U X X U X U D X U X X U D U', tip:'Le bras fait des allers-retours en doubles croches, seuls certains coups sonnent.' },
    { id:'f3', name:'Stabs syncopés', lvl:'adv', steps:16, seq:'T - - T - - T - - T - - T - X X', tip:'Accords très courts (« stabs ») à 3 notes, syncopés.' }
  ],
  jazz: [
    { id:'j1', name:'Quatre temps (pompe)', lvl:'deb', steps:8, swing:true, seq:'D - D - D - D -', tip:'Style Freddie Green : 4 coups par mesure, courts et égaux.' },
    { id:'j2', name:'Charleston', lvl:'int', steps:8, swing:true, seq:'T - - T - - - -', tip:'Temps 1 et le « et » du 2 : la rythmique d\'accompagnement jazz la plus courante.' },
    { id:'j3', name:'Walking + accords', lvl:'adv', steps:8, swing:true, seq:'BT - A - B T A -', tip:'Basse sur chaque temps et accords en contretemps : on joue la basse et la guitare en même temps.' }
  ],
  bossa: [
    { id:'bo1', name:'Bossa simple', lvl:'deb', steps:8, seq:'BT - A T B - AT -', tip:'Pouce sur 1 et 3 (basse alternée), doigts i-m-a en syncopes.' },
    { id:'bo2', name:'Bossa traditionnelle', lvl:'int', steps:16, seq:'BT - - T - - BT - A - T - - T B -', tip:'Le pouce garde le tempo, les doigts jouent le motif décalé de la bossa.' },
    { id:'bo3', name:'Bossa avec anticipation', lvl:'adv', steps:16, seq:'BT - - T - - T - A - - T - - BT -', tip:'Le dernier accord anticipe la mesure suivante : très typique de João Gilberto.' }
  ],
  neosoul: [
    { id:'n1', name:'Accords tenus', lvl:'deb', steps:8, seq:'D - - - D - - U', tip:'Laissez sonner, petit accent en fin de mesure.' },
    { id:'n2', name:'Arpège groove', lvl:'int', steps:16, seq:'B - 3 - 2 1 - 2 B - 3 2 - 1 2 -', tip:'Arpège syncopé : chaque note doit sonner jusqu\'à la suivante.' },
    { id:'n3', name:'Hammer-on soul', lvl:'adv', steps:16, seq:'T - - 1 - 2 T - - - 1 2 - 3 2 1', tip:'Accords pincés puis petites cascades de notes aiguës.' }
  ],
  reggae: [
    { id:'re1', name:'Skank 2 et 4', lvl:'deb', steps:8, seq:'- - T - - - T -', tip:'Accords courts sur les temps 2 et 4, rien sur les temps forts.' },
    { id:'re2', name:'Double skank', lvl:'int', steps:16, seq:'- - - - T - T - - - - - T - T -', tip:'Deux coups rapides (bas-haut) sur les temps 2 et 4.' },
    { id:'re3', name:'One drop + chuck', lvl:'adv', steps:16, seq:'X - - - T - X - X - - - T - X U', tip:'Chucks étouffés et skank : la guitare joue le rôle d\'un charleston.' }
  ],
  flamenco: [
    { id:'fl1', name:'Rasgueado de base', lvl:'deb', steps:8, seq:'D - D - D U D -', tip:'Ouvrez les doigts l\'un après l\'autre vers le bas pour un « rasgueado ».' },
    { id:'fl2', name:'Rumba', lvl:'int', steps:8, seq:'D - X U - U X U', tip:'Le golpe (X) sur les temps 2 et 4 : frappez la table avec les doigts.' },
    { id:'fl3', name:'Rumba arpégée', lvl:'adv', steps:16, seq:'B - 3 2 X - 1 2 A - 3 2 X - D U', tip:'Pouce et doigts alternent avec des golpes.' },
    { id:'fl4', name:'Tangos au pouce', lvl:'deb', steps:8, seq:'X - D - D - D -', tip:'Temps 1 étouffé (golpe), puis trois accords : l\'accent se déplace, c\'est le balancement des tangos.' },
    { id:'fl5', name:'Arpège et golpe', lvl:'int', steps:8, seq:'B 3 2 1 X 2 D U', tip:'Arpège p-i-m-a sur la première moitié, golpe sur le 3, réponse grattée.' },
    { id:'fl6', name:'Rasgueado roulé', lvl:'adv', steps:16, seq:'D - - - D U D U D - X - D U D -', tip:'Le roulement en doubles croches part du petit doigt et finit par l\'index. Restez souple.' }
  ],
  ballade: [
    { id:'ba1', name:'Arpège simple', lvl:'deb', steps:8, seq:'B 3 2 1 A 3 2 1', tip:'Pouce sur la basse, puis i-m-a sur les trois cordes aiguës.' },
    { id:'ba2', name:'Arpège 6/8 « ballade »', lvl:'int', steps:8, seq:'B 3 2 1 2 3 A 3', tip:'Montée-descente : les notes doivent sonner en continu.' },
    { id:'ba3', name:'Arpège + gratté', lvl:'adv', steps:16, seq:'B - 3 - 2 - 1 - D - - U - U D U', tip:'Première moitié arpégée, seconde moitié grattée : idéal pour faire monter un refrain.' }
  ],
  country: [
    { id:'co1', name:'Boom-chick', lvl:'deb', steps:8, seq:'B - D - A - D -', tip:'Basse sur 1 et 3 (en alternant deux cordes graves), gratté court sur 2 et 4.' },
    { id:'co2', name:'Boom-chick avec aller-retour', lvl:'int', steps:8, seq:'B - D U A - D U', tip:'Même principe, avec un coup vers le haut après chaque gratté.' },
    { id:'co3', name:'Travis country', lvl:'adv', steps:16, seq:'P - 1 - A - 2 1 B - 1 - A 2 - 1', tip:'Pouce qui alterne sur les temps, index et majeur syncopés.' }
  ],
  gospel: [
    { id:'go1', name:'Accords tenus 2 et 4', lvl:'deb', steps:8, seq:'D - - - D - - -', tip:'Laissez sonner chaque accord, avec un accent sur les temps 2 et 4 dans votre tête.' },
    { id:'go2', name:'Shuffle gospel', lvl:'int', steps:8, swing:true, seq:'D - D U - U D U', tip:'Ternaire : chaque croche est « longue-courte ».' },
    { id:'go3', name:'Arpège + accents', lvl:'adv', steps:16, seq:'B - 3 2 T - - 1 B - 3 2 T - U -', tip:'Arpège à la manière d\'un pianiste : basse, puis voix intérieures, puis accord.' }
  ],
  metal: [
    { id:'me1', name:'Croches palm mute', lvl:'deb', steps:8, seq:'B B B B B B B B', tip:'Tranche de la main posée sur le chevalet, uniquement la corde grave, tout vers le bas.' },
    { id:'me2', name:'Galop', lvl:'int', steps:16, seq:'B - B B B - B B D - - - B - B B', tip:'Croche + deux doubles croches (« ta-ta-ta »), puis accord ouvert.' },
    { id:'me3', name:'Doubles croches + accents', lvl:'adv', steps:16, seq:'B B B B D - B B B B D - B B D -', tip:'Doubles croches en aller-retour sur la corde grave, accords ouverts en accent.' }
  ],
  punk: [
    { id:'pu1', name:'Croches vers le bas', lvl:'deb', steps:8, seq:'D D D D D D D D', tip:'Tout vers le bas, régulier et sans pause.' },
    { id:'pu2', name:'Palm mute puis ouvert', lvl:'int', steps:8, seq:'B B B B D D D D', tip:'Demi-mesure étouffée, demi-mesure ouverte : la dynamique du pop-punk.' },
    { id:'pu3', name:'Syncopes punk', lvl:'adv', steps:16, seq:'D - D - - D - D D - D - - D D D', tip:'Accents décalés avant de revenir aux croches.' }
  ],
  manouche: [
    { id:'ma1', name:'Pompe simple', lvl:'deb', steps:8, swing:true, seq:'B - D - A - D -', tip:'Basse sur 1 et 3, accord court sur 2 et 4.' },
    { id:'ma2', name:'La pompe', lvl:'int', steps:8, swing:true, seq:'D - D U D - D U', tip:'Temps 1 et 3 longs, 2 et 4 très courts (main gauche relâchée), petit aller-retour avant 2 et 4.' },
    { id:'ma3', name:'Pompe avec basse', lvl:'adv', steps:8, swing:true, seq:'B - T U A - T U', tip:'Basse sur 1 et 3, accord pincé court sur 2 et 4.' }
  ],
  celtic: [
    { id:'ce1', name:'Gratté régulier', lvl:'deb', steps:8, seq:'D - D U D - D U', tip:'Régulier, comme une gigue en 4 temps.' },
    { id:'ce2', name:'Arpège bourdon', lvl:'int', steps:8, seq:'B 1 3 1 A 1 3 1', tip:'La corde aiguë revient sans cesse comme un bourdon.' },
    { id:'ce3', name:'Reel', lvl:'adv', steps:16, seq:'D - U D - U D U D - U D - U D U', tip:'Rythme de reel irlandais : rapide, avec des accents décalés.' },
    { id:'ce4', name:'Basse et grattés', lvl:'deb', steps:8, seq:'B - D U B - D U', tip:'Une basse, un aller-retour : l\'accompagnement de base des sessions irlandaises.' },
    { id:'ce5', name:'Bourdon syncopé', lvl:'int', steps:8, seq:'B D U D A U D U', tip:'La basse reste au fond comme un bourdon, les accents tombent entre les temps.' },
    { id:'ce6', name:'Arpège de harpe', lvl:'adv', steps:16, seq:'B - A 3 2 1 2 3 A - 3 2 1 2 3 2', tip:'Notes liées et égales, comme une harpe. Laissez tout résonner.' }
  ],
  latin: [
    { id:'la1', name:'Basse et accord', lvl:'deb', steps:8, seq:'B - - T - - A -', tip:'Basse sur le 1, accord sur le « et » du 2, basse sur le 4.' },
    { id:'la2', name:'Montuno', lvl:'int', steps:16, seq:'T - - T - - T - - T - T - T - -', tip:'Motif syncopé qui suit la clave : il se répète en boucle.' },
    { id:'la3', name:'Boléro', lvl:'adv', steps:16, seq:'B - - - T - T - A - - - T - T -', tip:'Basse sur 1 et 3, accords doux en croches sur 2 et 4.' }
  ],
  lofi: [
    { id:'lo1', name:'Accords tenus', lvl:'deb', steps:8, seq:'D - - - - - D -', tip:'Un accord, laissez sonner, une petite relance à la fin.' },
    { id:'lo2', name:'Arpège paresseux', lvl:'int', steps:16, seq:'B - - 3 - - 2 - - 1 - - 2 - - -', tip:'Notes espacées et en retard : le côté « laid back ».' },
    { id:'lo3', name:'Pincés syncopés', lvl:'adv', steps:16, seq:'T - - - - - T - - T - - - - 1 2', tip:'Accords pincés hors des temps et petite cascade en fin de mesure.' }
  ],
  cinema: [
    { id:'ci1', name:'Accords longs', lvl:'deb', steps:8, seq:'D - - - - - - -', tip:'Un accord par mesure, laissez sonner jusqu\'au bout.' },
    { id:'ci2', name:'Arpège montant', lvl:'int', steps:8, seq:'B A 3 2 1 2 3 A', tip:'Arpège qui monte et redescend, régulier comme une horloge.' },
    { id:'ci3', name:'Ostinato en doubles', lvl:'adv', steps:16, seq:'B 1 2 1 A 1 2 1 B 1 2 1 A 1 2 1', tip:'Motif répétitif en doubles croches : tension continue.' }
  ],
  afro: [
    { id:'af1', name:'Arpège highlife', lvl:'deb', steps:8, seq:'1 2 3 2 1 2 3 2', tip:'Notes piquées sur les trois cordes aiguës, en boucle.' },
    { id:'af2', name:'Picking croisé', lvl:'int', steps:16, seq:'B - 1 2 - 1 3 - A - 1 2 - 1 3 -', tip:'Pouce et doigts s\'entrecroisent : jouez souple et léger.' },
    { id:'af3', name:'Soukous', lvl:'adv', steps:16, seq:'1 2 1 3 1 2 1 3 1 2 1 3 2 1 2 3', tip:'Doubles croches continues sur les aiguës, très légères.' },
    { id:'af4', name:'Bourdon et réponse', lvl:'deb', steps:8, seq:'B - 2 - B 1 2 -', tip:'La basse reste fixe comme un bourdon, deux cordes aiguës répondent.' },
    { id:'af5', name:'Blues du désert', lvl:'int', steps:8, swing:true, seq:'B 2 B 1 B 2 1 2', tip:'Pouce insistant sur la basse et balancement ternaire, comme une marche.' },
    { id:'af6', name:'Afrobeat croisé', lvl:'adv', steps:16, seq:'T - X T - X T - X - T X - T X -', tip:'Accords courts groupés par trois sur un temps à quatre : le décalage crée la transe.' }
  ],
  chanson: [
    { id:'ch1', name:'Basse et accord', lvl:'deb', steps:8, seq:'B - D - A - D -', tip:'L\'accompagnement de la chanson : basse puis accord, comme Brassens.' },
    { id:'ch2', name:'Arpège chanson', lvl:'int', steps:8, seq:'B 3 2 1 A 3 2 1', tip:'Arpège régulier au pouce et aux doigts.' },
    { id:'ch3', name:'Pompe chanson', lvl:'adv', steps:8, swing:true, seq:'B - T - A - T U', tip:'Pompe légère avec un petit retour vers le haut.' }
  ],
  fingerstyle: [
    { id:'fs1', name:'Pouce alterné', lvl:'deb', steps:8, seq:'B - A - B - A -', tip:'Seul le pouce, en alternant deux cordes graves. Ce mouvement doit devenir automatique.' },
    { id:'fs2', name:'Travis picking', lvl:'int', steps:8, seq:'P - A 2 B 1 A 2', tip:'Le pouce alterne sur chaque temps, l\'index et le majeur jouent entre les temps.' },
    { id:'fs3', name:'Travis syncopé', lvl:'adv', steps:16, seq:'P - 2 - A 1 - 2 B - 1 - A 2 1 -', tip:'Version doubles croches : les aiguës sont décalées par rapport au pouce.' }
  ]
};

const LVL = { deb:0, int:1, adv:2 };
export function patternsFor(style, level) {
  const all = PATTERNS[style] || PATTERNS.pop;
  return all.filter(p => LVL[p.lvl] <= LVL[level]);
}

// Convertit un motif + voicings de la mesure en événements (notes à jouer)
// voicings : tableau de 1 ou 2 voicings (2 = changement à mi-mesure)
export function barEvents(pattern, voicings, rootStrFret) {
  const toks = pattern.seq.trim().split(/\s+/);
  const n = toks.length;
  const ev = [];
  toks.forEach((tok, i) => {
    const v = voicings.length > 1 && i >= n / 2 ? voicings[1] : voicings[0];
    const rs = rootStrFret.length > 1 && i >= n / 2 ? rootStrFret[1] : rootStrFret[0];
    if (!v || tok === '-') return;
    const played = [];
    for (let s = 0; s < 6; s++) if (v.frets[s] >= 0) played.push(s);
    const bass = played[0];
    // basse alternée : de préférence la quinte sur une des cordes graves suivantes
    const bassMidi = TUNING[bass] + v.frets[bass];
    let alt = played.slice(1, 4).find(s => ((TUNING[s] + v.frets[s] - bassMidi) % 12 + 12) % 12 === 7 && s <= 3);
    if (alt === undefined) alt = played.length > 1 ? played[1] : bass;
    const treble = played.slice(1).reverse(); // du plus aigu au plus grave
    const notes = new Map();
    let type = 'pluck';
    for (const ch of tok) {
      if (ch === 'D') { played.forEach(s => notes.set(s, v.frets[s])); type = 'down'; }
      else if (ch === 'U') { played.slice(-Math.min(4, played.length)).forEach(s => notes.set(s, v.frets[s])); type = 'up'; }
      else if (ch === 'X') { played.forEach(s => notes.set(s, 'x')); type = 'chuck'; }
      else if (ch === 'B') notes.set(bass, v.frets[bass]);
      else if (ch === 'A') notes.set(alt, v.frets[alt]);
      else if (ch === 'T') played.slice(-3).forEach(s => notes.set(s, v.frets[s]));
      else if (ch === 'P') { notes.set(bass, v.frets[bass]); notes.set(treble[0], v.frets[treble[0]]); }
      else if ('123'.includes(ch)) { const s = treble[+ch - 1]; if (s !== undefined) notes.set(s, v.frets[s]); }
      else if (ch === '5' || ch === '6') {
        notes.set(rs.s, rs.f); notes.set(rs.s + 1, rs.f + (ch === '5' ? 2 : 4)); type = 'boogie';
      }
    }
    ev.push({ step: i, tok, type, notes: [...notes.entries()].map(([s, f]) => ({ s, f })) });
  });
  return ev;
}

// Position de la fondamentale sur la corde 6 ou 5 (pour les riffs boogie)
export function rootPosition(rootPc, near = 3) {
  const opts = [];
  for (const [s, open] of [[0, 4], [1, 9]]) {
    for (let f = 0; f <= 12; f++) if ((open + f) % 12 === rootPc) opts.push({ s, f });
  }
  opts.sort((a, b) => Math.abs(a.f - near) - Math.abs(b.f - near));
  return opts[0];
}

const COUNT8 = ['1','&','2','&','3','&','4','&'];
const COUNT16 = ['1','e','&','a','2','e','&','a','3','e','&','a','4','e','&','a'];
const SYM = { D:'↓', U:'↑', X:'x', B:'p', A:'p', P:'p', T:'T', '1':'a', '2':'m', '3':'i', '5':'p', '6':'p' };

// Rendu texte d'une ligne de tablature (plusieurs mesures)
export function renderTabLine(barsEv, pattern, labels) {
  const n = pattern.seq.trim().split(/\s+/).length;
  const lines = ['e','B','G','D','A','E'].map(s => s + '|');
  let head = '  ', count = '  ', chordLine = '  ';
  barsEv.forEach((ev, bi) => {
    const byStep = {};
    ev.forEach(e => byStep[e.step] = e);
    // largeur de colonne = 2 ou 3 selon les frettes à 2 chiffres
    const wide = ev.some(e => e.notes.some(x => String(x.f).length > 1));
    const w = wide ? 3 : 2;
    const lb = labels[bi] || [];
    let lab = lb.length > 1 ? lb[0].padEnd((n / 2) * w) + lb[1] : (lb[0] || '');
    let barStr = ['', '', '', '', '', ''];
    let h = '', c = '';
    for (let i = 0; i < n; i++) {
      const e = byStep[i];
      for (let line = 0; line < 6; line++) {
        const s = 5 - line;
        const note = e && e.notes.find(x => x.s === s);
        const txt = note ? String(note.f) : '';
        barStr[line] += txt.padEnd(w, '-').replace(/^(\d)-$/, '$1-');
      }
      const sym = e ? e.tok.split('').map(ch => SYM[ch] || '').join('').slice(0, w) : '';
      h += sym.padEnd(w, ' ');
      c += ((n === 8 ? COUNT8 : COUNT16)[i] || '').padEnd(w, ' ');
    }
    for (let line = 0; line < 6; line++) lines[line] += barStr[line] + '|';
    head += h + ' ';
    count += c + ' ';
    const barW = n * w + 1;
    chordLine += lab.slice(0, barW).padEnd(barW, ' ');
  });
  return [chordLine.trimEnd(), head.trimEnd(), ...lines, count.trimEnd()].join('\n');
}

import { KEYS, CHORDS, SCALES, mod12, noteName, simplify, enrich, roman, chordPcs, intervalLabel, intervalRole, scaleForChord, TUNING, SHARP, FR } from './theory.js';
import { profileFor, findVoicings, voiceProgression, fingering } from './voicings.js';
import { generate, METHODS, methodsFor, hasPhrases } from './harmony.js';
import { ARTISTS, artistName, artistPatterns, allArtistPatterns } from './artists.js';
import { patternsFor, PATTERNS, barEvents, renderTabLine, rootPosition } from './rhythm.js';
import * as audio from './audio.js';
import { chordDiagram, fretboard, improBoard, roleColor, DEG_LEGEND } from './svg.js';
import { exercisesFor, artistExercise, scaleForProgression, getProgress, saveProgress } from './exercises.js';
import { startTuner, stopTuner } from './tuner.js';
import { parseProgression, analyze, substitutions } from './custom.js';
import * as J from './journal.js';
import { exportData, readBackup, restore } from './backup.js';
import { scaleOptions, gridScaleOptions, ALL_SCALES, SCALE_INFO, scaleColor } from './scales.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const rnd = a => a[Math.floor(Math.random() * a.length)];

// ------------------------------------------------------------ Données des guitares et styles
const GUITARS = {
  acoustic: { name:'Folk', icon:'🪕', full:'Guitare folk', styles:['pop','ballade','fingerstyle','country','celtic','rock','blues','reggae','chanson','gospel','cinema'] },
  nylon:    { name:'Classique', icon:'🎼', full:'Guitare classique (nylon)', styles:['bossa','flamenco','latin','fingerstyle','manouche','jazz','ballade','cinema','chanson'] },
  strat:    { name:'Strat', icon:'⚡', full:'Électrique type Strat', styles:['funk','blues','rock','neosoul','gospel','reggae','afro','lofi','pop','country','punk'] },
  lespaul:  { name:'Les Paul', icon:'🔥', full:'Électrique type Les Paul', styles:['rock','metal','blues','punk','jazz','neosoul','lofi','cinema'] }
};
const STYLES = {
  pop:{ name:'Pop / Folk', bpm:96 }, rock:{ name:'Rock', bpm:112 }, blues:{ name:'Blues', bpm:84 }, funk:{ name:'Funk', bpm:100 },
  jazz:{ name:'Jazz', bpm:120 }, bossa:{ name:'Bossa nova', bpm:128 }, neosoul:{ name:'Néo-soul / R&B', bpm:76 },
  reggae:{ name:'Reggae', bpm:80 }, flamenco:{ name:'Flamenco / Rumba', bpm:104 }, ballade:{ name:'Ballade', bpm:70 }, fingerstyle:{ name:'Fingerstyle', bpm:88 },
  country:{ name:'Country / Americana', bpm:108 }, gospel:{ name:'Gospel / Soul', bpm:72 }, metal:{ name:'Metal', bpm:130 }, punk:{ name:'Punk / Pop-punk', bpm:160 },
  manouche:{ name:'Jazz manouche', bpm:150 }, celtic:{ name:'Celtique / Irlandais', bpm:110 }, latin:{ name:'Latin (son, boléro)', bpm:96 },
  lofi:{ name:'Lo-fi / Hip-hop', bpm:78 }, cinema:{ name:'Musique de film', bpm:70 }, afro:{ name:'Afro / Highlife', bpm:112 }, chanson:{ name:'Chanson française', bpm:92 }
};
// Influences : à écouter pour entendre le style (repères, pas une liste exhaustive)
const INFL = {
  pop:'The Beatles, Ed Sheeran, Coldplay, Taylor Swift', rock:'AC/DC, Led Zeppelin, Foo Fighters, Arctic Monkeys', blues:'B.B. King, Stevie Ray Vaughan, Muddy Waters, Gary Clark Jr.',
  funk:'Nile Rodgers (Chic), James Brown, Prince, Vulfpeck', jazz:'Wes Montgomery, Joe Pass, Jim Hall, Pat Metheny', bossa:'João Gilberto, Antônio Carlos Jobim, Baden Powell',
  neosoul:'D\'Angelo, Erykah Badu, John Mayer, Tom Misch', reggae:'Bob Marley, Peter Tosh, Toots & the Maytals', flamenco:'Paco de Lucía, Gipsy Kings, Vicente Amigo',
  ballade:'Eric Clapton (Tears in Heaven), Radiohead, Adele', fingerstyle:'Tommy Emmanuel, Chet Atkins, Sungha Jung, Andy McKee',
  country:'Johnny Cash, Brad Paisley, Chris Stapleton, Willie Nelson', gospel:'Aretha Franklin, Ray Charles, Kirk Franklin, Cory Henry',
  metal:'Metallica, Iron Maiden, Black Sabbath, Gojira', punk:'Ramones, Green Day, Blink-182, The Clash', manouche:'Django Reinhardt, Biréli Lagrène, Stochelo Rosenberg',
  celtic:'The Chieftains, Dougie MacLean, Tony McManus, The Dubliners', latin:'Buena Vista Social Club, Compay Segundo, Santana',
  lofi:'Nujabes, J Dilla, Tom Misch, chaînes lo-fi', cinema:'Hans Zimmer, Gustavo Santaolalla, Ennio Morricone', afro:'Fela Kuti, Ali Farka Touré, Vampire Weekend, Tinariwen',
  chanson:'Georges Brassens, Serge Gainsbourg, Francis Cabrel, Vianney'
};
// Conseils de son selon guitare + style
const SOUND = {
  acoustic: { _:'Attaquez près de la rosace pour un son chaud, vers le chevalet pour plus de précision.', rock:'Médiator moyen, grattés appuyés, laissez sonner les cordes à vide.', blues:'Jouez au pouce et étouffez légèrement les basses avec la paume.', reggae:'Accords très courts : relâchez la main gauche juste après chaque coup.', country:'Médiator, basse alternée bien nette et grattés légers sur les aigus (« boom-chick »).', celtic:'Accordage standard ici, mais laissez sonner les cordes à vide comme des bourdons.', gospel:'Grattés amples et pleins, accent sur 2 et 4 comme les claquements de mains.' },
  nylon:    { _:'Jouez aux doigts (p-i-m-a), avec la pulpe et un peu d\'ongle.', bossa:'Pouce doux et régulier, doigts légèrement plus forts pour les accords syncopés.', flamenco:'Attaque près du chevalet pour plus de mordant, rasgueados avec les ongles.', jazz:'Son rond : jouez près de la touche.', manouche:'Normalement sur guitare Selmer à cordes métal ; sur nylon, attaquez fort au médiator pour la « pompe ».', latin:'Pouce sur les basses, accords courts et syncopés (montuno).' },
  strat:    { _:'Position 2 ou 4 du sélecteur (micros combinés) pour le son « cristallin ».', funk:'Position 4, un peu de compression, médiator fin : cocottes sèches.', blues:'Micro manche, légère saturation, attaque au doigt ou médiator.', rock:'Micro chevalet avec saturation moyenne.', neosoul:'Micro manche, son clair, un peu de chorus et de réverbe.', reggae:'Micro chevalet, son clair et brillant, accords courts.', pop:'Position 2, son clair légèrement compressé.', afro:'Son très clair, micro chevalet ou position 4, notes piquées et répétées.', lofi:'Micro manche, tonalité baissée, chorus léger : son feutré.', gospel:'Son clair, micro manche, un peu de réverbe.', country:'Micro chevalet, son clair et claquant (« twang »).', punk:'Micro chevalet, saturation franche, power chords en aller simple.' },
  lespaul:  { _:'Micro manche pour un son velouté, chevalet pour le crunch.', rock:'Micro chevalet, saturation : préférez les power chords, ils restent clairs.', blues:'Micro manche, saturation légère, potentiomètre de tonalité vers 7.', jazz:'Micro manche, tonalité à 4-5 : son chaud et rond.', neosoul:'Micro manche en son clair, volume de la guitare un peu baissé.', metal:'Micro chevalet, forte saturation, médiums creusés, palm mute serré.', punk:'Micro chevalet, saturation, tout en coups vers le bas.', cinema:'Son clair, beaucoup de réverbe et un peu de delay : laissez respirer.', lofi:'Micro manche, son clair, tonalité vers 4.' }
};
const FN_S = { x:'Chromatique', T:'Tonique', SD:'Sous-dom.', D:'Dominante', sec:'Dom. sec.', tri:'Tritonique', EMP:'Emprunt', MOD:'Modal', NR:'Néo-R.', pass:'Passage', blues:'Blues' };
const FN = { x:'Hors tonalité', T:'Tonique', SD:'Sous-dominante', D:'Dominante', sec:'Dom. secondaire', tri:'Subst. tritonique', EMP:'Emprunt', MOD:'Modal', NR:'Néo-riemannien', pass:'Passage', blues:'Blues' };

// ------------------------------------------------------------ État
const methodName = m => m === 'custom' ? 'Ma grille' : m === 'artist' ? 'Grille originale' : METHODS[m].name;
// Mode « À la manière de » : S.artist contient l'id de l'artiste, ou rien en mode style
const like = id => /^[aeiouyéèh]/i.test(artistName(id)) ? `À la manière d'${artistName(id)}` : `À la manière de ${artistName(id)}`;
const whose = s => s.artist ? like(s.artist) : STYLES[s.style].name;
const songPatterns = artist => artist ? artistPatterns(artist, S.level) : patternsFor(S.style, S.level);
const DEF = { guitar:'acoustic', level:'deb', style:'pop', artist:'', key:'auto', mode:'auto', tempo:'auto', method:'auto', nbars:8, pattern:'auto', locks:{ level:true } };
const LOCKS = ['guitar','level','style','artist','key','mode','tempo','method','nbars','pattern'];
const LOCK_NAMES = { guitar:'guitare', level:'niveau', style:'style', artist:'artiste', key:'tonalité', mode:'mode', tempo:'tempo', method:'méthode', nbars:'longueur', pattern:'rythmique' };
// verrous qui comptent dans le mode choisi (style ou artiste)
const activeLocks = () => LOCKS.filter(k => S.locks[k] && !(S.artist ? ['style', 'method'] : ['artist']).includes(k));
const firstVisit = !localStorage.getItem('glab2_settings');
let S = Object.assign({}, DEF, load('glab2_settings', {}));
S.locks = Object.assign({}, DEF.locks, S.locks || {});
let song = null, selected = 0, playState = { guitar:true, bass:true, drums:true, metro:false }, bpm = 90;
let history = load('glab2_hist', []);

function load(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); }

// ------------------------------------------------------------ Réglages
function renderSettings() {
  audio.preload(S.guitar);
  if (S.artist && !ARTISTS[S.artist]) S.artist = ''; // artiste d'une autre version de l'app
  const A = ARTISTS[S.artist];
  $('#gtr').innerHTML = Object.entries(GUITARS).map(([k, g]) => `<button data-v="${k}" class="${S.guitar === k ? 'on' : ''}"><span class="i">${g.icon}</span>${g.name}</button>`).join('');
  $$('#lvl button').forEach(b => b.classList.toggle('on', b.dataset.v === S.level));
  const rec = GUITARS[S.guitar].styles;
  if (!STYLES[S.style]) S.style = rec[0];
  const opt = k => `<option value="${k}" ${S.style === k ? 'selected' : ''}>${STYLES[k].name}</option>`;
  $('#style').innerHTML = `<optgroup label="Conseillés pour ${GUITARS[S.guitar].name}">${rec.map(opt).join('')}</optgroup><optgroup label="Autres styles">${Object.keys(STYLES).filter(k => !rec.includes(k)).map(opt).join('')}</optgroup>`;
  $$('#by button').forEach(b => b.classList.toggle('on', (b.dataset.v === 'artist') === !!A));
  $('#w-style').hidden = $('#w-method').hidden = $('#method-desc').hidden = !!A;
  $('#w-artist').hidden = !A;
  const fams = [...new Set(Object.values(ARTISTS).map(a => a.fam))];
  $('#artist').innerHTML = fams.map(f => `<optgroup label="${f}">${Object.values(ARTISTS).filter(a => a.fam === f).map(a => `<option value="${a.id}" ${S.artist === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</optgroup>`).join('');
  $('#key').innerHTML = `<option value="auto">Auto (adaptée)</option>` + KEYS.map(k => `<option value="${k.pc}" ${String(S.key) === String(k.pc) ? 'selected' : ''}>${k.n} (${FR[k.n]})</option>`).join('');
  if (S.method === 'phrases' && !hasPhrases(S.style)) S.method = 'auto';
  $('#method').innerHTML = Object.entries(METHODS).filter(([k]) => k !== 'phrases' || hasPhrases(S.style)).map(([k, m]) => `<option value="${k}" ${S.method === k ? 'selected' : ''}>${m.name}</option>`).join('');
  $('#method-desc').textContent = METHODS[S.method].desc;
  $('#nbars').value = S.nbars;
  $('#mode').value = S.mode;
  const tempos = []; for (let t = 50; t <= 200; t += 5) tempos.push(t);
  if (S.tempo !== 'auto' && !tempos.includes(+S.tempo)) tempos.push(+S.tempo), tempos.sort((a, b) => a - b);
  $('#tempo').innerHTML = `<option value="auto">Auto (${autoBpm()} BPM)</option>` + tempos.map(t => `<option value="${t}" ${String(S.tempo) === String(t) ? 'selected' : ''}>${t} BPM</option>`).join('');
  $$('.lk').forEach(b => { const on = !!S.locks[b.dataset.lk]; b.classList.toggle('on', on); b.textContent = on ? '🔒' : '🔓'; b.title = on ? 'Verrouillé : le dé n\'y touche pas' : 'Ouvert : le dé peut le changer'; });
  const pats = songPatterns(S.artist);
  if (S.pattern !== 'auto' && !pats.find(p => p.id === S.pattern)) S.pattern = 'auto';
  $('#pattern').innerHTML = `<option value="auto">Variée (au hasard)</option>` + pats.map(p => `<option value="${p.id}" ${S.pattern === p.id ? 'selected' : ''}>${p.name}</option>`).join('');
  const snd = SOUND[S.guitar];
  $('#gtip').innerHTML = A ? `<b>${esc(like(A.id))}</b><br>${esc(A.sound)}<br><span class="small">🎧 À écouter : ${esc(A.listen)}</span>` + (S.guitar === A.guitar ? '' : `<br><i>Guitare habituelle pour ce jeu : ${GUITARS[A.guitar].full}.</i>`) : `<b>${GUITARS[S.guitar].full} · ${STYLES[S.style].name}</b><br>${snd[S.style] || snd._}<br><span class="small">🎧 À écouter : ${INFL[S.style] || ''}</span>` + (rec.includes(S.style) ? '' : `<br><i>Ce style n'est pas le terrain naturel de cette guitare : les voicings sont adaptés au mieux.</i>`);
  $('#top-sub').innerHTML = `${GUITARS[S.guitar].name} · ${{ deb:'Débutant', int:'Intermédiaire', adv:'Avancé' }[S.level]}`;
  const keyTxt = S.key === 'auto' ? 'tonalité auto' : 'en ' + KEYS.find(k => String(k.pc) === String(S.key)).n + (S.mode === 'minor' ? 'm' : '');
  const modeTxt = S.mode === 'auto' || S.key !== 'auto' ? '' : S.mode === 'minor' ? ' · mineur' : ' · majeur';
  const nLock = activeLocks().length;
  $('#sum').innerHTML = `<b>${GUITARS[S.guitar].icon} ${GUITARS[S.guitar].name} · ${esc(whose(S))}</b><br>${{ deb:'Débutant', int:'Intermédiaire', adv:'Avancé' }[S.level]}${A ? '' : ' · ' + METHODS[S.method].name} · ${keyTxt}${modeTxt} · ${S.nbars} mes.${S.tempo !== 'auto' ? ' · ' + S.tempo + ' BPM' : ''}${nLock ? ` · 🔒${nLock}` : ''}`;
  save('glab2_settings', S);
  renderNextTip();
}
// L'artiste règle la guitare, l'accompagnement et le tempo ; niveau et longueur ne changent pas
function setArtist(id) {
  const a = ARTISTS[id];
  Object.assign(S, { artist: id, guitar: a.guitar, style: a.style, method: 'auto', pattern: 'auto', key: 'auto', mode: 'auto', tempo: 'auto' });
  save('glab2_artist', id);
}
audio.onStatus(s => toast(s === 'attente' ? '🎸 Chargement des vrais instruments…' : 'Sons enregistrés introuvables : son de secours. Vérifiez la connexion.'));
function bindSettings() {
  $('#by').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || (b.dataset.v === 'artist') === !!S.artist) return;
    if (b.dataset.v === 'style') { S.artist = ''; S.pattern = 'auto'; }
    else { const last = load('glab2_artist', ''); setArtist(ARTISTS[last] ? last : 'bbking'); }
    renderSettings();
  });
  $('#artist').onchange = e => { setArtist(e.target.value); renderSettings(); };
  $('#gtr').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.guitar = b.dataset.v; if (!S.artist && !GUITARS[S.guitar].styles.includes(S.style)) S.style = GUITARS[S.guitar].styles[0]; renderSettings(); });
  $('#lvl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.level = b.dataset.v; renderSettings(); });
  $('#style').onchange = e => { S.style = e.target.value; S.pattern = 'auto'; renderSettings(); };
  $('#key').onchange = e => { S.key = e.target.value; save('glab2_settings', S); };
  $('#method').onchange = e => { S.method = e.target.value; renderSettings(); };
  $('#nbars').onchange = e => { S.nbars = +e.target.value; save('glab2_settings', S); };
  $('#pattern').onchange = e => { S.pattern = e.target.value; save('glab2_settings', S); };
  $('#mode').onchange = e => { S.mode = e.target.value; renderSettings(); };
  $('#tempo').onchange = e => { S.tempo = e.target.value; renderSettings(); if (song) { bpm = S.tempo === 'auto' ? autoBpm() : +S.tempo; updateBpmLabels(); } };
  $('#settings').addEventListener('click', e => { const b = e.target.closest('.lk'); if (!b) return; e.preventDefault(); e.stopPropagation(); S.locks[b.dataset.lk] = !S.locks[b.dataset.lk]; renderSettings(); });
  $('#gen').onclick = () => { $('#settings').open = false; $('#dice-note').textContent = ''; newSong(); };
  $('#dice').onclick = () => { const b = $('#dice'); b.classList.remove('roll'); void b.offsetWidth; b.classList.add('roll'); surprise(); };
  if (firstVisit) $('#settings').open = true;
}

// ------------------------------------------------------------ Construction d'une grille
function chooseKey(prog) {
  if (S.key !== 'auto') return +S.key;
  const minor = prog.mode === 'minor';
  let pool = ARTISTS[prog.artist]?.keys?.[prog.mode];
  if (pool) { const easy = S.level === 'deb' ? pool.filter(k => (minor ? [9, 4, 2] : [0, 7, 2, 9, 4]).includes(k)) : []; return rnd(easy.length ? easy : pool); }
  if (prog.scale === 'phrygDom') pool = [4, 9, 11]; // Mi, La, Si : cordes à vide
  else if (S.guitar === 'acoustic' || S.level === 'deb') pool = minor ? [9, 4, 2] : [0, 7, 2, 9, 4];
  else if (S.style === 'metal') pool = minor ? [4, 2, 9] : [4, 9];
  else if (S.style === 'manouche') pool = minor ? [2, 9, 7, 0] : [7, 2, 10, 0];
  else if (S.style === 'celtic' || S.style === 'country') pool = minor ? [9, 4, 2] : [7, 2, 9, 4, 0];
  else if (S.style === 'gospel') pool = minor ? [5, 0, 7] : [8, 3, 10, 1, 5];
  else if (['jazz', 'bossa', 'lofi', 'neosoul'].includes(S.style)) pool = minor ? [2, 7, 0, 5] : [5, 10, 0, 3, 7];
  else if (S.style === 'blues' || S.style === 'rock' || S.style === 'funk') pool = minor ? [9, 4, 2, 7] : [4, 9, 7, 2, 0];
  else pool = minor ? [9, 4, 2, 7, 0, 11] : [0, 7, 2, 9, 4, 5];
  return rnd(pool);
}
function useFlat(keyPc, mode) {
  const ref = mode === 'minor' ? mod12(keyPc + 3) : keyPc;
  return KEYS.find(k => k.pc === ref).flat;
}
function adaptQuality(q, artist) {
  let r = simplify(q, S.level);
  if (artist) return S.level === 'deb' && r === 'dim' ? 'm' : r; // les accords d'un artiste sont déjà choisis pour son jeu
  if (S.level === 'adv') r = enrich(r, S.style);
  if (S.guitar === 'lespaul' && S.style === 'rock' && S.level !== 'adv' && ['', 'm', 'maj7', 'm7'].includes(r)) r = '5';
  if (['metal', 'punk'].includes(S.style) && S.guitar !== 'nylon' && ['', 'm', 'maj7', 'm7', '7', 'sus4', 'sus2'].includes(r)) r = '5';
  if (S.level === 'deb' && r === 'dim') r = 'm'; // accord diminué : remplacé par mineur (plus simple) — signalé dans l'explication
  return r;
}
// Orthographe : les degrés abaissés (bII, bIII, bVI, bVII) s'écrivent en bémols, les diminués de passage en dièses
function spellFlat(off, q, keyFlat) {
  if ((q === 'dim7' || q === 'dim') && [1, 6, 8].includes(off)) return false;
  if ([1, 3, 8, 10].includes(off)) return true;
  return keyFlat;
}
// Orthographe des notes d'un accord : celle de la tonalité de sa fondamentale (D → F#, Gm → Bb, Eb → G Bb)
function toneFlat(c) {
  const n = noteName(c.root, c.fl);
  if (n.length > 1) return n[1] === 'b';
  const minor = /^m(?!aj)/.test(c.q) || c.q.startsWith('dim');
  const dom = !minor && CHORDS[c.q].iv.includes(10); // C7 : septième Bb (tonalité de Fa)
  return KEYS.find(k => k.pc === mod12(minor ? c.root + 3 : dom ? c.root + 5 : c.root)).flat;
}
function displayQ(q) { return q.replace('maj7', 'maj7').replace('m7b5', 'm7♭5').replace('7b9', '7♭9').replace('7#9', '7♯9').replace('#11', '♯11'); }

// voicings : doigtés déjà choisis (grille ou favori rouvert) ; sinon ils sont calculés
function buildSong(prog, keyPc, patternId, voicings) {
  gridPick = null; detailPick = null;
  const artist = ARTISTS[prog.artist] ? prog.artist : '';
  const flat = useFlat(keyPc, prog.mode);
  const chords = [];
  prog.bars.forEach((bar, bi) => bar.forEach((c, k) => {
    const root = mod12(keyPc + c.off);
    const q = prog.method === 'custom' || (prog.method === 'cliche' && S.level !== 'deb') ? c.q : (prog.method === 'cliche' ? (c.q === 'aug' || c.q === 'mMaj7' ? c.q : adaptQuality(c.q)) : adaptQuality(c.q, prog.artist));
    const fl = prog.method === 'custom' ? !!c.flatSpelled || (flat && !c.src?.includes('#')) : spellFlat(c.off, q, flat);
    chords.push(Object.assign({}, c, { root, q, fl, origQ: c.q, bar: bi, half: bar.length > 1 ? k : -1,
      name: c.src && prog.method === 'custom' ? c.src : noteName(root, spellFlat(c.off, q, flat)) + displayQ(q), rn: roman(c.off, q) }));
  }));
  const kept = Array.isArray(voicings) && voicings.length === chords.length && voicings.every(v => v && Array.isArray(v.frets) && v.frets.length === 6);
  const vs = kept ? voicings.map((v, i) => fingering(v.frets) ? v : voiceProgression([chords[i]], q => profileFor(S.guitar, S.style, S.level, q))[0]) : voiceProgression(chords, q => profileFor(S.guitar, S.style, S.level, q));
  chords.forEach((c, i) => c.v = vs[i]);
  const pats = songPatterns(artist);
  let pattern = (patternId && Object.values(PATTERNS).flat().concat(allArtistPatterns).find(p => p.id === patternId)) || (S.pattern !== 'auto' && pats.find(p => p.id === S.pattern));
  if (!pattern) {
    // privilégie les motifs du niveau choisi, sans répéter le précédent
    const atLvl = pats.filter(p => p.lvl === S.level);
    const pool = (atLvl.length ? atLvl.concat(pats) : pats).filter(p => !song || p.id !== song.pattern.id);
    pattern = rnd(pool.length ? pool : pats);
  }
  const bars = prog.bars.map((bar, bi) => {
    const cs = chords.filter(c => c.bar === bi);
    const ev = barEvents(pattern, cs.map(c => c.v), cs.map(c => rootPosition(c.root, c.v ? c.v.pos || 3 : 3)));
    return { chords: cs, guitarEv: ev, gSteps: pattern.steps };
  });
  return { prog, key: keyPc, flat, mode: prog.mode, scale: prog.scale, method: prog.method, artist, style: S.style, guitar: S.guitar, level: S.level,
    chords, bars, pattern, swing: !!pattern.swing || ['blues','jazz'].includes(S.style), timbre: S.guitar,
    title: prog.title, why: prog.why, tip: prog.tip };
}

// Ce qu'il faut garder d'une grille pour la rouvrir à l'identique
function snapshot() {
  return { prog: song.prog, key: song.key, pat: song.pattern.id, bpm, v: song.chords.map(c => c.v),
    S: Object.assign({}, S, { guitar: song.guitar, style: song.style, level: song.level, artist: song.artist }) };
}
// La grille en cours est gardée : on la retrouve en rouvrant l'app
function keepSong() { if (song) save('glab2_song', snapshot()); }
function restoreSong() {
  const r = load('glab2_song', null);
  if (!r || !r.prog || !r.S) return false;
  const now = S;
  try { // la grille garde sa guitare, son style et son niveau, même si les réglages ont changé depuis
    S = Object.assign({}, S, { guitar: r.S.guitar, style: r.S.style, level: r.S.level });
    song = buildSong(r.prog, r.key, r.pat, r.v);
  } catch { song = null; }
  S = now;
  if (!song) return false;
  bpm = r.bpm || autoBpm(); selected = 0;
  renderSong(); updateBpmLabels();
  return true;
}

function autoBpm() { return (ARTISTS[S.artist] || STYLES[S.style]).bpm - (S.level === 'deb' ? 20 : S.level === 'int' ? 8 : 0); }
// Génère une grille en respectant le mode demandé (majeur / mineur) quand c'est possible
function genProg() {
  let prog = null;
  for (let i = 0; i < 30; i++) {
    const p = generate({ artist: S.artist, style: S.style, method: S.method, bars: S.nbars, level: S.level, avoid: i < 15 ? history : [] });
    if (S.mode === 'auto' || p.mode === S.mode) return p;
    prog = prog || p;
  }
  toast(`Pas de grille ${S.mode === 'minor' ? 'mineure' : 'majeure'} ${S.artist ? 'pour cet artiste' : 'avec ce style et cette méthode'}`);
  return prog;
}
const pick = rnd;
function pickW(w) { const e = Object.entries(w).filter(([, v]) => v > 0); let t = Math.random() * e.reduce((a, [, v]) => a + v, 0); for (const [k, v] of e) if ((t -= v) <= 0) return k; return e[0][0]; }
// 🎲 Surprise : tire au hasard les réglages non verrouillés, en restant cohérent
function surprise() {
  const L = S.locks, changed = [];
  const styleOk = (g, st) => GUITARS[g].styles.includes(st);
  if (!L.level) { S.level = pick(['deb', 'int', 'adv']); changed.push('level'); }
  if (S.artist) { // un autre artiste, en gardant la guitare si elle est verrouillée
    const others = Object.values(ARTISTS).filter(a => a.id !== S.artist && (!L.guitar || a.guitar === S.guitar));
    if (!L.artist && others.length) {
      const a = pick(others);
      Object.assign(S, { artist: a.id, style: a.style, guitar: a.guitar }); save('glab2_artist', a.id);
    }
  }
  else if (!L.style && !L.guitar) { S.guitar = pick(Object.keys(GUITARS)); S.style = pick(GUITARS[S.guitar].styles); changed.push('guitar', 'style'); }
  else if (!L.style) { S.style = pick(GUITARS[S.guitar].styles.filter(x => x !== S.style)) || S.style; changed.push('style'); }
  else if (!L.guitar) { const gs = Object.keys(GUITARS).filter(g => styleOk(g, S.style)); if (gs.length) S.guitar = pick(gs.length > 1 ? gs.filter(g => g !== S.guitar) : gs); changed.push('guitar'); }
  if (!L.method && !S.artist) { S.method = pickW(methodsFor(S.style)); changed.push('method'); }
  if (!L.nbars) { S.nbars = pick([4, 8, 8, 8, 12, 16]); changed.push('nbars'); }
  if (!L.pattern) { S.pattern = 'auto'; changed.push('pattern'); }
  if (!L.mode) { S.mode = 'auto'; changed.push('mode'); }
  if (!L.key) S.key = 'auto';
  if (!L.tempo) { S.tempo = 'auto'; changed.push('tempo'); }
  if (S.method === 'neo' && S.mode !== 'auto') S.method = 'auto';
  newSong(true, true);
  // fixe les valeurs tirées pour qu'elles soient visibles (et rejouables) dans les réglages
  if (!L.mode) S.mode = song.mode;
  if (!L.key) { S.key = String(song.key); changed.push('key'); }
  if (!L.tempo) { const t = Math.round((autoBpm() + (Math.random() * 24 - 12)) / 5) * 5; bpm = Math.max(50, Math.min(200, t)); S.tempo = String(bpm); updateBpmLabels(); }
  renderSettings();
  const kept = activeLocks().map(k => LOCK_NAMES[k]);
  $('#dice-note').textContent = `🎲 ${GUITARS[S.guitar].name} · ${whose(S)} · ${keyLabel(song)} · ${bpm} BPM` + (kept.length ? ` — gardé : ${kept.join(', ')}` : '');
}

function newSong(scroll = true, fromDice = false) {
  audio.stop(); setPlayBtn(false);
  if (!fromDice) $('#dice-note').textContent = '';
  const prog = genProg();
  history = [prog.sig].concat(history.filter(h => h !== prog.sig)).slice(0, 40);
  save('glab2_hist', history);
  song = buildSong(prog, chooseKey(prog));
  bpm = S.tempo === 'auto' ? autoBpm() : +S.tempo;
  selected = 0;
  renderSong();
  if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ------------------------------------------------------------ Affichage de la grille
function keyLabel(s) {
  const n = noteName(s.key, s.flat);
  if (s.method === 'neo') return `départ sur ${n} (${FR[n] || n})`;
  if (s.method === 'custom') return `${n} ${s.mode === 'minor' ? 'mineur' : 'majeur'} (détectée)`;
  if (s.scale === 'phrygDom') return `${n} phrygien dominant`;
  return `${n} ${s.mode === 'minor' ? 'mineur' : 'majeur'} (${FR[n] || n} ${s.mode === 'minor' ? 'mineur' : 'majeur'})`;
}
// Fiche de l'artiste : ce qui fait son jeu, son son, et l'exercice qui va avec
function artistHtml(s) {
  const a = ARTISTS[s.artist]; if (!a) return '';
  return `<div class="card" id="artist-card"><h2>🎤 Ce qui fait le jeu de ${esc(a.name)}</h2>
      <ul class="traits">${a.traits.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
      <p><b>Son :</b> ${esc(a.sound)}</p>
      <p><b>🎧 À écouter :</b> ${esc(a.listen)}</p>
      <div class="btns noprint"><button class="btn sm" id="b-artist">🎯 Exercice : ${esc(a.exo.name)}</button></div>
      <p class="muted small">Grilles, rythmiques et exercice originaux : ils reprennent des habitudes de jeu, pas ses morceaux.</p></div>`;
}
function renderSong() {
  audio.setStyle(song.style);
  const s = song;
  keepSong();
  const scaleK = scaleForProgression(s);
  const barsHtml = s.bars.map((b, bi) => `<div class="bar dg ${b.chords.length > 1 ? 'two' : ''}" data-bar="${bi}"><span class="n">${bi + 1}</span>${b.chords.map(c => {
    const idx = s.chords.indexOf(c);
    return `<button class="ch" data-i="${idx}" aria-label="Explorer ${esc(c.name)}"><span class="s">${esc(c.name)}</span>${c.v ? chordDiagram(c.v.frets, c.root, c.q, { flat: toneFlat(c) }) : ''}<span class="meta"><span class="r">${esc(c.rn)}</span><span class="f f-${c.fn}">${FN_S[c.fn] || c.fn}</span></span></button>`;
  }).join('')}</div>`).join('');
  // tablature : 2 mesures par ligne
  const lines = [];
  const per = s.pattern.steps === 16 ? 1 : 2; // doubles croches : une mesure par ligne (lisible sur téléphone)
  for (let i = 0; i < s.bars.length; i += per) {
    const grp = s.bars.slice(i, i + per);
    lines.push(renderTabLine(grp.map(b => b.guitarEv), s.pattern, grp.map(b => b.chords.map(c => c.name))));
  }
  const gOpts = gridScaleOptions(s, scaleK);
  // la gamme préférée de l'artiste d'abord, si elle convient à la grille
  const fav = !s.scale && ARTISTS[s.artist]?.scales.find(k => gOpts.some(o => o.sk === k && o.cover >= 0.5));
  if (!gOpts.find(o => o.sk === gridPick)) gridPick = fav || scaleK;
  const gCur = gOpts.find(o => o.sk === gridPick) || gOpts[0];
  const scaleHtml = scaleK && gCur ? `<div class="card" id="grid-scale"><h2>🎶 Gammes pour improviser sur toute la grille</h2>
      ${gOpts.length > 1 ? `<p class="muted small">Plusieurs gammes marchent : chacune donne une couleur différente. Touchez-en une pour la voir sur le manche.</p>
      <div class="sc-chips" id="grid-chips">${gOpts.map(o => `<button class="sc-chip ${o.sk === gCur.sk ? 'on' : ''}" data-sk="${o.sk}">${esc(o.name)}${o.main ? ' ★' : ''}</button>`).join('')}</div>` : ''}
      <p><b>${noteName(s.key, s.flat)} ${gCur.name}</b> : ${gCur.iv.map(i => noteName(s.key + i, s.flat)).join(' – ')}</p>
      ${scaleInfoHtml(gCur)}
      <p class="small ${gCur.ok === gCur.total ? 'ok-t' : 'muted'}">${gCur.ok === gCur.total ? `✓ Convient à tous les accords de la grille.` : `Convient à ${gCur.ok} accords sur ${gCur.total}. Sur ${esc(gCur.bad.join(', '))}, changez de gamme ou visez les notes de l'accord.`}</p>
      <div class="fbw">${fretboard(s.key, gCur.iv, { flat: s.flat })}</div>
      ${degLegend()}
      <div class="btns"><button class="btn sec sm" id="play-scale">🔊 Écouter la gamme</button><button class="btn sm" data-impro>🎶 Impro guidée sur la grille</button></div></div>`
    : `<div class="card"><h2>🎶 Improviser</h2><p>Ici la tonalité change à chaque accord : improvisez avec les notes de chaque accord.</p><div class="btns"><button class="btn sm" data-impro>🎶 Impro guidée sur la grille</button></div></div>`;

  $('#result').innerHTML = `
    <div class="card hl">
      <span class="badge m">${methodName(s.method)}</span><span class="badge">${esc(whose(s))}</span><span class="badge">${esc(keyLabel(s))}</span>
      <h2 style="margin-top:6px">${esc(s.title)}</h2>
      <div class="bars dg" id="bars">${barsHtml}</div>
      <p class="muted small">Touchez un accord pour l'écouter et l'explorer (notes, rôle, autres doigtés, gamme).</p>
      <div class="btns noprint">
        <button class="btn stage-go" id="b-stage">🎬 Mode jeu plein écran</button>
        <button class="btn" id="b-play">▶ Écouter</button>
        <button class="btn alt" id="b-var">🔁 Autre grille</button>
      </div>
    </div>
    <div class="card">
      <h2>🧠 Pourquoi ça marche</h2>
      <div class="why">${esc(s.why)}</div>
      <div class="legend"><span><i style="background:var(--T)"></i>Tonique (repos)</span><span><i style="background:var(--SD)"></i>Sous-dominante (départ)</span><span><i style="background:var(--D)"></i>Dominante (tension)</span><span><i style="background:#e11d48"></i>Dominante secondaire</span><span><i style="background:var(--X)"></i>Couleur (emprunt, modal…)</span></div>
      ${s.level === 'deb' && s.chords.some(c => c.origQ !== c.q) ? '<p class="muted small">Niveau débutant : les accords enrichis sont simplifiés en accords de 3 notes. Passez en Intermédiaire pour les septièmes.</p>' : ''}
      <div class="btns noprint">
        <button class="btn sec sm" id="b-rhy">🥁 Autre rythmique</button>
        <button class="btn sec sm" id="b-save">⭐ Sauvegarder</button>
        <button class="btn sec sm" id="b-img">🖼 Image</button>
        <button class="btn sec sm" id="b-pdf">📄 PDF</button>
      </div>
    </div>
    ${artistHtml(s)}
    <div class="card">
      <h2>🎸 Tablature · ${esc(s.pattern.name)}</h2>
      <div class="tip">${esc(s.pattern.tip)}</div>
      <div class="tab">${esc(lines.join('\n\n'))}</div>
      <p class="muted small">↓ gratté vers le bas · ↑ vers le haut · x étouffé · p pouce · i m a index, majeur, annulaire · T trois cordes aiguës pincées ensemble.</p>
    </div>
    ${scaleHtml}
    <div class="card"><h2>💡 Pour progresser</h2><div class="tip">${esc(s.tip)}</div>
      <p>Ensuite : allez dans <b>Exercices</b>, ils reprennent exactement les accords et la gamme de cette grille.</p></div>`;
  $('#bars').onclick = e => { const b = e.target.closest('.ch'); if (!b) return; openSheet(+b.dataset.i); };
  const ax = $('#b-artist'); if (ax) ax.onclick = () => doAct({ type: 'exo', id: 'art-' + s.artist });
  $('#b-play').onclick = togglePlay;
  $('#b-var').onclick = () => newSong();
  $('#b-rhy').onclick = () => { const p = song.pattern; song = buildSong(song.prog, song.key); if (song.pattern.id === p.id) toast('Un seul motif disponible à ce niveau'); renderSong(); };
  $('#b-save').onclick = saveFav;
  $('#b-pdf').onclick = exportPdf;
  $('#b-img').onclick = exportImage;
  $('#b-stage').onclick = openStage;
  $$('[data-impro]').forEach(b => b.onclick = () => openStage(true));
  const ps = $('#play-scale');
  if (ps) ps.onclick = () => playScale(s.key, gCur.iv);
  const gc = $('#grid-chips');
  if (gc) gc.onclick = e => { const b = e.target.closest('[data-sk]'); if (!b) return; gridPick = b.dataset.sk; const y = window.scrollY; renderSong(); window.scrollTo(0, y); };
  $('#player').classList.add('on');
  $('#pl-bpm').textContent = bpm + ' BPM';
  renderExercises();
  renderNextTip();
}

function chordScaleKey(c) {
  const code = ['sec','blues','tri'].includes(c.fn) ? (c.fn === 'tri' ? 'sec' : c.fn) : (song.scale === 'phrygDom' ? 'flam' : c.deg);
  return scaleForChord(c.q, song.style === 'blues' && c.q.includes('7') ? 'blues' : code);
}
let gridPick = null, detailPick = null;
const improPick = {};
function playScale(tonic, iv) { const base = 52 + mod12(tonic - 4); audio.playMidiSeq(iv.map(i => base + i).concat([base + 12]), song.timbre, 0.3); }
function keyScaleOf(s) { return scaleForProgression(s); }
function chordScaleOpts(c) { return scaleOptions(c, song, chordScaleKey(c), keyScaleOf(song), song.level === 'deb' ? 4 : 6); }
function scaleInfoHtml(o, outFlat) {
  const out = o.out && o.out.length ? ` · notes hors tonalité : <b>${o.out.map(p => noteName(p, outFlat ?? song.flat)).join(', ')}</b>` : '';
  const tags = (o.tags || []).map(t => `<span class="sc-tag">${esc(t)}</span>`).join('');
  return `<div class="sc-info">${tags}<div><b>Couleur :</b> ${esc(o.color)}${out}</div><div><b>Quand :</b> ${esc(o.when)}</div></div>`;
}
function degLegend() {
  return `<div class="legend">${DEG_LEGEND.map(([l, c, n]) => `<span><i style="background:${c}"></i>${l} ${n}</span>`).join('')}</div><p class="muted small">Chaque note indique son degré dans la gamme (b3 = tierce mineure, b7 = septième mineure…). Les couleurs aident à repérer les mêmes degrés d'une position à l'autre.</p>`;
}
function subsHtml(c) {
  const i = song.chords.indexOf(c);
  const subs = substitutions(c, song.chords[(i + 1) % song.chords.length], song.flat);
  if (!subs.length) return '';
  return `<h3>Idées de substitution</h3><div class="subs">${subs.map(x => `<div><b>${esc(x.name)}</b> · ${esc(x.why)}</div>`).join('')}</div>`;
}
function openSheet(i) {
  if (i !== selected) detailPick = null;
  selected = i;
  renderDetail();
  $('#sheet').classList.add('on'); $('#sheet').setAttribute('aria-hidden', 'false');
  $('.sheet-in').scrollTop = 0;
  audio.strumChord(song.chords[i].v.frets, song.timbre);
}
function closeSheet() { $('#sheet').classList.remove('on'); $('#sheet').setAttribute('aria-hidden', 'true'); }
function renderDetail() {
  const c = song.chords[selected];
  if (!c || !c.v) { $('#detail').innerHTML = ''; return; }
  const iv = CHORDS[c.q].iv;
  const tones = iv.map(i => `<span class="tone" style="background:${roleColor(intervalRole(i))}">${noteName(c.root + i, toneFlat(c))} <small>${intervalLabel(i, c.q)}</small></span>`).join('');
  const sOpts = chordScaleOpts(c);
  const sCur = sOpts.find(o => o.sk === detailPick) || sOpts[0];
  const alts = findVoicings(c.root, c.q, profileFor(S.guitar, S.style, S.level, c.q), 5);
  const altHtml = alts.map((v, i) => `<button data-a="${i}" class="${v.frets.join() === c.v.frets.join() ? 'on' : ''}">${chordDiagram(v.frets, c.root, c.q, { flat: toneFlat(c) })}</button>`).join('');
  const prof = profileFor(S.guitar, S.style, S.level, c.q);
  const simplified = c.origQ !== c.q ? `<p class="muted small">Accord d'origine : ${noteName(c.root, song.flat)}${displayQ(c.origQ)} — simplifié pour votre niveau.</p>` : '';
  $('#detail').innerHTML = `
    <h2>${esc(c.name)} <span class="muted" style="font-size:.9rem">· ${esc(c.rn)} · ${CHORDS[c.q].name}</span></h2>
    <div class="detail">
      <div>${chordDiagram(c.v.frets, c.root, c.q, { flat: toneFlat(c) })}</div>
      <div>
        <span class="f f-${c.fn}" style="display:inline-block;padding:2px 8px;border-radius:6px;color:#fff;font-weight:800;font-size:.75rem">${FN[c.fn] || c.fn}</span>
        <p>${esc(c.why || '')}</p>
        <div class="tones">${tones}</div>
        ${simplified}
        <div class="btns"><button class="btn sm" id="d-strum">🔊 Accord</button><button class="btn sec sm" id="d-arp">🎵 Arpège</button></div>
        <div class="nav-ch"><button class="btn sec sm" id="d-prev">← Préc.</button><button class="btn sec sm" id="d-next">Suiv. →</button></div>
      </div>
    </div>
    ${subsHtml(c)}
    <h3>Autres doigtés (${esc(prof.label || 'adaptés à votre guitare')})</h3>
    <div class="alts" id="alts">${altHtml}</div>
    ${[c.v, ...alts].some(v => (fingering(v.frets) || {}).thumb) ? '<p class="muted small"><b>P</b> = pouce : passez-le par-dessus le manche pour jouer la corde de mi grave. Les autres doigts restent libres, sans grand barré.</p>' : ''}
    <h3>Improviser sur cet accord : ${sOpts.length} gamme${sOpts.length > 1 ? 's' : ''} possible${sOpts.length > 1 ? 's' : ''}</h3>
    <div class="sc-chips" id="d-chips">${sOpts.map(o => `<button class="sc-chip ${o.sk === sCur.sk ? 'on' : ''}" data-sk="${o.sk}">${esc(noteName(c.root, toneFlat(c)))} ${esc(o.name)}</button>`).join('')}</div>
    ${scaleInfoHtml(sCur)}
    <p class="small">${sCur.iv.map(i => noteName(c.root + i, toneFlat(c))).join(' – ')} <button class="btn sec sm" id="d-scale">🔊 Écouter</button></p>
    <div class="fbw">${fretboard(c.root, sCur.iv, { flat: song.flat, chordPcs: chordPcs(c.root, c.q), chordRoot: c.root, q: c.q })}</div>
    <p class="muted small">Cerclées de blanc : les notes de l'accord (rouge = fondamentale, bleu = tierce, vert = quinte, orange = septième, violet = extensions). Atténuées : les autres notes de la gamme, colorées selon leur degré.</p>`;
  $('#d-strum').onclick = () => audio.strumChord(c.v.frets, song.timbre);
  $('#d-scale').onclick = () => playScale(c.root, sCur.iv);
  $('#d-chips').onclick = e => { const b = e.target.closest('[data-sk]'); if (!b) return; detailPick = b.dataset.sk; const st = $('.sheet-in').scrollTop; renderDetail(); $('.sheet-in').scrollTop = st; };
  const n = song.chords.length;
  $('#d-prev').onclick = () => openSheet((selected - 1 + n) % n);
  $('#d-next').onclick = () => openSheet((selected + 1) % n);
  $('#d-arp').onclick = () => audio.playMidiSeq(c.v.frets.map((f, s) => f >= 0 ? TUNING[s] + f : null).filter(x => x !== null), song.timbre, 0.25);
  $('#alts').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    c.v = alts[+b.dataset.a];
    // recalcule la tablature de la mesure
    const B = song.bars[c.bar];
    B.guitarEv = barEvents(song.pattern, B.chords.map(x => x.v), B.chords.map(x => rootPosition(x.root, x.v.pos || 3)));
    audio.strumChord(c.v.frets, song.timbre);
    const y = window.scrollY, st = $('.sheet-in').scrollTop; renderSong(); renderDetail(); window.scrollTo(0, y); $('.sheet-in').scrollTop = st;
  };
}

// ------------------------------------------------------------ Lecture
// Écran allumé : pendant la lecture, le mode jeu, l'accordeur… ou tout le temps si l'option 🔆 est activée.
// Le verrou est relâché par le navigateur quand l'app passe en arrière-plan : on le reprend au retour.
let wakeLock = null, wakeBusy = false, awakeAlways = load('glab2_awake', false), tunerOn = false;
const wakeOk = 'wakeLock' in navigator;
function wantAwake() { return document.visibilityState === 'visible' && (awakeAlways || stageOpen || tunerOn || audio.isPlaying()); }
async function syncWake() {
  if (!wakeOk || wakeBusy) return updAwakeBtn();
  const want = wantAwake();
  wakeBusy = true;
  try {
    if (want && !wakeLock) {
      const w = await navigator.wakeLock.request('screen');
      wakeLock = w; w.addEventListener('release', () => { if (wakeLock === w) wakeLock = null; updAwakeBtn(); });
    } else if (!want && wakeLock) { const w = wakeLock; wakeLock = null; await w.release(); }
  } catch {}
  wakeBusy = false;
  updAwakeBtn();
}
function lockScreen() { setTimeout(syncWake, 0); }
function updAwakeBtn() {
  const b = $('#awake'); if (!b) return;
  b.classList.toggle('on', awakeAlways); b.classList.toggle('lit', !!wakeLock);
  b.title = awakeAlways ? 'Écran toujours allumé (touchez pour revenir au mode automatique)' : 'Écran allumé seulement pendant la lecture (touchez pour le garder toujours allumé)';
}
function bindAwake() {
  document.addEventListener('visibilitychange', syncWake);
  setInterval(syncWake, 3000); // suit la lecture, les exercices et le métronome
  $('#awake').onclick = () => {
    if (!wakeOk) { toast('Ce navigateur ne sait pas garder l\u2019écran allumé : réglez la mise en veille dans les réglages du téléphone.'); return; }
    awakeAlways = !awakeAlways; save('glab2_awake', awakeAlways); syncWake();
    toast(awakeAlways ? '🔆 Écran toujours allumé tant que l\u2019app est ouverte' : '🔅 Écran allumé seulement pendant la lecture');
  };
  updAwakeBtn();
}
function setPlayBtn(on) {
  $('#pl-play').textContent = on ? '■' : '▶';
  $('#pl-play').classList.toggle('on', on);
  const b = $('#b-play'); if (b) b.textContent = on ? '■ Arrêter' : '▶ Écouter';
  $('#st-play').textContent = on ? '■' : '▶'; $('#st-play').classList.toggle('on', on);
  if (!on) $$('.bar').forEach(x => x.classList.remove('now'));
  lockScreen(on);
}
let stageOpen = false, stageCur = -1;
const stageCfg = { from: 0, to: null, step: 0, max: 0 };
function togglePlay() {
  if (!song) return;
  if (audio.isPlaying()) { audio.stop(); setPlayBtn(false); return; }
  startPlay();
}
function startPlay() {
  audio.ensureCtx();
  setPlayBtn(true);
  const useLoop = stageOpen;
  const from = useLoop ? stageCfg.from : 0;
  const to = useLoop && stageCfg.to !== null ? stageCfg.to : song.bars.length - 1;
  stageCur = -1;
  activity = useLoop && improOn ? 'impro' : 'grid';
  if (useLoop && improOn) J.mark('impro');
  if (useLoop && stageCfg.step > 0) J.mark('progTempo');
  const cur = song;
  audio.play(song, Object.assign({}, playState, {
    bpm: () => bpm, from, to,
    onBar: i => {
      $$('.bar').forEach(x => x.classList.toggle('now', +x.dataset.bar === i));
      // grille jouée jusqu'au bout (ou boucle complète) : notée dans le parcours
      if (i === to && !cur.logged) { cur.logged = true; J.logGrid(cur, snapshot()); renderNextTip(); }
    },
    onBeat: (bar, beat) => stageBeat(bar, beat, from, to),
    onLoop: n => {
      if (stageOpen && stageCfg.step > 0 && bpm < stageCfg.max) {
        bpm = Math.min(stageCfg.max, bpm + stageCfg.step);
        updateBpmLabels();
      }
      if (stageOpen) $('#st-info').textContent = `Tour ${n + 1} · ${bpm} BPM` + (stageCfg.step > 0 ? (bpm >= stageCfg.max ? ' · objectif atteint 🎉' : ` · objectif ${stageCfg.max} BPM`) : '');
    }
  }));
}
function updateBpmLabels() { keepSong(); $('#pl-bpm').textContent = bpm + ' BPM'; $('#st-bpm').textContent = bpm + ' BPM'; }

// ------------------------------------------------------------ Mode jeu plein écran
function openStage(impro = false) {
  if (!song) return;
  audio.stop(); setPlayBtn(false);
  stageOpen = true;
  improCur = improPrev = null;
  J.mark('stage');
  setImpro(impro === true);
  const n = song.bars.length;
  if (stageCfg.to === null || stageCfg.to >= n || stageCfg.from >= n) { stageCfg.from = 0; stageCfg.to = n - 1; }
  const opts = sel => Array.from({ length: n }, (_, i) => `<option value="${i}" ${i === sel ? 'selected' : ''}>${i + 1}</option>`).join('');
  $('#st-from').innerHTML = opts(stageCfg.from);
  $('#st-to').innerHTML = opts(stageCfg.to);
  const maxs = []; for (let b = bpm + 5; b <= Math.min(240, bpm + 60); b += 5) maxs.push(b);
  stageCfg.max = stageCfg.max > bpm ? stageCfg.max : bpm + 20;
  $('#st-max').innerHTML = maxs.map(b => `<option value="${b}" ${b === stageCfg.max ? 'selected' : ''}>${b} BPM</option>`).join('');
  $('#st-prog').value = String(stageCfg.step);
  $('#st-info').textContent = 'Choisissez les mesures à répéter : la lecture tourne en boucle sur ce passage.';
  $$('#stage .tg').forEach(b => b.classList.toggle('on', playState[b.dataset.st]));
  updateBpmLabels();
  showStageChord(song.bars[stageCfg.from].chords[0], nextChordAfter(stageCfg.from, 0, stageCfg.from, stageCfg.to), stageCfg.from);
  $$('#st-beats i').forEach(x => x.className = '');
  $('#stage').classList.add('on'); $('#stage').setAttribute('aria-hidden', 'false');
  lockScreen(true);
  try { if (document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {}); } catch {}
}
function closeStage() {
  if (!stageOpen) return;
  stageOpen = false;
  audio.stop(); setPlayBtn(false);
  $('#stage').classList.remove('on'); $('#stage').setAttribute('aria-hidden', 'true');
  try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch {}
}
function nextChordAfter(bar, ci, from, to) {
  const cs = song.bars[bar].chords;
  if (ci + 1 < cs.length) return cs[ci + 1];
  const nb = bar + 1 > to ? from : bar + 1;
  return song.bars[nb].chords[0];
}
function showStageChord(c, nx, bar) {
  if (improOn) renderImpro(c, nx);
  $('#st-name').textContent = c.name;
  $('#st-dg').innerHTML = c.v ? chordDiagram(c.v.frets, c.root, c.q, { flat: toneFlat(c) }) : '';
  $('#st-nname').textContent = nx ? nx.name : '';
  $('#st-ndg').innerHTML = nx && nx.v ? chordDiagram(nx.v.frets, nx.root, nx.q, { flat: toneFlat(nx) }) : '';
  $('#st-pos').textContent = `Mesure ${bar + 1} / ${song.bars.length}`;
  const m = $('.st-main'); m.classList.remove('flash'); void m.offsetWidth; m.classList.add('flash');
}

// ------------------------------------------------------------ Impro guidée
let improOn = false, improLo = null, improNext = null;
function setImpro(on) {
  improOn = on;
  $('#st-impro').classList.toggle('on', on);
  $('#st-impro').textContent = on ? '🎸 Accords' : '🎶 Impro';
  $('#st-imp').hidden = !on;
  $('#stage').classList.toggle('impro', on);
  if (on && improLo === null) {
    const f = mod12(song.key - 4); // fondamentale sur la corde de Mi grave
    improLo = f === 0 ? 0 : Math.max(0, f - 1);
  }
}
function guideTones(root, q) {
  const iv = CHORDS[q].iv.map(i => i % 12);
  const third = iv.find(i => i === 3 || i === 4), sev = iv.find(i => i === 10 || i === 11 || (q === 'dim7' && i === 9));
  return [third, sev].filter(i => i !== undefined).map(i => ({ pc: mod12(root + i), lab: i === 3 || i === 4 ? 'tierce' : 'septième' }));
}
// Réglages d'affichage du manche d'impro (mémorisés)
const improView = Object.assign({ others: false, deg: false, mod: false }, load('glab2_impview', {}));
let improCur = null, improPrev = null; // gamme affichée sur l'accord en cours / sur l'accord précédent
const chordKey = c => c.root + ':' + c.q;
// Gamme à utiliser sur un accord (débutant : une gamme pour toute la grille, sauf en mode « changements »)
function improScale(c) {
  const global = scaleForProgression(song);
  if (S.level === 'deb' && global && !improView.mod) {
    const def = global === 'phrygDom' ? 'phrygDom' : song.style === 'blues' ? 'bluesMin' : song.mode === 'minor' ? 'pentaMin' : 'penta';
    const opts = gridScaleOptions(song, global, 4).map(o => Object.assign({ tonic: song.key }, o));
    if (!opts.find(o => o.sk === def)) opts.unshift({ sk: def, tonic: song.key, name: ALL_SCALES[def].name, iv: ALL_SCALES[def].iv });
    const sk = improPick.grid && opts.find(o => o.sk === improPick.grid) ? improPick.grid : def;
    return { tonic: song.key, sk, opts, pickKey: 'grid' };
  }
  const opts = chordScaleOpts(c), pickKey = chordKey(c);
  const sk = improPick[pickKey] && opts.find(o => o.sk === improPick[pickKey]) ? improPick[pickKey] : opts[0].sk;
  return { tonic: c.root, sk, opts, pickKey };
}
const scPcs = (tonic, sk) => ALL_SCALES[sk].iv.map(i => mod12(tonic + i));
const scDot = sk => `<i class="sc-dot" style="background:${scaleColor(sk)}"></i>`;
function keyPcsOf() {
  const k = keyScaleOf(song) || (song.mode === 'minor' ? 'aeolian' : 'ionian');
  const set = new Set(scPcs(song.key, ALL_SCALES[k] ? k : 'ionian'));
  if (song.mode === 'minor') set.add(mod12(song.key + 11));
  return set;
}
// « F → F♯ » : apparie les notes qui changent d'un demi-ton
function changeText(fresh, gone, fl, flOld = fl) {
  const nm = p => noteName(p, fl), nmo = p => noteName(p, flOld);
  const used = new Set(), parts = [];
  for (const f of fresh) {
    const g = gone.find(x => !used.has(x) && (mod12(f - x) === 1 || mod12(x - f) === 1));
    if (g !== undefined) { used.add(g); parts.push(`<b>${nmo(g)} → ${nm(f)}</b>`); } else parts.push(`<b>+ ${nm(f)}</b>`);
  }
  for (const g of gone) if (!used.has(g)) parts.push(`<b>− ${nmo(g)}</b>`);
  return parts.join(', ');
}
function renderImpro(c, nx) {
  improNext = nx;
  if (improCur && improCur.ck !== chordKey(c)) improPrev = improCur;
  const lvl = S.level;
  const { tonic, sk, opts, pickKey } = improScale(c);
  const SC = ALL_SCALES;
  const fl = toneFlat(c);
  const nm = pc => noteName(pc, fl);
  const pcs = scPcs(tonic, sk);
  const scName = `${noteName(tonic, pickKey === 'grid' ? song.flat : fl)} ${SC[sk].name}`;
  improCur = { ck: chordKey(c), pcs, sk, name: scName, chord: c.name, fl };
  let tip, targets = [];
  if (lvl === 'deb') {
    tip = pickKey === 'grid'
      ? `Reste dans cette gamme sur toute la grille. Les grosses pastilles sont les notes de <b>${esc(c.name)}</b> : termine tes phrases dessus.`
      : `Les grosses pastilles sont les notes de <b>${esc(c.name)}</b> : termine tes phrases dessus (anneau jaune = fondamentale).`;
    targets = [c.root];
  } else if (lvl === 'int' || !nx || nx === c) {
    const t3 = guideTones(c.root, c.q)[0];
    targets = t3 ? [t3.pc] : [c.root];
    tip = t3 ? `Vise la <b>tierce</b> de ${esc(c.name)} : <b>${nm(t3.pc)}</b> (anneau jaune). C'est elle qui fait entendre l'accord.` : `Vise la fondamentale <b>${nm(c.root)}</b>.`;
  } else {
    const g = guideTones(c.root, c.q), n = guideTones(nx.root, nx.q);
    targets = g.map(x => x.pc);
    const moves = g.map(x => {
      let best = null;
      for (const y of n) { const d = Math.min(mod12(y.pc - x.pc), mod12(x.pc - y.pc)); if (!best || d < best.d) best = { y, d }; }
      return best ? `${nm(x.pc)} (${x.lab}) → ${noteName(best.y.pc, toneFlat(nx))} (${best.y.lab} de ${esc(nx.name)})${best.d === 0 ? ', note commune' : best.d === 1 ? ', ½ ton' : best.d === 2 ? ', 1 ton' : ''}` : '';
    }).filter(Boolean);
    tip = `Notes guides (anneaux jaunes) : ${moves.join(' · ')}.`;
  }
  // Ce qui change par rapport à l'accord précédent, et à l'accord suivant
  const prev = improPrev && improPrev.ck !== improCur.ck ? improPrev : null;
  const fresh = prev ? pcs.filter(p => !prev.pcs.includes(p)) : [];
  const gone = prev ? prev.pcs.filter(p => !pcs.includes(p)) : [];
  const sameNext = !nx || chordKey(nx) === chordKey(c);
  const nScale = sameNext ? null : improScale(nx);
  const nPcs = nScale ? scPcs(nScale.tonic, nScale.sk) : null;
  // Autres gammes valables : seulement les notes qu'elles ajoutent, en pointillé
  const others = improView.others ? opts.filter(o => o.sk !== sk).map(o => ({ sk: o.sk, name: o.name, color: scaleColor(o.sk), pcs: scPcs(o.tonic ?? tonic, o.sk) })) : [];
  const chipsHtml = opts.length > 1 ? `<div class="imp-oth" data-pk="${pickKey}">${opts.map(o => {
    const op = scPcs(o.tonic ?? tonic, o.sk), add = op.filter(p => !pcs.includes(p)), miss = pcs.filter(p => !op.includes(p));
    const diff = o.sk === sk || !improView.others ? '' : ` <small>${add.length ? '+ ' + add.map(nm).join(' ') : ''}${miss.length ? ' − ' + miss.map(nm).join(' ') : ''}${!add.length && !miss.length ? 'mêmes notes' : ''}</small>`;
    return `<button class="oth ${o.sk === sk ? 'on' : ''}" data-sk="${o.sk}" style="--c:${scaleColor(o.sk)}"><i></i>${esc(o.name)}${diff}</button>`;
  }).join('')}</div>` : '';
  // Mode « changements » : on explique ce qui bouge d'un accord à l'autre
  let modHtml = '';
  if (improView.mod) {
    const kp = keyPcsOf();
    const outKey = pcs.filter(p => !kp.has(p));
    const keyName = `${noteName(song.key, song.flat)} ${song.mode === 'minor' ? 'mineur' : 'majeur'}`;
    const lines = [];
    if (prev) {
      lines.push(fresh.length || gone.length
        ? `🔀 <b>La gamme change</b> : ${esc(prev.name)} → ${scDot(sk)}<b>${esc(scName)}</b>. Notes qui bougent : ${changeText(fresh, gone, fl, prev.fl)} <span class="muted">(point blanc = nouvelle note, rond barré = note à éviter maintenant)</span>.`
        : `✅ <b>Mêmes notes</b> que sur ${esc(prev.chord)} : ne changez rien, seules les notes d'appui (grosses pastilles) se déplacent.`);
    }
    if (outKey.length) lines.push(`🧭 ${esc(c.name)} sort de la tonalité de <b>${esc(keyName)}</b> (${outKey.map(nm).join(', ')}) : emprunt ou modulation passagère, c'est pour ça que la gamme change.`);
    else lines.push(`🏠 Toutes ces notes sont dans la tonalité de <b>${esc(keyName)}</b>.`);
    if (nScale) {
      const nf = nPcs.filter(p => !pcs.includes(p)), ng = pcs.filter(p => !nPcs.includes(p));
      lines.push(`👀 Ensuite sur <b>${esc(nx.name)}</b> : ${nf.length || ng.length ? changeText(nf, ng, toneFlat(nx), fl) : 'aucune note ne change'}.`);
    }
    modHtml = `<div class="imp-mod">${lines.map(l => `<div>${l}</div>`).join('')}</div>`;
  }
  const tones = CHORDS[c.q].iv.map(i => `<span class="tone" style="background:${roleColor(intervalRole(i))}">${nm(c.root + i)} <small>${intervalLabel(i, c.q)}</small></span>`).join('');
  const tg = (k, lab, t) => `<button class="tgl ${improView[k] ? 'on' : ''}" data-iv="${k}" title="${t}">${lab}</button>`;
  const nextSc = nScale ? ` · ${scDot(nScale.sk)}${esc(noteName(nScale.tonic, nScale.pickKey === 'grid' ? song.flat : toneFlat(nx)))} ${esc(SC[nScale.sk].name)}` : '';
  $('#st-imp').innerHTML = `<div class="imp-l">
    <div class="imp-head"><div class="imp-name">${esc(c.name)}</div><div class="imp-next">ensuite <b>${esc(nx ? nx.name : '')}</b>${nextSc}</div></div>
    <div class="imp-sc" style="--c:${scaleColor(sk)}"><span class="imp-badge">${scDot(sk)}${esc(scName)}</span> <span class="imp-col">${esc(SCALE_INFO[sk]?.color || '')}</span></div>
    <div class="fbw">${improBoard(tonic, SC[sk].iv, { flat: fl, chordPcs: chordPcs(c.root, c.q), chordRoot: c.root, q: c.q, lo: improLo, frets: 7, highlight: targets,
      scaleColor: scaleColor(sk), degColors: improView.deg, others, nextPcs: sameNext ? [] : chordPcs(nx.root, nx.q),
      newPcs: improView.mod ? fresh : [], gonePcs: improView.mod ? gone : [] })}</div>
    <div class="imp-leg"><span><i class="lg-c"></i>notes de l'accord</span><span><i class="lg-s" style="--c:${improView.deg ? '#94a3b8' : scaleColor(sk)}"></i>gamme</span>${improView.others ? '<span><i class="lg-o"></i>autres gammes</span>' : ''}<span><i class="lg-t"></i>à viser</span>${sameNext ? '' : '<span><i class="lg-a"></i>accord suivant (juste avant le changement)</span>'}</div>
    <div class="imp-pos"><button class="btn sec sm" data-lo="-2">◀ Manche</button><span class="small muted">Cases ${improLo + (improLo ? 1 : 0)} à ${improLo + 7}</span><button class="btn sec sm" data-lo="2">Manche ▶</button></div>
    </div><div class="imp-r">
    <div class="imp-tools">${tg('others', '👁 Autres gammes', 'Afficher en pointillé les notes des autres gammes possibles')}${tg('mod', '🔀 Changements', 'Expliquer ce qui change d’un accord à l’autre')}${tg('deg', '🎨 Degrés', 'Colorer la gamme par degré plutôt que par gamme')}</div>
    ${chipsHtml}${modHtml}
    <div class="tones">${tones}</div>
    <div class="imp-tip">${tip}</div></div>`;
  $('#st-imp').classList.remove('ant');
}
function stageBeat(bar, beat, from, to) {
  if (!stageOpen) return;
  $$('#st-beats i').forEach((x, k) => { x.classList.toggle('on', k === beat); x.classList.toggle('one', k === 0); });
  if (bar === -1) { $('#st-pos').textContent = `Prêt… ${beat + 1}`; return; }
  const cs = song.bars[bar].chords;
  const ci = cs.length > 1 && beat >= 2 ? 1 : 0;
  const idx = song.chords.indexOf(cs[ci]);
  if (idx !== stageCur || beat === 0) {
    if (idx !== stageCur) showStageChord(cs[ci], nextChordAfter(bar, ci, from, to), bar);
    else $('#st-pos').textContent = `Mesure ${bar + 1} / ${song.bars.length}`;
    stageCur = idx;
  }
  // Juste avant un changement d'accord : on montre déjà les notes de l'accord suivant
  if (improOn) {
    const last = cs.length > 1 && ci === 0 ? 1 : 3;
    const nx = nextChordAfter(bar, ci, from, to);
    $('#st-imp').classList.toggle('ant', beat === last && chordKey(nx) !== chordKey(cs[ci]));
  }
}
function bindStage() {
  $('#st-x').onclick = closeStage;
  $('#st-impro').onclick = () => {
    setImpro(!improOn);
    const cs = song.bars[stageCfg.from].chords;
    showStageChord(cs[0], nextChordAfter(stageCfg.from, 0, stageCfg.from, stageCfg.to), stageCfg.from);
    if (audio.isPlaying()) { audio.stop(); startPlay(); }
  };
  $('#st-imp').onclick = e => {
    const tv = e.target.closest('[data-iv]');
    if (tv) { improView[tv.dataset.iv] = !improView[tv.dataset.iv]; save('glab2_impview', improView); const c = song.chords[stageCur >= 0 ? stageCur : 0]; renderImpro(c, improNext || c); return; }
    const ch = e.target.closest('[data-sk]');
    if (ch) { improPick[ch.parentElement.dataset.pk] = ch.dataset.sk; const c = song.chords[stageCur >= 0 ? stageCur : 0]; renderImpro(c, improNext || c); return; }
    const b = e.target.closest('[data-lo]'); if (!b) return;
    improLo = Math.max(0, Math.min(12, improLo + +b.dataset.lo));
    const c = song.chords[stageCur >= 0 ? stageCur : 0]; renderImpro(c, improNext || c);
  };
  $('#st-play').onclick = togglePlay;
  $$('#stage .bpm button').forEach(b => b.onclick = () => {
    bpm = Math.max(40, Math.min(240, bpm + +b.dataset.d)); updateBpmLabels();
    if (!audio.isPlaying()) { // l'objectif de tempo suit le tempo de départ
      const maxs = []; for (let x = bpm + 5; x <= Math.min(240, bpm + 60); x += 5) maxs.push(x);
      if (stageCfg.max <= bpm) stageCfg.max = bpm + 20;
      $('#st-max').innerHTML = maxs.map(x => `<option value="${x}" ${x === stageCfg.max ? 'selected' : ''}>${x} BPM</option>`).join('');
    }
  });
  $$('#stage .tg').forEach(b => b.onclick = () => {
    const k = b.dataset.st; playState[k] = !playState[k]; b.classList.toggle('on', playState[k]);
    $$('#player .tg').forEach(x => x.classList.toggle('on', playState[x.dataset.t]));
    if (audio.isPlaying()) { audio.stop(); startPlay(); }
  });
  const restart = () => { if (audio.isPlaying()) { audio.stop(); startPlay(); } };
  $('#st-from').onchange = e => { stageCfg.from = +e.target.value; if (stageCfg.to < stageCfg.from) { stageCfg.to = stageCfg.from; $('#st-to').value = String(stageCfg.to); } restart(); };
  $('#st-to').onchange = e => { stageCfg.to = +e.target.value; if (stageCfg.from > stageCfg.to) { stageCfg.from = stageCfg.to; $('#st-from').value = String(stageCfg.from); } restart(); };
  $('#st-prog').onchange = e => { stageCfg.step = +e.target.value; };
  $('#st-max').onchange = e => { stageCfg.max = +e.target.value; };
  document.addEventListener('keydown', e => { if (!stageOpen) return; if (e.key === 'Escape') closeStage(); if (e.key === ' ') { e.preventDefault(); togglePlay(); } });
}

// ------------------------------------------------------------ Export (image et PDF)
function sheetSVG() {
  const s = song;
  const cols = 4, cw = 250, ch = 290, pad = 40;
  const rows = Math.ceil(s.bars.length / cols);
  const W = pad * 2 + cols * cw;
  // tablature : 2 mesures par ligne
  const tabLines = [];
  for (let i = 0; i < s.bars.length; i += 2) {
    const grp = s.bars.slice(i, i + 2);
    tabLines.push(...renderTabLine(grp.map(b => b.guitarEv), s.pattern, grp.map(b => b.chords.map(c => c.name))).split('\n'), '');
  }
  const longest = Math.max(...tabLines.map(l => l.length), 1);
  const fs = Math.min(17, Math.floor((W - pad * 2 - 40) / (longest * 0.61)));
  const lh = Math.round(fs * 1.3);
  const gridBottom = 170 + rows * ch;
  const tabTop = gridBottom + 60;
  const H = tabTop + 30 + tabLines.length * lh + 70;
  let cells = '';
  s.bars.forEach((b, i) => {
    const x = pad + (i % cols) * cw, y = 170 + Math.floor(i / cols) * ch;
    cells += `<rect x="${x + 6}" y="${y}" width="${cw - 12}" height="${ch - 14}" rx="16" fill="#141b2e" stroke="#2a3555"/>`;
    cells += `<text x="${x + 20}" y="${y + 24}" fill="#5b6b8f" font-size="15">${i + 1}</text>`;
    const w = (cw - 24) / b.chords.length;
    b.chords.forEach((c, k) => {
      const cx = x + 12 + k * w;
      cells += `<text x="${cx + w / 2}" y="${y + 50}" fill="#eef2ff" font-size="${b.chords.length > 1 ? 22 : 28}" font-weight="800" text-anchor="middle">${esc(c.name)}</text>`;
      if (c.v) {
        const dw = Math.min(w - 10, 150), dh = dw * 1.2;
        cells += chordDiagram(c.v.frets, c.root, c.q, { flat: toneFlat(c) }).replace('<svg ', `<svg x="${cx + (w - dw) / 2}" y="${y + 62}" width="${dw}" height="${dh}" `);
      }
      cells += `<text x="${cx + w / 2}" y="${y + ch - 30}" fill="#94a3b8" font-size="15" text-anchor="middle">${esc(c.rn)}${b.chords.length > 1 ? '' : ' · ' + esc(FN_S[c.fn] || '')}</text>`;
    });
  });
  const tab = tabLines.map((l, i) => `<text x="${pad + 20}" y="${tabTop + 40 + i * lh}" xml:space="preserve">${esc(l)}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif">
    <style>.cd-fr{fill:#94a3b8;font-size:11px;font-weight:700}.cd-x{fill:#94a3b8;font-size:13px}.cd-p{fill:#facc15;font-size:12px;font-weight:800}.cd-l{fill:#fff;font-size:8px;font-weight:800}.cd-n{fill:#94a3b8;font-size:8.5px}</style>
    <rect width="100%" height="100%" fill="#0b1020"/>
    <text x="${pad}" y="70" fill="#eef2ff" font-size="38" font-weight="800">${esc(s.title)}</text>
    <text x="${pad}" y="112" fill="#38bdf8" font-size="21">${esc(keyLabel(s))} · ${esc(whose(s))} · ${esc(GUITARS[s.guitar].full)}</text>
    <text x="${pad}" y="144" fill="#94a3b8" font-size="18">${esc(methodName(s.method))} · rythmique : ${esc(s.pattern.name)} · ${bpm} BPM</text>
    ${cells}
    <text x="${pad}" y="${tabTop + 8}" fill="#eef2ff" font-size="22" font-weight="800">Tablature · ${esc(s.pattern.name)}</text>
    <rect x="${pad}" y="${tabTop + 18}" width="${W - pad * 2}" height="${tabLines.length * lh + 18}" rx="12" fill="#f8fafc"/>
    <g fill="#0f172a" font-family="Menlo, Consolas, 'DejaVu Sans Mono', monospace" font-size="${fs}" font-weight="700">${tab}</g>
    <text x="${W - pad}" y="${H - 22}" fill="#5b6b8f" font-size="15" text-anchor="end">Guitare Lab</text></svg>`;
  return { svg, W, H };
}
function sheetCanvas() {
  return new Promise((res, rej) => {
    const { svg, W, H } = sheetSVG();
    const img = new Image();
    img.onload = () => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.getContext('2d').drawImage(img, 0, 0); res(cv); };
    img.onerror = rej;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}
function fileBase() { return (song.title + ' ' + keyLabel(song)).replace(/[^\w\-À-ÿ ]+/g, '').trim().replace(/\s+/g, '-'); }
async function deliver(blob, name, type, title = song.title) {
  const file = new File([blob], name, { type });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Fichier enregistré');
}
async function exportImage() {
  try { const cv = await sheetCanvas(); cv.toBlob(b => deliver(b, fileBase() + '.png', 'image/png'), 'image/png'); }
  catch { toast('Export impossible sur ce navigateur'); }
}
// PDF minimal écrit à la main : une page à la taille de la feuille, avec l'image en JPEG
async function exportPdf() {
  try {
    const cv = await sheetCanvas();
    const jpg = await new Promise(r => cv.toBlob(b => b.arrayBuffer().then(r), 'image/jpeg', 0.92));
    const jb = new Uint8Array(jpg);
    const pw = 595, ph = Math.round(595 * cv.height / cv.width);
    const enc = new TextEncoder();
    const parts = [], offs = [];
    let len = 0;
    const push = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };
    push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
    obj(3, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
    obj(4, () => { push(`<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jb.length} >>\nstream\n`); push(jb); push('\nendstream'); });
    const content = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(5, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
    const xref = len;
    push(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map(n => String(offs[n]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    deliver(new Blob(parts, { type: 'application/pdf' }), fileBase() + '.pdf', 'application/pdf');
  } catch { toast('Export PDF impossible sur ce navigateur'); }
}

// ------------------------------------------------------------ Ma grille (accords tapés)
function bindMine() {
  $('#mine-txt').value = load('glab2_mine', '');
  $('#mine-go').onclick = () => {
    const txt = $('#mine-txt').value;
    save('glab2_mine', txt);
    const { bars, errors } = parseProgression(txt);
    $('#mine-err').innerHTML = errors.map(esc).join('<br>');
    if (!bars.length) return;
    const prog = analyze(bars);
    if (S.artist) prog.artist = S.artist;
    audio.stop(); setPlayBtn(false);
    song = buildSong(prog, prog.key);
    bpm = autoBpm();
    renderSong();
    if (!errors.length) $('#mine').open = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
}

function bindPlayer() {
  $('#pl-play').onclick = togglePlay;
  $$('#player .bpm button').forEach(b => b.onclick = () => {
    bpm = Math.max(40, Math.min(240, bpm + +b.dataset.d)); updateBpmLabels();
  });
  $$('#player .tg').forEach(b => { b.classList.toggle('on', playState[b.dataset.t]); b.onclick = () => {
    playState[b.dataset.t] = !playState[b.dataset.t]; b.classList.toggle('on', playState[b.dataset.t]);
    if (audio.isPlaying()) { audio.stop(); startPlay(); }
  }; });
}

// Volumes : un réglage par instrument, de 0 à 150 % du mixage de base, commun au lecteur et au mode jeu
const MIX = { guitar: ['🎸', 'Guitare', 0.8], bass: ['𝄢', 'Basse', 0.7], drums: ['🥁', 'Batterie', 0.6], click: ['⏱', 'Métronome', 0.5] };
const mix = Object.assign({ guitar: 100, bass: 100, drums: 100, click: 100 }, load('glab2_mix', {}));
function applyMix() { audio.setVolumes(Object.fromEntries(Object.entries(MIX).map(([k, [, , base]]) => [k, base * mix[k] / 100]))); }
function bindMixer() {
  const boxes = $$('.mixer');
  boxes.forEach((box, n) => {
    box.innerHTML = Object.entries(MIX).map(([k, [ic, name]]) => `<label for="mx-${n}-${k}"><span>${ic} ${name}</span><input type="range" id="mx-${n}-${k}" data-mx="${k}" min="0" max="150" step="5"><output></output></label>`).join('')
      + '<button class="btn sec sm" data-mx-reset>Remettre à 100 %</button>';
    box.oninput = e => { const k = e.target.dataset.mx; if (!k) return; mix[k] = +e.target.value; sync(); };
    box.querySelector('[data-mx-reset]').onclick = () => { for (const k in mix) mix[k] = 100; sync(); };
  });
  const sync = () => {
    $$('[data-mx]').forEach(i => { i.value = mix[i.dataset.mx]; i.nextElementSibling.textContent = mix[i.dataset.mx] + ' %'; });
    save('glab2_mix', mix); applyMix();
  };
  sync();
  $('#pl-mix').onclick = () => { const on = $('#pl-mixer').hidden; $('#pl-mixer').hidden = !on; $('#pl-mix').classList.toggle('on', on); $('#pl-mix').setAttribute('aria-expanded', on); };
}

// ------------------------------------------------------------ Exercices
function renderExercises() {
  if (!song) { $('#exo-list').innerHTML = '<div class="card empty">Générez d\'abord une grille dans l\'onglet Grille.</div>'; return; }
  $('#exo-ctx').innerHTML = `Grille : <b>${esc(song.title)}</b> · ${esc(keyLabel(song))} · ${song.chords.map(c => esc(c.name)).filter((v, i, a) => a.indexOf(v) === i).join(' ')}`;
  const prog = getProgress();
  const list = exercisesFor(S.level);
  if (song.artist) list.unshift(artistExercise(ARTISTS[song.artist]));
  $('#exo-list').innerHTML = list.map((ex, i) => {
    const p = prog[ex.id];
    return `<details class="card ex ${p ? 'done' : ''}" data-id="${ex.id}" ${i === 0 ? 'open' : ''}>
      <summary><span>${i + 1}.</span><span>${ex.artist ? `<small class="muted">🎤 ${esc(ex.artist)}</small><br>` : ''}${esc(ex.name)}</span><span class="badge lv">${{ deb:'Débutant', int:'Intermédiaire', adv:'Avancé' }[ex.lvl]}</span></summary>
      <div class="why">${esc(ex.why)}</div><p class="muted">${esc(ex.how)}</p>
      ${p && p.bpm ? `<p class="small">✅ Dernier tempo réussi : <b>${p.bpm} BPM</b>${p.best ? ` · record : ${p.best}` : ''}</p>` : p && p.best ? `<p class="small">✅ Record : <b>${p.best}</b> changements/minute</p>` : ''}
      <div class="body"></div></details>`;
  }).join('');
  $$('#exo-list details').forEach(d => {
    const fill = () => { if (!d.dataset.ok) { d.dataset.ok = 1; fillExercise(d, list.find(e => e.id === d.dataset.id)); } };
    if (d.open) fill();
    d.addEventListener('toggle', () => d.open && fill());
  });
}
let chTimer = null;
function fillExercise(d, ex) {
  const body = d.querySelector('.body');
  const prog = getProgress()[ex.id] || {};
  if (ex.type === 'changes') {
    const pairs = [];
    for (let i = 0; i < song.chords.length; i++) {
      const a = song.chords[i], b = song.chords[(i + 1) % song.chords.length];
      if (a.name !== b.name && !pairs.find(p => (p[0].name === a.name && p[1].name === b.name) || (p[0].name === b.name && p[1].name === a.name))) pairs.push([a, b]);
    }
    if (!pairs.length) { body.innerHTML = '<p>Cette grille n\'a qu\'un accord : passez à l\'exercice suivant.</p>'; return; }
    let pi = 0;
    const show = () => {
      const [a, b] = pairs[pi];
      body.innerHTML = `<h3>Paire ${pi + 1} / ${pairs.length}</h3><div class="row" style="justify-content:center;text-align:center">
        <div style="flex:0 0 130px"><b>${esc(a.name)}</b>${chordDiagram(a.v.frets, a.root, a.q, { flat: toneFlat(a) })}</div>
        <div style="flex:0 0 130px"><b>${esc(b.name)}</b>${chordDiagram(b.v.frets, b.root, b.q, { flat: toneFlat(b) })}</div></div>
        <div class="timer" id="ch-timer">1:00</div>
        <div class="btns" style="justify-content:center"><button class="btn" id="ch-go">⏱ Démarrer 1 minute</button><button class="btn sec" id="ch-next">Paire suivante →</button></div>
        <div class="row" style="margin-top:10px"><input type="number" id="ch-n" min="0" max="200" placeholder="Nombre de changements"><button class="btn ok" id="ch-save" style="flex:0 0 auto">Enregistrer</button></div>
        <p class="muted small">Astuce : cherchez le doigt « pivot » qui reste sur la même case entre les deux accords.</p>`;
      body.querySelector('#ch-next').onclick = () => { pi = (pi + 1) % pairs.length; show(); };
      const go = body.querySelector('#ch-go');
      go.onclick = () => {
        const el = body.querySelector('#ch-timer');
        if (chTimer) { clearInterval(chTimer); chTimer = null; go.textContent = '⏱ Démarrer 1 minute'; el.textContent = '1:00'; return; }
        let left = 60; audio.ensureCtx();
        go.textContent = '■ Arrêter';
        chTimer = setInterval(() => {
          left--; el.textContent = `0:${String(left).padStart(2, '0')}`;
          if (left <= 0) { clearInterval(chTimer); chTimer = null; el.textContent = 'Stop !'; audio.playMidiSeq([76, 81], 'strat', 0.15); go.textContent = '⏱ Recommencer'; }
        }, 1000);
      };
      body.querySelector('#ch-save').onclick = () => {
        const n = +body.querySelector('#ch-n').value; if (!n) return;
        const best = Math.max(prog.best || 0, n);
        saveProgress(ex.id, { best });
        toast(n >= best ? `Nouveau record : ${n} ! 🎉` : `Noté. Record : ${best}`);
      };
    };
    show();
    return;
  }
  if (ex.type === 'rhythm') {
    const one = song.chords[0];
    const ev = barEvents(song.pattern, [one.v], [rootPosition(one.root, one.v.pos || 3)]);
    body.innerHTML = `<p><b>Motif : ${esc(song.pattern.name)}</b></p><div class="tip">${esc(song.pattern.tip)}</div>
      <div class="tab">${esc(renderTabLine([ev, ev], song.pattern, [[one.name], [one.name]]))}</div>${tempoLadder(ex, prog, 60)}
      <div class="btns"><button class="btn sec sm" data-solo>🔁 Écouter le motif seul (4 mesures)</button></div>`;
    const sb = body.querySelector('[data-solo]');
    sb.textContent = '▶ Écouter le motif en boucle';
    sb.onclick = () => exoToggle(sb, '▶ Écouter le motif en boucle', () => {
      const s2 = Object.assign({}, song, { bars: [0,1].map(() => ({ chords: [one], guitarEv: ev, gSteps: song.pattern.steps })) });
      audio.play(s2, { bpm: prog.bpm ? prog.bpm + 5 : 60, guitar: true, bass: false, drums: false, metro: true, loop: true, countIn: true });
    });
    bindLadder(body, ex);
    return;
  }
  const r = ex.build(song, S.level);
  const tempo = prog.bpm ? prog.bpm + 5 : r.bpm[0];
  body.innerHTML = `${r.extra ? `<p class="small">${r.extra}</p>` : ''}<div class="tab">${esc(r.tab)}</div>
    <div class="btns"><button class="btn sm" data-listen>▶ Écouter en boucle (${tempo} BPM)</button></div>${tempoLadder(ex, prog, r.bpm[0], r.bpm)}`;
  if (ex.id === 'scale') {
    const sk = scaleForProgression(song) || 'ionian';
    body.querySelector('.tab').insertAdjacentHTML('afterend', `<div class="fbw">${fretboard(song.key, SCALES[sk].iv, { flat: song.flat })}</div>${degLegend()}`);
  }
  const lb = body.querySelector('[data-listen]');
  lb.onclick = () => exoToggle(lb, `▶ Écouter en boucle (${tempo} BPM)`, () => playSeq(r.audio, tempo));
  bindLadder(body, ex);
}
function tempoLadder(ex, prog, start, steps) {
  const cur = prog.bpm ? prog.bpm + 5 : start;
  return `<h3>Tempo</h3><p class="small">Jouez avec le métronome à <b>${cur} BPM</b>. Quand c'est propre 3 fois de suite sans erreur, validez : le tempo suivant sera proposé la prochaine fois.</p>
    <div class="btns"><button class="btn sec sm" data-met="${cur}">⏱ Métronome ${cur}</button><button class="btn ok sm" data-ok="${cur}">✅ Réussi à ${cur} BPM</button></div>`;
}
function bindLadder(body, ex) {
  const mb = body.querySelector('[data-met]');
  mb.onclick = () => exoToggle(mb, `⏱ Métronome ${mb.dataset.met}`, () => audio.playMetronome(+mb.dataset.met));
  body.querySelector('[data-ok]').onclick = e => { const b = +e.target.dataset.ok; saveProgress(ex.id, { bpm: b }); audio.stop(); toast(`Bravo ! Prochain objectif : ${b + 5} BPM`); renderExercises(); };
}
function playSeq(a, tempo) {
  const step = 60 / tempo / (a.steps / 4);
  const total = Math.max(...a.seq.map(n => n.t)) + 1;
  const bars = Math.ceil(total / a.steps);
  audio.playSequence(a.seq, { stepDur: step, total: bars * a.steps, loop: true, timbre: song.timbre, metro: true, stepsPerBeat: a.steps / 4 });
}
// Un seul bouton lecture/arrêt actif à la fois dans les exercices
let exoBtn = null;
function exoToggle(btn, label, start) {
  const wasMe = exoBtn === btn && audio.isPlaying();
  audio.stop(); setPlayBtn(false);
  if (exoBtn) { exoBtn.textContent = exoBtn.dataset.label || exoBtn.textContent; exoBtn.classList.remove('on'); }
  exoBtn = null;
  if (wasMe) return;
  btn.dataset.label = label;
  activity = 'exo';
  start();
  exoBtn = btn; btn.textContent = '■ Arrêter'; btn.classList.add('on');
}

// ------------------------------------------------------------ Oreille
let ear = load('glab2_ear', { ok: 0, tot: 0, streak: 0, best: 0 });
const EAR_MODES = {
  mm:   { name:'Majeur ou mineur ?', lvl:'deb' },
  deg:  { name:'Quel degré ?', lvl:'deb' },
  grid: { name:'Les accords de ma grille', lvl:'deb' },
  cad:  { name:'Cadences', lvl:'deb' },
  prog: { name:'Dictée de grille', lvl:'int' },
  iv:   { name:'Intervalles', lvl:'deb' },
  qual: { name:'Type d\'accord (7e)', lvl:'int' },
  fb:   { name:'Notes du manche', lvl:'deb' }
};
const CADS = [
  { n:'Parfaite (V → I)', seq:[[0,''],[5,''],[7,'7'],[0,'']], why:'La dominante (V7) se résout sur la tonique : sensation de point final. C\'est la fin de presque toutes les chansons.' },
  { n:'Plagale (IV → I)', seq:[[0,''],[7,''],[5,''],[0,'']], why:'La sous-dominante revient à la tonique : fin plus douce, le « Amen » des églises.' },
  { n:'Demi-cadence (→ V)', seq:[[0,''],[9,'m'],[5,''],[7,'']], why:'La phrase s\'arrête sur la dominante : ça reste en suspens, comme une virgule ou une question.' },
  { n:'Rompue (V → vi)', seq:[[0,''],[5,''],[7,'7'],[9,'m']], why:'On attend la tonique et on tombe sur le vi mineur : effet de surprise, souvent pour relancer la phrase.', lvl:'int' }
];
function earDegSet() {
  return S.level === 'deb' ? [['I',0,''],['IV',5,''],['V',7,''],['vi',9,'m']]
    : [['I',0,''],['ii',2,'m'],['iii',4,'m'],['IV',5,''],['V',7,''],['vi',9,'m']].concat(S.level === 'adv' ? [['bVII',10,''],['iv',5,'m']] : []);
}
function renderEarHead() {
  $('#ear-score').innerHTML = `<span class="badge">Réussite : ${ear.tot ? Math.round(ear.ok / ear.tot * 100) : 0} %</span><span class="badge">Série : ${ear.streak} 🔥</span><span class="badge m">Record : ${ear.best} 🏆</span>`;
  const sugg = J.EAR_PATH[S.level].find(k => !J.data().ear[k]) || J.EAR_PATH[S.level].filter(k => J.earRate(k) !== null).sort((a, b) => J.earRate(a) - J.earRate(b))[0];
  $('#ear-modes').innerHTML = Object.entries(EAR_MODES).map(([k, m]) => { const r = J.earRate(k); return `<button class="btn sec sm ${k === sugg ? 'sug' : ''}" data-m="${k}">${m.name}${r !== null ? ` <small>${r} %</small>` : ''}</button>`; }).join('');
  $('#ear-modes').onclick = e => { const b = e.target.closest('button'); if (b) earQuestion(b.dataset.m); };
}
function earScore(ok, mode) {
  ear.tot++; if (ok) { ear.ok++; ear.streak++; ear.best = Math.max(ear.best, ear.streak); } else ear.streak = 0;
  save('glab2_ear', ear);
  J.logEar(mode, ok); J.addTime(6, 'ear');
  renderEarHead();
}
function earNext(mode, explain) {
  const nx = document.createElement('div');
  nx.innerHTML = `${explain ? `<div class="why">${explain}</div>` : ''}<div class="btns"><button class="btn">Question suivante →</button></div>`;
  nx.querySelector('button').onclick = () => earQuestion(mode);
  $('#ear-area').appendChild(nx);
}
function earAnswer(ok, btn, goodVal, mode, explain) {
  earScore(ok, mode);
  $$('#ear-area .choices button').forEach(b => { b.disabled = true; if (b.dataset.v === goodVal) b.classList.add('good'); });
  if (!ok) btn.classList.add('bad');
  earNext(mode, explain);
}
function voicedMidi(root, q) {
  const v = findVoicings(root, q, profileFor('strat', 'jazz', 'adv', q), 1)[0] || findVoicings(root, q, profileFor('acoustic', 'pop', 'int', q), 1)[0];
  return v.frets.map((f, s) => f >= 0 ? TUNING[s] + f : null).filter(x => x !== null);
}
const fretsMidi = fr => fr.map((f, s) => f >= 0 ? TUNING[s] + f : null).filter(x => x !== null);
function strumMidi(midis, t, timbre = 'acoustic') { midis.forEach((m, i) => audio.playNote(t + i * 0.03, m, { timbre, vel: 0.7, dur: 1.6 })); }
function playChordSeq(list, gap = 1.1) { const t = audio.getCtx().currentTime + 0.05; list.forEach((m, i) => strumMidi(m, t + i * gap)); }
function earQuestion(mode) {
  audio.ensureCtx(); audio.stop();
  const area = $('#ear-area');
  let q, choices, good, play, explain = '';
  if (mode === 'prog') return earProg();
  if (mode === 'mm') {
    const r = Math.floor(Math.random() * 12), minor = Math.random() < 0.5;
    good = minor ? 'Mineur' : 'Majeur'; choices = ['Majeur', 'Mineur'];
    q = 'Écoutez l\'accord : majeur (lumineux) ou mineur (sombre) ?';
    explain = minor ? 'Mineur : la tierce est à 1 ton ½ de la fondamentale (tierce mineure), d\'où la couleur sombre.' : 'Majeur : la tierce est à 2 tons de la fondamentale (tierce majeure), d\'où la couleur lumineuse.';
    play = () => strumMidi(voicedMidi(r, minor ? 'm' : ''), audio.getCtx().currentTime + 0.05);
  } else if (mode === 'deg') {
    const key = Math.floor(Math.random() * 12);
    const set = earDegSet();
    const pick = rnd(set.slice(1));
    good = pick[0]; choices = set.map(x => x[0]);
    q = 'On entend d\'abord la tonique (I), puis un autre accord. Lequel ?';
    play = () => playChordSeq([voicedMidi(key, ''), voicedMidi(mod12(key + pick[1]), pick[2])], 1.3);
  } else if (mode === 'grid') {
    if (!song || song.method === 'neo' || song.method === 'coltrane') { area.innerHTML = `<h2>${EAR_MODES.grid.name}</h2><p>Cet exercice utilise les accords de votre grille. Elle change de tonalité à chaque accord : choisissez une grille plus classique (Grilles célèbres, Fonctions tonales…).</p>`; return; }
    const uniq = []; song.chords.forEach(c => { if (c.v && !uniq.find(u => u.rn === c.rn)) uniq.push(c); });
    if (uniq.length < 2) { area.innerHTML = `<h2>${EAR_MODES.grid.name}</h2><p>Votre grille n'a qu'un seul accord : générez-en une autre.</p>`; return; }
    const ton = uniq.find(c => c.off === 0) || null;
    const pool = uniq.filter(c => c !== ton);
    const pick = rnd(pool);
    good = pick.rn; choices = uniq.map(c => c.rn);
    q = `Grille actuelle (${esc(keyLabel(song))}). On entend la tonique, puis un accord de la grille, sans son nom. Lequel ?`;
    const tonMidi = ton ? fretsMidi(ton.v.frets) : voicedMidi(song.key, song.mode === 'minor' ? 'm' : '');
    explain = `C'était <b>${esc(pick.name)}</b> (${esc(pick.rn)}, ${esc(FN[pick.fn] || '')}). ${esc(pick.why || '')}`;
    play = () => playChordSeq([tonMidi, fretsMidi(pick.v.frets)], 1.3);
  } else if (mode === 'cad') {
    const set = CADS.filter(c => !c.lvl || S.level !== 'deb');
    const pick = rnd(set), key = Math.floor(Math.random() * 12);
    good = pick.n; choices = set.map(c => c.n);
    q = 'Écoutez les 4 accords : comment se termine la phrase ?';
    explain = pick.why;
    play = () => playChordSeq(pick.seq.map(([o, qq]) => voicedMidi(mod12(key + o), qq)), 0.95);
  } else if (mode === 'iv') {
    const IV = S.level === 'deb' ? [['Tierce maj.',4],['Quarte',5],['Quinte',7],['Octave',12]] : [['2de min.',1],['2de maj.',2],['Tierce min.',3],['Tierce maj.',4],['Quarte',5],['Triton',6],['Quinte',7],['6te min.',8],['6te maj.',9],['7e min.',10],['7e maj.',11],['Octave',12]];
    const pick = rnd(IV), base = 52 + Math.floor(Math.random() * 10);
    good = pick[0]; choices = IV.map(x => x[0]);
    q = 'Deux notes l\'une après l\'autre : quel est l\'écart (intervalle) ?';
    play = () => audio.playMidiSeq([base, base + pick[1]], 'nylon', 0.7);
  } else if (mode === 'qual') {
    const Q = [['maj7','maj7'],['m7','m7'],['7','7'],['m7b5','m7♭5']].concat(S.level === 'adv' ? [['dim7','dim7'],['6','6'],['9','9']] : []);
    const pick = rnd(Q), r = Math.floor(Math.random() * 12);
    good = pick[1]; choices = Q.map(x => x[1]);
    q = 'Quel type d\'accord de septième entendez-vous ?';
    play = () => strumMidi(voicedMidi(r, pick[0]), audio.getCtx().currentTime + 0.05);
  } else {
    const s = Math.floor(Math.random() * 6), f = Math.floor(Math.random() * (S.level === 'deb' ? 6 : 13));
    good = SHARP[mod12(TUNING[s] + f)]; choices = SHARP;
    q = `Quelle note se trouve sur la corde de <b>${['Mi grave','La','Ré','Sol','Si','Mi aigu'][s]}</b>, case <b>${f}</b> ?`;
    play = () => audio.playMidiSeq([TUNING[s] + f], 'acoustic');
  }
  area.innerHTML = `<h2>${EAR_MODES[mode].name}</h2><p>${q}</p><div class="btns"><button class="btn" id="ear-play">🔊 ${mode === 'fb' ? 'Écouter la réponse après' : 'Écouter / réécouter'}</button></div>
    <div class="choices ${mode === 'cad' ? 'wide' : ''}">${choices.map(c => `<button data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
  if (mode !== 'fb') play();
  $('#ear-play').onclick = play;
  area.querySelector('.choices').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; earAnswer(b.dataset.v === good, b, good, mode, explain); if (mode === 'fb') play(); };
}
// Dictée : 4 accords, le premier est la tonique ; retrouver les 3 suivants dans l'ordre
function earProg() {
  const set = earDegSet(), key = Math.floor(Math.random() * 12);
  const seq = [set[0]];
  while (seq.length < 4) { const c = rnd(set); if (c !== seq[seq.length - 1]) seq.push(c); }
  const ans = [];
  const play = () => playChordSeq(seq.map(([, o, qq]) => voicedMidi(mod12(key + o), qq)), 1.0);
  const area = $('#ear-area');
  const slots = () => `<div class="slots">${seq.map((c, i) => `<span class="slot ${i === 0 ? 'fix' : ''} ${i === ans.length + 1 ? 'cur' : ''}">${i === 0 ? 'I' : esc(ans[i - 1] || '?')}</span>`).join('')}</div>`;
  area.innerHTML = `<h2>${EAR_MODES.prog.name}</h2><p>4 accords : le premier est la tonique (I). Retrouvez les 3 suivants, dans l'ordre.</p>
    <div class="btns"><button class="btn" id="ear-play">🔊 Écouter / réécouter</button><button class="btn sec" id="ear-undo">↩ Effacer</button></div>
    <div id="ear-slots">${slots()}</div>
    <div class="choices">${set.map(c => `<button data-v="${c[0]}">${c[0]}</button>`).join('')}</div>`;
  play();
  $('#ear-play').onclick = play;
  $('#ear-undo').onclick = () => { if (ans.length && ans.length < 3) { ans.pop(); $('#ear-slots').innerHTML = slots(); } };
  area.querySelector('.choices').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled || ans.length >= 3) return;
    ans.push(b.dataset.v); $('#ear-slots').innerHTML = slots();
    if (ans.length < 3) return;
    const ok = ans.every((a, i) => a === seq[i + 1][0]);
    $$('#ear-slots .slot').forEach((el, i) => { if (i) el.classList.add(ans[i - 1] === seq[i][0] ? 'good' : 'bad'); });
    $$('#ear-area .choices button').forEach(x => x.disabled = true);
    earScore(ok, 'prog');
    earNext('prog', `Réponse : <b>${seq.map(c => c[0]).join(' – ')}</b>. Astuce : chantez la note grave de chaque accord (la basse) ; elle suffit souvent pour trouver le degré.`);
  };
}

// ------------------------------------------------------------ Outils
function closeTuner() { stopTuner(); tunerOn = false; $('#tn-start').textContent = '🎙 Activer le micro'; }
function bindTools() {
  const refs = [['Mi grave', 40], ['La', 45], ['Ré', 50], ['Sol', 55], ['Si', 59], ['Mi aigu', 64]];
  $('#tn-refs').innerHTML = refs.map(([n, m]) => `<button class="btn sec sm" data-m="${m}">${n}</button>`).join('');
  $('#tn-refs').onclick = e => { const b = e.target.closest('button'); if (b) audio.refTone(+b.dataset.m); };
  $('#tn-start').onclick = async () => {
    if (tunerOn) { closeTuner(); return; }
    try {
      await startTuner(p => {
        $('#tn-note').textContent = p.note + p.octave;
        const pin = $('#tn-pin'); pin.style.left = (50 + Math.max(-50, Math.min(50, p.cents))) + '%';
        pin.classList.toggle('ok', Math.abs(p.cents) <= 5);
        $('#tn-info').textContent = `${p.freq.toFixed(1)} Hz · ${p.cents > 0 ? '+' : ''}${p.cents} cents ${Math.abs(p.cents) <= 5 ? '✓ juste' : p.cents < 0 ? '(trop bas, serrez)' : '(trop haut, desserrez)'}`;
      });
      tunerOn = true; $('#tn-start').textContent = '■ Arrêter le micro';
    } catch { closeTuner(); $('#tn-info').textContent = 'Micro indisponible : autorisez l\'accès au micro dans le navigateur.'; }
  };
  let mbpm = 80, taps = [];
  const upd = () => $('#mt-bpm').textContent = mbpm + ' BPM';
  $$('#p-tools .bpm button').forEach(b => b.onclick = () => { mbpm = Math.max(30, Math.min(240, mbpm + +b.dataset.d)); upd(); if (audio.isPlaying()) audio.playMetronome(mbpm); });
  $('#mt-go').onclick = () => {
    if (audio.isPlaying()) { audio.stop(); $('#mt-go').textContent = '▶ Démarrer'; setPlayBtn(false); return; }
    activity = 'exo'; audio.playMetronome(mbpm); $('#mt-go').textContent = '■ Arrêter';
  };
  $('#mt-tap').onclick = () => {
    const now = performance.now(); taps = taps.filter(t => now - t < 3000); taps.push(now);
    if (taps.length >= 2) { const d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); mbpm = Math.round(60000 / d); upd(); }
  };
}

// ------------------------------------------------------------ Favoris
function saveFav() {
  const favs = load('glab2_favs', []);
  favs.unshift(Object.assign({ t: song.title, d: Date.now(), names: song.chords.map(c => c.name) }, snapshot()));
  save('glab2_favs', favs.slice(0, 100));
  toast('Grille sauvegardée ⭐');
  renderFavs();
}
function renderFavs() {
  const favs = load('glab2_favs', []);
  if (!favs.length) { $('#fav-list').innerHTML = '<div class="empty">Aucune grille sauvegardée. Appuyez sur ⭐ sous une grille pour la garder.</div>'; return; }
  $('#fav-list').innerHTML = favs.map((f, i) => `<div class="fav item"><div class="t"><b>${esc(f.t)}</b><div class="muted small">${GUITARS[f.S.guitar].name} · ${esc(ARTISTS[f.S.artist] ? like(f.S.artist) : STYLES[f.S.style].name)} · ${esc(f.names.filter((v, k, a) => a.indexOf(v) === k).join(' '))}</div></div>
    <button class="btn sm" data-o="${i}">Ouvrir</button><button class="btn sec sm" data-x="${i}">🗑</button></div>`).join('');
  $('#fav-list').onclick = e => {
    const o = e.target.closest('[data-o]'), x = e.target.closest('[data-x]');
    const favs = load('glab2_favs', []);
    if (x) { favs.splice(+x.dataset.x, 1); save('glab2_favs', favs); renderFavs(); return; }
    if (o) {
      const f = favs[+o.dataset.o];
      S = Object.assign({}, DEF, f.S); renderSettings();
      audio.stop(); setPlayBtn(false);
      song = buildSong(f.prog, f.key, f.pat, f.v); bpm = f.bpm || STYLES[S.style].bpm; selected = 0;
      renderSong(); goTab('prog');
    }
  };
}

// ------------------------------------------------------------ Sauvegarde (fichier)
function bindBackup() {
  const info = $('#bk-info');
  let pending = null;
  $('#bk-out').onclick = () => deliver(new Blob([exportData()], { type: 'application/json' }), `guitare-lab-${J.today()}.json`, 'application/json', 'Sauvegarde Guitare Lab');
  $('#bk-in').onclick = () => $('#bk-file').click();
  $('#bk-file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    pending = null; $('#bk-ok').hidden = true;
    try {
      pending = readBackup(await f.text());
      const d = pending.date, when = isNaN(d) ? '' : ' du ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
      info.textContent = `Sauvegarde${when} : ${pending.favs} grille${pending.favs > 1 ? 's' : ''} favorite${pending.favs > 1 ? 's' : ''}, ${pending.days} jour${pending.days > 1 ? 's' : ''} de pratique. La restaurer remplace tout ce qui est sur ce téléphone.`;
      $('#bk-ok').hidden = false;
    } catch (err) { info.textContent = err.message; }
  };
  $('#bk-ok').onclick = () => {
    if (!pending) return;
    audio.stop();
    try { restore(pending); location.reload(); } catch { info.textContent = 'Restauration impossible : la mémoire du navigateur est pleine ou bloquée. Rien n\'a été changé.'; }
  };
  // demande au navigateur de ne pas effacer les données de l'app quand il fait de la place
  try { navigator.storage?.persist?.().catch(() => {}); } catch {}
}

// ------------------------------------------------------------ Parcours (suivi de progression)
let activity = 'grid';
const QNAME = q => q === '' ? 'majeurs' : q === 'm' ? 'mineurs' : q === '5' ? 'power chords' : displayQ(q);
function suggCtx() {
  return { methods: METHODS, ear: EAR_MODES, styles: GUITARS[S.guitar].styles, styleName: k => STYLES[k].name, infl: INFL };
}
function renderNextTip() {
  const el = $('#next-tip'); if (!el) return;
  const s0 = J.suggestions(S, suggCtx())[0];
  if (!s0) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<span>👉 Suite logique</span> ${s0.icon} ${esc(s0.title)}`;
  el.onclick = () => doAct(s0.act);
}
function doAct(a) {
  if (a.type === 'method') { S.method = a.method; S.artist = ''; renderSettings(); goTab('prog'); newSong(); toast(METHODS[a.method].name); }
  else if (a.type === 'style') { S.style = a.style; S.artist = ''; S.pattern = 'auto'; renderSettings(); goTab('prog'); newSong(); toast(STYLES[a.style].name); }
  else if (a.type === 'level') { S.level = a.level; renderSettings(); renderEarHead(); goTab('prog'); newSong(); toast('Nouveau niveau 🚀'); }
  else if (a.type === 'exo') {
    goTab('exo');
    const d = $(`#exo-list details[data-id="${a.id}"]`);
    if (d) { d.open = true; setTimeout(() => d.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }
  }
  else if (a.type === 'ear') { goTab('ear'); earQuestion(a.mode); }
  else if (a.type === 'impro') { goTab('prog'); openStage(true); }
  else if (a.type === 'stage') { goTab('prog'); openStage(); $('#st-loop').open = true; }
  else goTab(a.tab || 'prog');
}
function fmtMin(sec) { const m = Math.round(sec / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; }
function renderJournal() {
  const D = J.data();
  const wk = J.week(), wkSec = wk.reduce((a, d) => a + d.s, 0);
  const maxS = Math.max(15 * 60, ...wk.map(d => d.s));
  const total = Object.values(D.days).reduce((a, d) => a + (d.s || 0), 0);
  const nChords = Object.keys(D.chords).length;
  const sugg = J.suggestions(S, suggCtx());
  const quals = Object.entries(D.quals).sort((a, b) => b[1] - a[1]);
  const earRows = Object.entries(EAR_MODES).filter(([k]) => D.ear[k]).map(([k, m]) => {
    const r = J.earRate(k);
    return `<div class="erow"><span>${m.name}</span><div class="ebar"><i style="width:${r}%;background:${r >= 80 ? 'var(--ok)' : r >= 60 ? 'var(--warn)' : 'var(--bad)'}"></i></div><b>${r} %</b><small class="muted">${D.ear[k].tot} q.</small></div>`;
  }).join('');
  const meths = Object.keys(METHODS).filter(k => k !== 'auto');
  $('#journal').innerHTML = `
    <div class="card hl"><h2>📈 Mon parcours</h2>
      <div class="stats">
        <div><b>${J.streak()}</b><span>jour${J.streak() > 1 ? 's' : ''} de suite 🔥</span></div>
        <div><b>${fmtMin(wkSec)}</b><span>cette semaine</span></div>
        <div><b>${D.grids.length}</b><span>grilles jouées</span></div>
        <div><b>${nChords}</b><span>accords différents</span></div>
      </div>
      <div class="week">${wk.map(d => `<div><i style="height:${Math.round(d.s / maxS * 100)}%" class="${d.s >= 60 ? 'ok' : ''}"></i><span>${d.label}</span></div>`).join('')}</div>
      <p class="muted small">Temps compté quand l'app joue (grille, exercices, impro) et pendant l'entraînement de l'oreille. Total : ${fmtMin(total)}. Une journée compte dans la série à partir d'1 minute.</p>
    </div>
    <div class="card"><h2>👉 Ta suite logique</h2>
      ${sugg.length ? sugg.map((x, i) => `<div class="sugg"><div class="si">${x.icon}</div><div class="st"><b>${esc(x.title)}</b><div class="small muted">${esc(x.why)}</div></div><button class="btn sm" data-sg="${i}">Y aller</button></div>`).join('') : '<p class="muted">Tout est à jour : continue sur ta lancée !</p>'}
    </div>
    <div class="card"><h2>🧭 Ce que tu as exploré</h2>
      <h3>Types d'accords joués</h3>
      <div class="chips">${quals.length ? quals.map(([q, n]) => `<span class="chip">${esc(QNAME(q))} <small>×${n}</small></span>`).join('') : '<span class="muted small">Rien encore : joue une grille jusqu\'au bout.</span>'}</div>
      <h3>Méthodes harmoniques (${meths.filter(k => D.methods[k]).length}/${meths.length})</h3>
      <div class="chips">${meths.map(k => `<span class="chip ${D.methods[k] ? 'on' : ''}">${D.methods[k] ? '✓ ' : ''}${esc(METHODS[k].name)}</span>`).join('')}</div>
      <h3>Styles (${Object.keys(D.styles).length}/${Object.keys(STYLES).length})</h3>
      <div class="chips">${Object.keys(STYLES).map(k => `<span class="chip ${D.styles[k] ? 'on' : ''}">${D.styles[k] ? '✓ ' : ''}${esc(STYLES[k].name)}</span>`).join('')}</div>
      <h3>Artistes (${Object.keys(ARTISTS).filter(k => D.artists[k]).length}/${Object.keys(ARTISTS).length})</h3>
      <div class="chips">${Object.values(ARTISTS).map(a => `<span class="chip ${D.artists[a.id] ? 'on' : ''}">${D.artists[a.id] ? '✓ ' : ''}${esc(a.name)}</span>`).join('')}</div>
    </div>
    ${earRows ? `<div class="card"><h2>👂 Oreille (12 dernières réponses)</h2>${earRows}</div>` : ''}
    <div class="card"><h2>🕘 Dernières grilles jouées</h2>
      ${D.grids.length ? D.grids.slice(0, 8).map((g, i) => `<div class="fav item"><div class="t"><b>${esc(g.t)}</b><div class="muted small">${new Date(g.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} · ${esc(ARTISTS[g.artist] ? like(g.artist) : STYLES[g.style]?.name || '')} · ${esc(g.names.join(' '))}</div></div>${g.prog ? `<button class="btn sm" data-rg="${i}">Rejouer</button>` : ''}</div>`).join('') : '<p class="muted small">Une grille apparaît ici quand vous l\'avez écoutée ou jouée jusqu\'au bout.</p>'}
    </div>`;
  $('#journal').onclick = e => {
    const sg = e.target.closest('[data-sg]'), rg = e.target.closest('[data-rg]');
    if (sg) doAct(sugg[+sg.dataset.sg].act);
    if (rg) {
      const g = J.data().grids[+rg.dataset.rg];
      S = Object.assign({}, DEF, g.S); renderSettings();
      audio.stop(); setPlayBtn(false);
      song = buildSong(g.prog, g.key, g.pat, g.v); bpm = g.bpm || STYLES[S.style].bpm; selected = 0;
      renderSong(); goTab('prog');
    }
  };
}
function bindJournal() {
  // temps de pratique : compté toutes les 5 s tant que l'app joue
  setInterval(() => { if (audio.isPlaying() && document.visibilityState !== 'hidden') J.addTime(5, activity); }, 5000);
  const rb = $('#j-reset');
  rb.onclick = () => {
    if (!rb.dataset.arm) { rb.dataset.arm = 1; rb.textContent = '⚠️ Toucher encore pour tout effacer'; setTimeout(() => { delete rb.dataset.arm; rb.textContent = '🗑 Effacer mon parcours'; }, 4000); return; }
    J.resetAll(); delete rb.dataset.arm; rb.textContent = '🗑 Effacer mon parcours'; renderJournal(); renderNextTip(); renderEarHead(); toast('Parcours effacé');
  };
}

// ------------------------------------------------------------ Navigation
function goTab(p) {
  closeSheet(); closeStage();
  if (exoBtn) { audio.stop(); exoBtn.textContent = exoBtn.dataset.label; exoBtn.classList.remove('on'); exoBtn = null; }
  $$('.panel').forEach(x => x.classList.toggle('on', x.id === 'p-' + p));
  $$('.nav button').forEach(b => b.classList.toggle('on', b.dataset.p === p));
  $('#player').classList.toggle('on', !!song && (p === 'prog'));
  if (p !== 'tools') closeTuner();
  if (p === 'fav') renderJournal();
  window.scrollTo(0, 0);
}

// ------------------------------------------------------------ Démarrage
renderSettings();
bindSettings();
bindPlayer();
bindMixer();
bindBackup();
bindAwake();
bindStage();
bindMine();
bindTools();
renderEarHead();
renderFavs();
bindJournal();
renderJournal();
renderExercises();
$('#sheet-x').onclick = closeSheet;
$('#sheet').onclick = e => { if (e.target.id === 'sheet') closeSheet(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
$('.nav').onclick = e => { const b = e.target.closest('button'); if (b) goTab(b.dataset.p); };
if (!restoreSong()) newSong(false);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

import { KEYS, CHORDS, SCALES, mod12, noteName, simplify, enrich, roman, chordPcs, intervalLabel, intervalRole, scaleForChord, TUNING, SHARP, FR } from './theory.js';
import { profileFor, findVoicings, voiceProgression } from './voicings.js';
import { generate, METHODS } from './harmony.js';
import { patternsFor, PATTERNS, barEvents, renderTabLine, rootPosition } from './rhythm.js';
import * as audio from './audio.js';
import { chordDiagram, fretboard, roleColor } from './svg.js';
import { exercisesFor, scaleForProgression, getProgress, saveProgress } from './exercises.js';
import { startTuner, stopTuner } from './tuner.js';
import { parseProgression, analyze, substitutions } from './custom.js';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const rnd = a => a[Math.floor(Math.random() * a.length)];

// ------------------------------------------------------------ Données des guitares et styles
const GUITARS = {
  acoustic: { name:'Folk', icon:'🪕', full:'Guitare folk', styles:['pop','ballade','fingerstyle','rock','blues','reggae'] },
  nylon:    { name:'Classique', icon:'🎼', full:'Guitare classique (nylon)', styles:['bossa','flamenco','fingerstyle','jazz','ballade'] },
  strat:    { name:'Strat', icon:'⚡', full:'Électrique type Strat', styles:['funk','blues','rock','neosoul','reggae','pop'] },
  lespaul:  { name:'Les Paul', icon:'🔥', full:'Électrique type Les Paul', styles:['rock','blues','jazz','neosoul'] }
};
const STYLES = {
  pop:{ name:'Pop / Folk', bpm:96 }, rock:{ name:'Rock', bpm:112 }, blues:{ name:'Blues', bpm:84 }, funk:{ name:'Funk', bpm:100 },
  jazz:{ name:'Jazz', bpm:120 }, bossa:{ name:'Bossa nova', bpm:128 }, neosoul:{ name:'Néo-soul / R&B', bpm:76 },
  reggae:{ name:'Reggae', bpm:80 }, flamenco:{ name:'Flamenco / Rumba', bpm:104 }, ballade:{ name:'Ballade', bpm:70 }, fingerstyle:{ name:'Fingerstyle', bpm:88 }
};
// Conseils de son selon guitare + style
const SOUND = {
  acoustic: { _:'Attaquez près de la rosace pour un son chaud, vers le chevalet pour plus de précision.', rock:'Médiator moyen, grattés appuyés, laissez sonner les cordes à vide.', blues:'Jouez au pouce et étouffez légèrement les basses avec la paume.', reggae:'Accords très courts : relâchez la main gauche juste après chaque coup.' },
  nylon:    { _:'Jouez aux doigts (p-i-m-a), avec la pulpe et un peu d\'ongle.', bossa:'Pouce doux et régulier, doigts légèrement plus forts pour les accords syncopés.', flamenco:'Attaque près du chevalet pour plus de mordant, rasgueados avec les ongles.', jazz:'Son rond : jouez près de la touche.' },
  strat:    { _:'Position 2 ou 4 du sélecteur (micros combinés) pour le son « cristallin ».', funk:'Position 4, un peu de compression, médiator fin : cocottes sèches.', blues:'Micro manche, légère saturation, attaque au doigt ou médiator.', rock:'Micro chevalet avec saturation moyenne.', neosoul:'Micro manche, son clair, un peu de chorus et de réverbe.', reggae:'Micro chevalet, son clair et brillant, accords courts.', pop:'Position 2, son clair légèrement compressé.' },
  lespaul:  { _:'Micro manche pour un son velouté, chevalet pour le crunch.', rock:'Micro chevalet, saturation : préférez les power chords, ils restent clairs.', blues:'Micro manche, saturation légère, potentiomètre de tonalité vers 7.', jazz:'Micro manche, tonalité à 4-5 : son chaud et rond.', neosoul:'Micro manche en son clair, volume de la guitare un peu baissé.' }
};
const FN_S = { x:'Chromatique', T:'Tonique', SD:'Sous-dom.', D:'Dominante', sec:'Dom. sec.', tri:'Tritonique', EMP:'Emprunt', MOD:'Modal', NR:'Néo-R.', pass:'Passage', blues:'Blues' };
const FN = { x:'Hors tonalité', T:'Tonique', SD:'Sous-dominante', D:'Dominante', sec:'Dom. secondaire', tri:'Subst. tritonique', EMP:'Emprunt', MOD:'Modal', NR:'Néo-riemannien', pass:'Passage', blues:'Blues' };

// ------------------------------------------------------------ État
const methodName = m => m === 'custom' ? 'Ma grille' : METHODS[m].name;
const DEF = { guitar:'acoustic', level:'deb', style:'pop', key:'auto', method:'auto', nbars:8, pattern:'auto' };
const firstVisit = !localStorage.getItem('glab2_settings');
let S = Object.assign({}, DEF, load('glab2_settings', {}));
let song = null, selected = 0, playState = { guitar:true, bass:true, drums:true, metro:false }, bpm = 90;
let history = load('glab2_hist', []);

function load(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } }
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 1800); }

// ------------------------------------------------------------ Réglages
function renderSettings() {
  $('#gtr').innerHTML = Object.entries(GUITARS).map(([k, g]) => `<button data-v="${k}" class="${S.guitar === k ? 'on' : ''}"><span class="i">${g.icon}</span>${g.name}</button>`).join('');
  $$('#lvl button').forEach(b => b.classList.toggle('on', b.dataset.v === S.level));
  const rec = GUITARS[S.guitar].styles;
  if (!STYLES[S.style]) S.style = rec[0];
  const opt = k => `<option value="${k}" ${S.style === k ? 'selected' : ''}>${STYLES[k].name}</option>`;
  $('#style').innerHTML = `<optgroup label="Conseillés pour ${GUITARS[S.guitar].name}">${rec.map(opt).join('')}</optgroup><optgroup label="Autres styles">${Object.keys(STYLES).filter(k => !rec.includes(k)).map(opt).join('')}</optgroup>`;
  $('#key').innerHTML = `<option value="auto">Auto (adaptée)</option>` + KEYS.map(k => `<option value="${k.pc}" ${String(S.key) === String(k.pc) ? 'selected' : ''}>${k.n} (${FR[k.n]})</option>`).join('');
  $('#method').innerHTML = Object.entries(METHODS).map(([k, m]) => `<option value="${k}" ${S.method === k ? 'selected' : ''}>${m.name}</option>`).join('');
  $('#method-desc').textContent = METHODS[S.method].desc;
  $('#nbars').value = S.nbars;
  const pats = patternsFor(S.style, S.level);
  if (S.pattern !== 'auto' && !pats.find(p => p.id === S.pattern)) S.pattern = 'auto';
  $('#pattern').innerHTML = `<option value="auto">Variée (au hasard)</option>` + pats.map(p => `<option value="${p.id}" ${S.pattern === p.id ? 'selected' : ''}>${p.name}</option>`).join('');
  const snd = SOUND[S.guitar];
  $('#gtip').innerHTML = `<b>${GUITARS[S.guitar].full} · ${STYLES[S.style].name}</b><br>${snd[S.style] || snd._}` + (rec.includes(S.style) ? '' : `<br><i>Ce style n'est pas le terrain naturel de cette guitare : les voicings sont adaptés au mieux.</i>`);
  $('#top-sub').innerHTML = `${GUITARS[S.guitar].name} · ${{ deb:'Débutant', int:'Intermédiaire', adv:'Avancé' }[S.level]}`;
  const keyTxt = S.key === 'auto' ? 'tonalité auto' : 'en ' + KEYS.find(k => String(k.pc) === String(S.key)).n;
  $('#sum').innerHTML = `<b>${GUITARS[S.guitar].icon} ${GUITARS[S.guitar].name} · ${STYLES[S.style].name}</b><br>${{ deb:'Débutant', int:'Intermédiaire', adv:'Avancé' }[S.level]} · ${METHODS[S.method].name} · ${keyTxt} · ${S.nbars} mes.`;
  save('glab2_settings', S);
}
function bindSettings() {
  $('#gtr').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.guitar = b.dataset.v; if (!GUITARS[S.guitar].styles.includes(S.style)) S.style = GUITARS[S.guitar].styles[0]; renderSettings(); });
  $('#lvl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.level = b.dataset.v; renderSettings(); });
  $('#style').onchange = e => { S.style = e.target.value; S.pattern = 'auto'; renderSettings(); };
  $('#key').onchange = e => { S.key = e.target.value; save('glab2_settings', S); };
  $('#method').onchange = e => { S.method = e.target.value; renderSettings(); };
  $('#nbars').onchange = e => { S.nbars = +e.target.value; save('glab2_settings', S); };
  $('#pattern').onchange = e => { S.pattern = e.target.value; save('glab2_settings', S); };
  $('#gen').onclick = () => { $('#settings').open = false; newSong(); };
  if (firstVisit) $('#settings').open = true;
}

// ------------------------------------------------------------ Construction d'une grille
function chooseKey(prog) {
  if (S.key !== 'auto') return +S.key;
  const minor = prog.mode === 'minor';
  let pool;
  if (prog.scale === 'phrygDom') pool = [4, 9, 11]; // Mi, La, Si : cordes à vide
  else if (S.guitar === 'acoustic' || S.level === 'deb') pool = minor ? [9, 4, 2] : [0, 7, 2, 9, 4];
  else if (S.style === 'jazz' || S.style === 'bossa') pool = minor ? [2, 7, 0, 5] : [5, 10, 0, 3, 7];
  else if (S.style === 'blues' || S.style === 'rock' || S.style === 'funk') pool = minor ? [9, 4, 2, 7] : [4, 9, 7, 2, 0];
  else pool = minor ? [9, 4, 2, 7, 0, 11] : [0, 7, 2, 9, 4, 5];
  return rnd(pool);
}
function useFlat(keyPc, mode) {
  const ref = mode === 'minor' ? mod12(keyPc + 3) : keyPc;
  return KEYS.find(k => k.pc === ref).flat;
}
function adaptQuality(q) {
  let r = simplify(q, S.level);
  if (S.level === 'adv') r = enrich(r, S.style);
  if (S.guitar === 'lespaul' && S.style === 'rock' && S.level !== 'adv' && ['', 'm', 'maj7', 'm7'].includes(r)) r = '5';
  if (S.level === 'deb' && r === 'dim') r = 'm'; // accord diminué : remplacé par mineur (plus simple) — signalé dans l'explication
  return r;
}
// Orthographe : les degrés abaissés (bII, bIII, bVI, bVII) s'écrivent en bémols, les diminués de passage en dièses
function spellFlat(off, q, keyFlat) {
  if ((q === 'dim7' || q === 'dim') && [1, 6, 8].includes(off)) return false;
  if ([1, 3, 8, 10].includes(off)) return true;
  return keyFlat;
}
function displayQ(q) { return q.replace('maj7', 'maj7').replace('m7b5', 'm7♭5').replace('7b9', '7♭9').replace('7#9', '7♯9').replace('#11', '♯11'); }

function buildSong(prog, keyPc, patternId) {
  const flat = useFlat(keyPc, prog.mode);
  const chords = [];
  prog.bars.forEach((bar, bi) => bar.forEach((c, k) => {
    const root = mod12(keyPc + c.off);
    const q = prog.method === 'custom' ? c.q : adaptQuality(c.q);
    chords.push(Object.assign({}, c, { root, q, origQ: c.q, bar: bi, half: bar.length > 1 ? k : -1,
      name: c.src && prog.method === 'custom' ? c.src : noteName(root, spellFlat(c.off, q, flat)) + displayQ(q), rn: roman(c.off, q) }));
  }));
  const vs = voiceProgression(chords, q => profileFor(S.guitar, S.style, S.level, q));
  chords.forEach((c, i) => c.v = vs[i]);
  const pats = patternsFor(S.style, S.level);
  let pattern = (patternId && Object.values(PATTERNS).flat().find(p => p.id === patternId)) || (S.pattern !== 'auto' && pats.find(p => p.id === S.pattern));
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
  return { prog, key: keyPc, flat, mode: prog.mode, scale: prog.scale, method: prog.method, style: S.style, guitar: S.guitar, level: S.level,
    chords, bars, pattern, swing: !!pattern.swing || ['blues','jazz'].includes(S.style), timbre: S.guitar,
    title: prog.title, why: prog.why, tip: prog.tip };
}

function newSong(scroll = true) {
  audio.stop(); setPlayBtn(false);
  const prog = generate({ style: S.style, method: S.method, bars: S.nbars, level: S.level, avoid: history });
  history = [prog.sig].concat(history.filter(h => h !== prog.sig)).slice(0, 40);
  save('glab2_hist', history);
  song = buildSong(prog, chooseKey(prog));
  bpm = STYLES[S.style].bpm - (S.level === 'deb' ? 20 : S.level === 'int' ? 8 : 0);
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
function renderSong() {
  const s = song;
  const scaleK = scaleForProgression(s);
  const barsHtml = s.bars.map((b, bi) => `<div class="bar dg ${b.chords.length > 1 ? 'two' : ''}" data-bar="${bi}"><span class="n">${bi + 1}</span>${b.chords.map(c => {
    const idx = s.chords.indexOf(c);
    return `<button class="ch" data-i="${idx}" aria-label="Explorer ${esc(c.name)}"><span class="s">${esc(c.name)}</span>${c.v ? chordDiagram(c.v.frets, c.root, c.q, { flat: s.flat }) : ''}<span class="meta"><span class="r">${esc(c.rn)}</span><span class="f f-${c.fn}">${FN_S[c.fn] || c.fn}</span></span></button>`;
  }).join('')}</div>`).join('');
  // tablature : 2 mesures par ligne
  const lines = [];
  const per = s.pattern.steps === 16 ? 1 : 2; // doubles croches : une mesure par ligne (lisible sur téléphone)
  for (let i = 0; i < s.bars.length; i += per) {
    const grp = s.bars.slice(i, i + per);
    lines.push(renderTabLine(grp.map(b => b.guitarEv), s.pattern, grp.map(b => b.chords.map(c => c.name))));
  }
  const scaleHtml = scaleK ? `<div class="card"><h2>🎶 Gamme pour improviser sur toute la grille</h2>
      <p><b>${noteName(s.key, s.flat)} ${SCALES[scaleK].name}</b> : ${SCALES[scaleK].iv.map(i => noteName(s.key + i, s.flat)).join(' – ')}</p>
      <div class="fbw">${fretboard(s.key, SCALES[scaleK].iv, { flat: s.flat })}</div>
      <p class="muted small">Les ronds clairs sont la tonique. Chaque note indique son degré dans la gamme (R = tonique, b3 = tierce mineure…).</p>
      <div class="btns"><button class="btn sec sm" id="play-scale">🔊 Écouter la gamme</button></div></div>`
    : `<div class="card"><h2>🎶 Improviser</h2><p>Ici la tonalité change à chaque accord : improvisez avec les notes de chaque accord (voir le détail de chaque accord, gamme conseillée).</p></div>`;

  $('#result').innerHTML = `
    <div class="card hl">
      <span class="badge m">${methodName(s.method)}</span><span class="badge">${STYLES[s.style].name}</span><span class="badge">${esc(keyLabel(s))}</span>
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
        <button class="btn sec sm" id="b-print">🖨 PDF / Imprimer</button>
      </div>
    </div>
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
  $('#b-play').onclick = togglePlay;
  $('#b-var').onclick = () => newSong();
  $('#b-rhy').onclick = () => { const p = song.pattern; song = buildSong(song.prog, song.key); if (song.pattern.id === p.id) toast('Un seul motif disponible à ce niveau'); renderSong(); };
  $('#b-save').onclick = saveFav;
  $('#b-print').onclick = () => window.print();
  $('#b-img').onclick = exportImage;
  $('#b-stage').onclick = openStage;
  const ps = $('#play-scale');
  if (ps) ps.onclick = () => { const iv = SCALES[scaleK].iv; const base = 52 + mod12(s.key - 4); audio.playMidiSeq(iv.map(i => base + i).concat([base + 12]), song.timbre, 0.3); };
  $('#player').classList.add('on');
  $('#pl-bpm').textContent = bpm + ' BPM';
  renderExercises();
}

function subsHtml(c) {
  const i = song.chords.indexOf(c);
  const subs = substitutions(c, song.chords[(i + 1) % song.chords.length], song.flat);
  if (!subs.length) return '';
  return `<h3>Idées de substitution</h3><div class="subs">${subs.map(x => `<div><b>${esc(x.name)}</b> · ${esc(x.why)}</div>`).join('')}</div>`;
}
function openSheet(i) {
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
  const tones = iv.map(i => `<span class="tone" style="background:${roleColor(intervalRole(i))}">${noteName(c.root + i, song.flat)} <small>${intervalLabel(i, c.q)}</small></span>`).join('');
  const code = ['sec','blues','tri'].includes(c.fn) ? (c.fn === 'tri' ? 'sec' : c.fn) : (song.scale === 'phrygDom' ? 'flam' : c.deg);
  const sk = scaleForChord(c.q, song.style === 'blues' && c.q.includes('7') ? 'blues' : code);
  const alts = findVoicings(c.root, c.q, profileFor(S.guitar, S.style, S.level, c.q), 5);
  const altHtml = alts.map((v, i) => `<button data-a="${i}" class="${v.frets.join() === c.v.frets.join() ? 'on' : ''}">${chordDiagram(v.frets, c.root, c.q, { flat: song.flat })}</button>`).join('');
  const prof = profileFor(S.guitar, S.style, S.level, c.q);
  const simplified = c.origQ !== c.q ? `<p class="muted small">Accord d'origine : ${noteName(c.root, song.flat)}${displayQ(c.origQ)} — simplifié pour votre niveau.</p>` : '';
  $('#detail').innerHTML = `
    <h2>${esc(c.name)} <span class="muted" style="font-size:.9rem">· ${esc(c.rn)} · ${CHORDS[c.q].name}</span></h2>
    <div class="detail">
      <div>${chordDiagram(c.v.frets, c.root, c.q, { flat: song.flat })}</div>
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
    <h3>Improviser sur cet accord : ${noteName(c.root, song.flat)} ${SCALES[sk].name}</h3>
    <div class="fbw">${fretboard(c.root, SCALES[sk].iv, { flat: song.flat, chordPcs: chordPcs(c.root, c.q), chordRoot: c.root, q: c.q })}</div>
    <p class="muted small">En couleur : les notes de l'accord (rouge = fondamentale, bleu = tierce, vert = quinte, orange = septième, violet = extensions). En gris : les autres notes de la gamme.</p>`;
  $('#d-strum').onclick = () => audio.strumChord(c.v.frets, song.timbre);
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
let wakeLock = null;
async function lockScreen(on) {
  try {
    if (on && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen');
    else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch {}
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
  audio.play(song, Object.assign({}, playState, {
    bpm: () => bpm, from, to,
    onBar: i => $$('.bar').forEach(x => x.classList.toggle('now', +x.dataset.bar === i)),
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
function updateBpmLabels() { $('#pl-bpm').textContent = bpm + ' BPM'; $('#st-bpm').textContent = bpm + ' BPM'; }

// ------------------------------------------------------------ Mode jeu plein écran
function openStage() {
  if (!song) return;
  audio.stop(); setPlayBtn(false);
  stageOpen = true;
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
  $('#st-name').textContent = c.name;
  $('#st-dg').innerHTML = c.v ? chordDiagram(c.v.frets, c.root, c.q, { flat: song.flat }) : '';
  $('#st-nname').textContent = nx ? nx.name : '';
  $('#st-ndg').innerHTML = nx && nx.v ? chordDiagram(nx.v.frets, nx.root, nx.q, { flat: song.flat }) : '';
  $('#st-pos').textContent = `Mesure ${bar + 1} / ${song.bars.length}`;
  const m = $('.st-main'); m.classList.remove('flash'); void m.offsetWidth; m.classList.add('flash');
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
}
function bindStage() {
  $('#st-x').onclick = closeStage;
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

// ------------------------------------------------------------ Export en image
function exportImage() {
  const s = song;
  const cols = 4, cw = 250, ch = 290, pad = 40;
  const rows = Math.ceil(s.bars.length / cols);
  const W = pad * 2 + cols * cw, H = 190 + rows * ch + 60;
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
        const svg = chordDiagram(c.v.frets, c.root, c.q, { flat: s.flat }).replace('<svg ', `<svg x="${cx + (w - dw) / 2}" y="${y + 62}" width="${dw}" height="${dh}" `);
        cells += svg;
      }
      cells += `<text x="${cx + w / 2}" y="${y + ch - 30}" fill="#94a3b8" font-size="15" text-anchor="middle">${esc(c.rn)}${b.chords.length > 1 ? '' : ' · ' + esc(FN_S[c.fn] || '')}</text>`;
    });
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="system-ui, -apple-system, Segoe UI, Roboto, sans-serif">
    <style>.cd-fr{fill:#94a3b8;font-size:11px;font-weight:700}.cd-x{fill:#94a3b8;font-size:13px}.cd-l{fill:#fff;font-size:8px;font-weight:800}.cd-n{fill:#94a3b8;font-size:8.5px}</style>
    <rect width="100%" height="100%" fill="#0b1020"/>
    <text x="${pad}" y="70" fill="#eef2ff" font-size="38" font-weight="800">${esc(s.title)}</text>
    <text x="${pad}" y="112" fill="#38bdf8" font-size="21">${esc(keyLabel(s))} · ${esc(STYLES[s.style].name)} · ${esc(GUITARS[s.guitar].full)}</text>
    <text x="${pad}" y="144" fill="#94a3b8" font-size="18">${esc(methodName(s.method))} · rythmique : ${esc(s.pattern.name)} · ${bpm} BPM</text>
    ${cells}
    <text x="${W - pad}" y="${H - 22}" fill="#5b6b8f" font-size="15" text-anchor="end">🎸 Guitare Lab</text></svg>`;
  const img = new Image();
  img.onload = () => {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    cv.getContext('2d').drawImage(img, 0, 0);
    cv.toBlob(async blob => {
      const name = (s.title + ' ' + keyLabel(s)).replace(/[^\w\-À-ÿ ]+/g, '').trim().replace(/\s+/g, '-') + '.png';
      const file = new File([blob], name, { type: 'image/png' });
      try {
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: s.title }); return; }
      } catch (e) { if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast('Image enregistrée 🖼');
    }, 'image/png');
  };
  img.onerror = () => toast('Export impossible sur ce navigateur');
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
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
    audio.stop(); setPlayBtn(false);
    song = buildSong(prog, prog.key);
    bpm = STYLES[S.style].bpm - (S.level === 'deb' ? 20 : S.level === 'int' ? 8 : 0);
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

// ------------------------------------------------------------ Exercices
function renderExercises() {
  if (!song) { $('#exo-list').innerHTML = '<div class="card empty">Générez d\'abord une grille dans l\'onglet Grille.</div>'; return; }
  $('#exo-ctx').innerHTML = `Grille : <b>${esc(song.title)}</b> · ${esc(keyLabel(song))} · ${song.chords.map(c => esc(c.name)).filter((v, i, a) => a.indexOf(v) === i).join(' ')}`;
  const prog = getProgress();
  const list = exercisesFor(S.level);
  $('#exo-list').innerHTML = list.map((ex, i) => {
    const p = prog[ex.id];
    return `<details class="card ex ${p ? 'done' : ''}" data-id="${ex.id}" ${i === 0 ? 'open' : ''}>
      <summary><span>${i + 1}.</span><span>${esc(ex.name)}</span><span class="badge lv">${{ deb:'Débutant', int:'Intermédiaire', adv:'Avancé' }[ex.lvl]}</span></summary>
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
        <div style="flex:0 0 130px"><b>${esc(a.name)}</b>${chordDiagram(a.v.frets, a.root, a.q, { flat: song.flat })}</div>
        <div style="flex:0 0 130px"><b>${esc(b.name)}</b>${chordDiagram(b.v.frets, b.root, b.q, { flat: song.flat })}</div></div>
        <div class="timer" id="ch-timer">1:00</div>
        <div class="btns" style="justify-content:center"><button class="btn" id="ch-go">⏱ Démarrer 1 minute</button><button class="btn sec" id="ch-next">Paire suivante →</button></div>
        <div class="row" style="margin-top:10px"><input type="number" id="ch-n" min="0" max="200" placeholder="Nombre de changements"><button class="btn ok" id="ch-save" style="flex:0 0 auto">Enregistrer</button></div>
        <p class="muted small">Astuce : cherchez le doigt « pivot » qui reste sur la même case entre les deux accords.</p>`;
      body.querySelector('#ch-next').onclick = () => { pi = (pi + 1) % pairs.length; show(); };
      body.querySelector('#ch-go').onclick = e => {
        let left = 60; const el = body.querySelector('#ch-timer'); e.target.disabled = true;
        audio.ensureCtx();
        const iv = setInterval(() => { left--; el.textContent = `0:${String(left).padStart(2, '0')}`; if (left <= 0) { clearInterval(iv); el.textContent = 'Stop !'; audio.playMidiSeq([76, 81], 'strat', 0.15); e.target.disabled = false; } }, 1000);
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
    body.querySelector('[data-solo]').onclick = () => {
      const s2 = Object.assign({}, song, { bars: [0,1,2,3].map(() => ({ chords: [one], guitarEv: ev, gSteps: song.pattern.steps })) });
      audio.play(s2, { bpm: prog.bpm || 60, guitar: true, bass: false, drums: false, metro: true, loop: false });
    };
    bindLadder(body, ex);
    return;
  }
  const r = ex.build(song, S.level);
  body.innerHTML = `${r.extra ? `<p class="small">${r.extra}</p>` : ''}<div class="tab">${esc(r.tab)}</div>
    <div class="btns"><button class="btn sm" data-listen>🔊 Écouter</button></div>${tempoLadder(ex, prog, r.bpm[0], r.bpm)}`;
  body.querySelector('[data-listen]').onclick = () => playSeq(r.audio, prog.bpm || r.bpm[0]);
  bindLadder(body, ex);
}
function tempoLadder(ex, prog, start, steps) {
  const cur = prog.bpm ? prog.bpm + 5 : start;
  return `<h3>Tempo</h3><p class="small">Jouez avec le métronome à <b>${cur} BPM</b>. Quand c'est propre 3 fois de suite sans erreur, validez : le tempo suivant sera proposé la prochaine fois.</p>
    <div class="btns"><button class="btn sec sm" data-met="${cur}">⏱ Métronome ${cur}</button><button class="btn ok sm" data-ok="${cur}">✅ Réussi à ${cur} BPM</button></div>`;
}
function bindLadder(body, ex) {
  body.querySelector('[data-met]').onclick = e => {
    if (audio.isPlaying()) { audio.stop(); e.target.textContent = `⏱ Métronome ${e.target.dataset.met}`; return; }
    audio.playMetronome(+e.target.dataset.met); e.target.textContent = '■ Arrêter';
  };
  body.querySelector('[data-ok]').onclick = e => { const b = +e.target.dataset.ok; saveProgress(ex.id, { bpm: b }); audio.stop(); toast(`Bravo ! Prochain objectif : ${b + 5} BPM`); renderExercises(); };
}
function playSeq(a, tempo) {
  audio.stop();
  const ctx = audio.ensureCtx();
  const step = 60 / tempo / (a.steps / 4);
  const t0 = ctx.currentTime + 0.1;
  a.seq.forEach(n => n.midi.forEach(m => audio.playNote(t0 + n.t * step, m, { timbre: song.timbre, vel: 0.7, dur: step * 2.5 })));
}

// ------------------------------------------------------------ Oreille
let ear = load('glab2_ear', { ok: 0, tot: 0, streak: 0, best: 0 });
const EAR_MODES = {
  mm:   { name:'Majeur ou mineur ?', lvl:'deb' },
  deg:  { name:'Quel degré ?', lvl:'deb' },
  iv:   { name:'Intervalles', lvl:'deb' },
  qual: { name:'Type d\'accord (7e)', lvl:'int' },
  fb:   { name:'Notes du manche', lvl:'deb' }
};
function renderEarHead() {
  $('#ear-score').innerHTML = `<span class="badge">Réussite : ${ear.tot ? Math.round(ear.ok / ear.tot * 100) : 0} %</span><span class="badge">Série : ${ear.streak} 🔥</span><span class="badge m">Record : ${ear.best} 🏆</span>`;
  $('#ear-modes').innerHTML = Object.entries(EAR_MODES).map(([k, m]) => `<button class="btn sec sm" data-m="${k}">${m.name}</button>`).join('');
  $('#ear-modes').onclick = e => { const b = e.target.closest('button'); if (b) earQuestion(b.dataset.m); };
}
function earAnswer(ok, btn, goodVal, mode) {
  ear.tot++; if (ok) { ear.ok++; ear.streak++; ear.best = Math.max(ear.best, ear.streak); } else ear.streak = 0;
  save('glab2_ear', ear);
  $$('#ear-area .choices button').forEach(b => { b.disabled = true; if (b.dataset.v === goodVal) b.classList.add('good'); });
  if (!ok) btn.classList.add('bad');
  renderEarHead();
  const nx = document.createElement('div'); nx.className = 'btns';
  nx.innerHTML = `<button class="btn">Question suivante →</button>`;
  nx.firstChild.onclick = () => earQuestion(mode);
  $('#ear-area').appendChild(nx);
}
function voicedMidi(root, q) {
  const v = findVoicings(root, q, profileFor('strat', 'jazz', 'adv', q), 1)[0] || findVoicings(root, q, profileFor('acoustic', 'pop', 'int', q), 1)[0];
  return v.frets.map((f, s) => f >= 0 ? TUNING[s] + f : null).filter(x => x !== null);
}
function strumMidi(midis, t) { midis.forEach((m, i) => audio.playNote(t + i * 0.03, m, { timbre: 'acoustic', vel: 0.7, dur: 1.6 })); }
function earQuestion(mode) {
  audio.ensureCtx();
  const area = $('#ear-area');
  let q, choices, good, play;
  if (mode === 'mm') {
    const r = Math.floor(Math.random() * 12), minor = Math.random() < 0.5;
    good = minor ? 'Mineur' : 'Majeur'; choices = ['Majeur', 'Mineur'];
    q = 'Écoutez l\'accord : majeur (joyeux) ou mineur (triste) ?';
    play = () => strumMidi(voicedMidi(r, minor ? 'm' : ''), audio.getCtx().currentTime + 0.05);
  } else if (mode === 'deg') {
    const key = Math.floor(Math.random() * 12);
    const set = S.level === 'deb' ? [['I',0,''],['IV',5,''],['V',7,''],['vi',9,'m']] : [['I',0,''],['ii',2,'m'],['iii',4,'m'],['IV',5,''],['V',7,''],['vi',9,'m']].concat(S.level === 'adv' ? [['bVII',10,''],['iv',5,'m']] : []);
    const pick = rnd(set.slice(1));
    good = pick[0]; choices = set.map(x => x[0]);
    q = 'On entend d\'abord la tonique (I), puis un autre accord. Lequel ?';
    play = () => { const t = audio.getCtx().currentTime + 0.05; strumMidi(voicedMidi(key, ''), t); strumMidi(voicedMidi(mod12(key + pick[1]), pick[2]), t + 1.3); };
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
    <div class="choices">${choices.map(c => `<button data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>`;
  if (mode !== 'fb') play();
  $('#ear-play').onclick = play;
  area.querySelector('.choices').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; earAnswer(b.dataset.v === good, b, good, mode); if (mode === 'fb') play(); };
}

// ------------------------------------------------------------ Outils
function bindTools() {
  const refs = [['Mi grave', 40], ['La', 45], ['Ré', 50], ['Sol', 55], ['Si', 59], ['Mi aigu', 64]];
  $('#tn-refs').innerHTML = refs.map(([n, m]) => `<button class="btn sec sm" data-m="${m}">${n}</button>`).join('');
  $('#tn-refs').onclick = e => { const b = e.target.closest('button'); if (b) audio.refTone(+b.dataset.m); };
  let on = false;
  $('#tn-start').onclick = async () => {
    if (on) { stopTuner(); on = false; $('#tn-start').textContent = '🎙 Activer le micro'; return; }
    try {
      await startTuner(p => {
        $('#tn-note').textContent = p.note + p.octave;
        const pin = $('#tn-pin'); pin.style.left = (50 + Math.max(-50, Math.min(50, p.cents))) + '%';
        pin.classList.toggle('ok', Math.abs(p.cents) <= 5);
        $('#tn-info').textContent = `${p.freq.toFixed(1)} Hz · ${p.cents > 0 ? '+' : ''}${p.cents} cents ${Math.abs(p.cents) <= 5 ? '✓ juste' : p.cents < 0 ? '(trop bas, serrez)' : '(trop haut, desserrez)'}`;
      });
      on = true; $('#tn-start').textContent = '■ Arrêter le micro';
    } catch { $('#tn-info').textContent = 'Micro indisponible : autorisez l\'accès au micro dans le navigateur.'; }
  };
  let mbpm = 80, taps = [];
  const upd = () => $('#mt-bpm').textContent = mbpm + ' BPM';
  $$('#p-tools .bpm button').forEach(b => b.onclick = () => { mbpm = Math.max(30, Math.min(240, mbpm + +b.dataset.d)); upd(); if (audio.isPlaying()) audio.playMetronome(mbpm); });
  $('#mt-go').onclick = () => {
    if (audio.isPlaying()) { audio.stop(); $('#mt-go').textContent = '▶ Démarrer'; setPlayBtn(false); return; }
    audio.playMetronome(mbpm); $('#mt-go').textContent = '■ Arrêter';
  };
  $('#mt-tap').onclick = () => {
    const now = performance.now(); taps = taps.filter(t => now - t < 3000); taps.push(now);
    if (taps.length >= 2) { const d = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); mbpm = Math.round(60000 / d); upd(); }
  };
}

// ------------------------------------------------------------ Favoris
function saveFav() {
  const favs = load('glab2_favs', []);
  favs.unshift({ t: song.title, d: Date.now(), S: Object.assign({}, S), key: song.key, prog: song.prog, pat: song.pattern.id, names: song.chords.map(c => c.name) });
  save('glab2_favs', favs.slice(0, 100));
  toast('Grille sauvegardée ⭐');
  renderFavs();
}
function renderFavs() {
  const favs = load('glab2_favs', []);
  if (!favs.length) { $('#fav-list').innerHTML = '<div class="card empty">Aucune grille sauvegardée. Appuyez sur ⭐ sous une grille pour la garder.</div>'; return; }
  $('#fav-list').innerHTML = favs.map((f, i) => `<div class="card fav"><div class="t"><b>${esc(f.t)}</b><div class="muted small">${GUITARS[f.S.guitar].name} · ${STYLES[f.S.style].name} · ${esc(f.names.filter((v, k, a) => a.indexOf(v) === k).join(' '))}</div></div>
    <button class="btn sm" data-o="${i}">Ouvrir</button><button class="btn sec sm" data-x="${i}">🗑</button></div>`).join('');
  $('#fav-list').onclick = e => {
    const o = e.target.closest('[data-o]'), x = e.target.closest('[data-x]');
    const favs = load('glab2_favs', []);
    if (x) { favs.splice(+x.dataset.x, 1); save('glab2_favs', favs); renderFavs(); return; }
    if (o) {
      const f = favs[+o.dataset.o];
      S = Object.assign({}, DEF, f.S); renderSettings();
      song = buildSong(f.prog, f.key, f.pat); bpm = STYLES[S.style].bpm; selected = 0;
      renderSong(); goTab('prog');
    }
  };
}

// ------------------------------------------------------------ Navigation
function goTab(p) {
  closeSheet(); closeStage();
  $$('.panel').forEach(x => x.classList.toggle('on', x.id === 'p-' + p));
  $$('.nav button').forEach(b => b.classList.toggle('on', b.dataset.p === p));
  $('#player').classList.toggle('on', !!song && (p === 'prog'));
  if (p !== 'tools') { try { stopTuner(); } catch {} }
  window.scrollTo(0, 0);
}

// ------------------------------------------------------------ Démarrage
renderSettings();
bindSettings();
bindPlayer();
bindStage();
bindMine();
bindTools();
renderEarHead();
renderFavs();
renderExercises();
$('#sheet-x').onclick = closeSheet;
$('#sheet').onclick = e => { if (e.target.id === 'sheet') closeSheet(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
$('.nav').onclick = e => { const b = e.target.closest('button'); if (b) goTab(b.dataset.p); };
newSong(false);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

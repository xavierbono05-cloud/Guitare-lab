window.onerror = function(msg, url, line) {
 console.error("Erreur app.js ligne " + line + " : " + msg);
};

/* --- 1. DONNÉES THÉORIQUES & MUSICALES (AVEC FALLBACKS AUTONOMES) --- */
var NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
var NOTES_SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
var NOTES_FLAT  = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
var OPEN_STR = [4, 11, 7, 2, 9, 4]; // e, B, G, D, A, E (demi-tons depuis C)

var BASS_FREQ = {
 "C": 65.41, "C#": 69.30, "D": 73.42, "D#": 77.78, "E": 41.20, "F": 43.65,
 "F#": 46.25, "G": 49.00, "G#": 51.91, "A": 55.00, "A#": 58.27, "B": 61.74
};

var KEYS = window.KEYS || {
 "C":  { idx: 0,  flat: false }, "Db": { idx: 1,  flat: true },
 "D":  { idx: 2,  flat: false }, "Eb": { idx: 3,  flat: true },
 "E":  { idx: 4,  flat: false }, "F":  { idx: 5,  flat: true },
 "Gb": { idx: 6,  flat: true },  "G":  { idx: 7,  flat: false },
 "Ab": { idx: 8,  flat: true },  "A":  { idx: 9,  flat: false },
 "Bb": { idx: 10, flat: true },  "B":  { idx: 11, flat: false }
};

var MODES = window.MODES || {
 ionian:     { label: "Majeur (Ionien)",       intervals: [0,2,4,5,7,9,11], triads: ["","m","m","","","m","dim"], chords: ["maj7","m7","m7","maj7","7","m7","m7b5"], rich: ["maj9","m9","m11","maj7#11","13","m11","m7b5"] },
 dorian:     { label: "Dorien (Mineur Jazz)",  intervals: [0,2,3,5,7,9,10], triads: ["m","m","","","m","dim",""], chords: ["m7","m7","maj7","7","m7","m7b5","maj7"], rich: ["m11","m9","maj7#5","13","m9","m7b5","maj9"] },
 phrygian:   { label: "Phrygien (Flamenco)",   intervals: [0,1,3,5,7,8,10], triads: ["m","","","m","dim","","m"], chords: ["m7","maj7","7","m7","m7b5","maj7","m7"], rich: ["m7","maj7#11","7b9","m11","m7b5","maj9","m9"] },
 lydian:     { label: "Lydien (Aérien)",       intervals: [0,2,4,6,7,9,11], triads: ["","","m","dim","","m","m"], chords: ["maj7","7","m7","m7b5","maj7","m7","m7"], rich: ["maj7#11","9","m9","m7b5","maj9","m11","m9"] },
 mixolydian: { label: "Mixolydien (Blues/Rock)",intervals: [0,2,4,5,7,9,10], triads: ["","m","dim","","m","m",""], chords: ["7","m7","m7b5","maj7","m7","m7","maj7"], rich: ["13","m9","m7b5","maj9","m11","m9","6/9"] },
 aeolian:    { label: "Mineur Naturel (Éolien)",intervals: [0,2,3,5,7,8,10], triads: ["m","dim","","m","m","",""], chords: ["m7","m7b5","maj7","m7","m7","maj7","7"], rich: ["m9","m7b5","maj9","m11","m9","maj7#11","13"] },
 harmonicMin:{ label: "Mineur Harmonique",     intervals: [0,2,3,5,7,8,11], triads: ["m","dim","aug","m","","","dim"], chords: ["mMaj7","m7b5","maj7#5","m7","7","maj7","dim7"], rich: ["mMaj7","m7b5","maj7#5","m11","7b9","maj7#11","dim7"] },
 melodicMin: { label: "Mineur Mélodique",      intervals: [0,2,3,5,7,9,11], triads: ["m","m","aug","","","dim","dim"], chords: ["mMaj7","m7","maj7#5","7","7","m7b5","m7b5"], rich: ["m6/9","m11","maj7#5","7#11","13","m7b5","7alt"] },
 blues:      { label: "Blues Majeur/Mineur",   intervals: [0,3,5,6,7,10],   triads: ["7","7","7","7","7","7"],   chords: ["7","7","7","7","7","7"],              rich: ["9","9","13","7#9","13","7#9"] }
};

var GUITARS = window.GUITARS || {
 strat:    { name: "Fender Stratocaster", shift: 0, tip: "Micro manche ou position 4 (manche+milieu), légère compression et reverb Spring." },
 lespaul:  { name: "Gibson Les Paul",     shift: 0, tip: "Micro chevalet pour le crunch, ou micro manche tonalité à 7 pour un son velouté." },
 acoustic: { name: "Acoustique Folk",     shift: 0, tip: "Attaquez près de la rosace pour la chaleur, ou vers le chevalet pour la précision." },
 nylon:    { name: "Guitare Nylon",       shift: 0, tip: "Jeu aux doigts (p-i-m-a), attaque souple avec la pulpe et l'ongle." }
};

var PATS = window.PATS || {
 pop_canon:  { name: "Pop / Rock (I-V-vi-IV)",      mode: "ionian",     groove: "rock",   bpm: 110, guitar: "strat",    deg: [1,5,6,4], structure: "standard" },
 jazz_251:   { name: "Jazz Standard (II-V-I-VI)",   mode: "ionian",     groove: "jazz",   bpm: 120, guitar: "lespaul",  deg: [2,5,1,6], structure: "ii_v_i" },
 blues_12:   { name: "Blues Chicago 12 Mesures",    mode: "mixolydian", groove: "blues",  bpm: 95,  guitar: "strat",    deg: [1,4,1,1,4,4,1,1,5,4,1,5], structure: "blues12" },
 bossa_jobim:{ name: "Bossa Nova (Jobim)",          mode: "ionian",     groove: "bossa",  bpm: 125, guitar: "nylon",    deg: [1,2,5,1], structure: "ii_v_i" },
 funk_james: { name: "Funk Groove (Dorien)",        mode: "dorian",     groove: "funk",   bpm: 105, guitar: "strat",    deg: [1,4,1,4], structure: "vamp" },
 neo_soul:   { name: "Neo-Soul / R&B Moderne",      mode: "aeolian",    groove: "bossa",  bpm: 84,  guitar: "strat",    deg: [4,3,2,1], structure: "standard" },
 andalouse:  { name: "Cadence Andalouse / Flamenco",mode: "phrygian",   groove: "bossa",  bpm: 100, guitar: "nylon",    deg: [1,7,6,5], structure: "andalouse" },
 reggae_one: { name: "Reggae One Drop",             mode: "ionian",     groove: "reggae", bpm: 78,  guitar: "strat",    deg: [1,5,6,4], structure: "standard" },
 hendrix:    { name: "Ballade Soul / Hendrix",      mode: "ionian",     groove: "rock",   bpm: 74,  guitar: "strat",    deg: [1,5,6,3,4,1,4,5], structure: "standard" },
 anatole:    { name: "Anatole Rhythm Changes",      mode: "ionian",     groove: "jazz",   bpm: 140, guitar: "lespaul",  deg: [1,6,2,5], structure: "ii_v_i" }
};

/* --- 2. ÉTAT GLOBAL --- */
var LOCKS = { inst: false, lvl: false, key: false, style: false };
var curItem = null, curProgRoots = ["C","G","A","F"], curProgChords = [], favs = [];
var lastProgState = null, progBpm = 90, exoBpm = 85;
var quizState = { score: 0, streak: 0, best: 0, currentAnswer: null, currentType: "chord", currentData: null };

try { favs = JSON.parse(localStorage.getItem("glab_f") || "[]"); } catch(e) {}
try {
 var savedStats = JSON.parse(localStorage.getItem("glab_stats") || "{}");
 if (savedStats.best) quizState.best = savedStats.best;
} catch(e) {}

function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function norm(n) {
 return n.replace("Bb","A#").replace("Ab","G#").replace("Eb","D#").replace("Db","C#").replace("Gb","F#");
}

/* --- 3. NAVIGATION & CONTRÔLES --- */
function goTab(id, el) {
 var p = document.getElementsByClassName("panel");
 for (var i = 0; i < p.length; i++) p[i].className = "panel";
 var target = document.getElementById("p-" + id);
 if (target) target.className = "panel active";
 var b = document.getElementsByClassName("nav-btn");
 for (var j = 0; j < b.length; j++) b[j].className = "nav-btn";
 if (!aMode) {
   bpm = (id === 'exo') ? exoBpm : progBpm;
   var lbl = document.getElementById("bpm-lbl");
   if (lbl) lbl.textContent = bpm + " BPM";
 }
 if (el) el.className = "nav-btn active";
}

function toggleLock(part) {
 LOCKS[part] = !LOCKS[part];
 var btn = document.getElementById('lock-' + part);
 if (btn) {
   btn.textContent = LOCKS[part] ? '🔒' : '🔓';
   btn.className = LOCKS[part] ? 'lock-btn locked' : 'lock-btn';
 }
}

function updateGuitarTip() {
 var el = document.getElementById('instSelect'), box = document.getElementById('guitarTipBox');
 if (el && box && GUITARS[el.value]) box.textContent = '🎸 ' + GUITARS[el.value].tip;
}

/* --- 4. ANATOMIE HARMONIQUE & MOTEUR D'ACCORDS CAGED COMPLET --- */
function anatomy(name) {
 var base = name.split("/")[0];
 var mRoot = base.match(/^[A-G][#b]?/);
 var r = mRoot ? mRoot[0] : "C";
 var qual = base.slice(r.length);
 var idx = NOTES.indexOf(norm(r)); if (idx < 0) idx = 0;

 var isMin = (qual.indexOf("m") === 0 && qual.indexOf("maj") !== 0) || qual.indexOf("dim") !== -1;
 var isSus2 = qual.indexOf("sus2") !== -1;
 var isSus4 = qual.indexOf("sus4") !== -1;
 var isAug = qual.indexOf("aug") !== -1 || qual.indexOf("#5") !== -1;
 var isDim5 = qual.indexOf("b5") !== -1 || qual.indexOf("dim") !== -1;

 var tInt = isSus2 ? 2 : (isSus4 ? 5 : (isMin ? 3 : 4));
 var qInt = isAug ? 8 : (isDim5 ? 6 : 7);
 var sInt = (qual.indexOf("maj7") !== -1 || qual.indexOf("mMaj7") !== -1 || qual.indexOf("maj9") !== -1) ? 11 :
            (qual.indexOf("dim7") !== -1 ? 9 : ((qual.indexOf("6") !== -1 && qual.indexOf("7") === -1) ? 9 : 10));

 var hasSeventh = (qual.indexOf("7") !== -1 || qual.indexOf("9") !== -1 || qual.indexOf("11") !== -1 || qual.indexOf("13") !== -1 || qual.indexOf("6") !== -1);

 return {
   R: r,
   T: NOTES[(idx + tInt) % 12],
   Q: NOTES[(idx + qInt) % 12],
   S: hasSeventh ? NOTES[(idx + sInt) % 12] : "-"
 };
}

/* Base de données des accords ouverts (Open Chords) */
var OPEN_SHAPES = {
 "C":    { f: "x-3-2-0-1-0", d: "x-3-2-0-1-0" },
 "Cmaj7":{ f: "x-3-2-0-0-0", d: "x-3-2-0-0-0" },
 "C7":   { f: "x-3-2-3-1-0", d: "x-3-2-4-1-0" },
 "Cadd9":{ f: "x-3-2-0-3-0", d: "x-2-1-0-3-0" },
 "D":    { f: "x-x-0-2-3-2", d: "x-x-0-1-3-2" },
 "Dm":   { f: "x-x-0-2-3-1", d: "x-x-0-2-3-1" },
 "D7":   { f: "x-x-0-2-1-2", d: "x-x-0-2-1-3" },
 "Dm7":  { f: "x-x-0-2-1-1", d: "x-x-0-2-1-1" },
 "Dmaj7":{ f: "x-x-0-2-2-2", d: "x-x-0-1-1-1" },
 "Dsus2":{ f: "x-x-0-2-3-0", d: "x-x-0-1-3-0" },
 "Dsus4":{ f: "x-x-0-2-3-3", d: "x-x-0-1-3-4" },
 "E":    { f: "0-2-2-1-0-0", d: "0-2-3-1-0-0" },
 "Em":   { f: "0-2-2-0-0-0", d: "0-2-3-0-0-0" },
 "E7":   { f: "0-2-0-1-0-0", d: "0-2-0-1-0-0" },
 "Em7":  { f: "0-2-2-0-3-0", d: "0-1-2-0-3-0" },
 "Emaj7":{ f: "0-2-1-1-0-0", d: "0-3-1-2-0-0" },
 "Fmaj7":{ f: "x-x-3-2-1-0", d: "x-x-3-2-1-0" },
 "G":    { f: "3-2-0-0-0-3", d: "2-1-0-0-0-3" },
 "G6":   { f: "3-2-0-0-0-0", d: "2-1-0-0-0-0" },
 "G7":   { f: "3-2-0-0-0-1", d: "3-2-0-0-0-1" },
 "Gmaj7":{ f: "3-2-0-0-0-2", d: "3-2-0-0-0-1" },
 "A":    { f: "x-0-2-2-2-0", d: "x-0-1-2-3-0" },
 "Am":   { f: "x-0-2-2-1-0", d: "x-0-2-3-1-0" },
 "A7":   { f: "x-0-2-0-2-0", d: "x-0-2-0-3-0" },
 "Am7":  { f: "x-0-2-0-1-0", d: "x-0-2-0-1-0" },
 "Amaj7":{ f: "x-0-2-1-2-0", d: "x-0-2-1-3-0" },
 "Asus2":{ f: "x-0-2-2-0-0", d: "x-0-1-2-0-0" },
 "Asus4":{ f: "x-0-2-2-3-0", d: "x-0-1-2-4-0" }
};

/* Générateur CAGED complet (0: Forme A, 1: Forme E, 2: Forme D, 3: Forme C, 4: Forme G, -1: Ouvert) */
function getVariedChordShape(rootNote, qual, cagedPos) {
 var fullName = rootNote + qual;
 if (cagedPos === -1 && OPEN_SHAPES[fullName]) {
   return OPEN_SHAPES[fullName].f;
 }

 var cleanQual = qual.split("/")[0];
 var rIdx = NOTES.indexOf(norm(rootNote)); if (rIdx < 0) rIdx = 0;

 // Calcul des cases de tonique sur chaque corde
 var rE = (rIdx - 4 + 12) % 12; // Corde 6 (E)
 var rA = (rIdx - 9 + 12) % 12; // Corde 5 (A)
 var rD = (rIdx - 2 + 12) % 12; // Corde 4 (D)

 var e = rE || 12;
 var a = rA || 12;
 var d = rD || 12;
 var c = (rA >= 3) ? rA : rA + 12; // Forme C nécessite rA >= 3
 var g = (rE >= 3) ? rE : rE + 12; // Forme G nécessite rE >= 3

 // Gestion exacte des renversements (Slash Chords)
 if (qual.indexOf("/") !== -1) {
   var bassN = qual.split("/")[1];
   var bIdx = NOTES.indexOf(norm(bassN));
   var isMinChord = (cleanQual.indexOf("m") === 0 && cleanQual.indexOf("maj") !== 0);
   var bE = (bIdx - 4 + 12) % 12;
   var bA = (bIdx - 9 + 12) % 12;
   if (bE <= 7 && Math.abs(bE - a) <= 3) {
     return isMinChord
       ? (bE + "-x-" + (a+2) + "-" + (a+2) + "-" + (a+1) + "-x")
       : (bE + "-x-" + (a+2) + "-" + (a+1) + "-" + a + "-x");
   }
   return isMinChord
     ? ("x-" + bA + "-" + (d+2) + "-" + (d+2) + "-" + (d+1) + "-x")
     : ("x-" + bA + "-" + (d+2) + "-" + (d+1) + "-" + d + "-x");
 }

 // 1. FORME A (Tonique sur corde 5) — 34 qualités vérifiées
 var SHAPES_A = {
   "":        "x-"+a+"-"+(a+2)+"-"+(a+2)+"-"+(a+2)+"-"+a,
   "m":       "x-"+a+"-"+(a+2)+"-"+(a+2)+"-"+(a+1)+"-"+a,
   "5":       "x-"+a+"-"+(a+2)+"-"+(a+2)+"-x-x",
   "6":       "x-"+a+"-"+(a+2)+"-"+(a+2)+"-"+(a+2)+"-"+(a+2),
   "m6":      "x-"+a+"-"+(a+2)+"-"+(a+2)+"-"+(a+1)+"-"+(a+2),
   "6/9":     "x-"+a+"-"+(a-1)+"-"+(a-1)+"-"+a+"-"+a,
   "m6/9":    "x-"+a+"-"+(a-2)+"-"+(a-1)+"-"+a+"-"+a,
   "maj7":    "x-"+a+"-"+(a+2)+"-"+(a+1)+"-"+(a+2)+"-"+a,
   "m7":      "x-"+a+"-"+(a+2)+"-"+a+"-"+(a+1)+"-"+a,
   "7":       "x-"+a+"-"+(a+2)+"-"+a+"-"+(a+2)+"-"+a,
   "mMaj7":   "x-"+a+"-"+(a+2)+"-"+(a+1)+"-"+(a+1)+"-"+a,
   "maj9":    "x-"+a+"-"+(a-1)+"-"+(a+1)+"-"+a+"-x",
   "m9":      "x-"+a+"-"+(a-2)+"-"+a+"-"+a+"-x",
   "9":       "x-"+a+"-"+(a-1)+"-"+a+"-"+a+"-x",
   "7#9":     "x-"+a+"-"+(a-1)+"-"+a+"-"+(a+1)+"-x",
   "7b9":     "x-"+a+"-"+(a-1)+"-"+a+"-"+(a-1)+"-x",
   "7#5":     "x-"+a+"-"+(a-1)+"-"+(a+1)+"-"+(a+1)+"-x",
   "7b5":     "x-"+a+"-"+(a-1)+"-"+a+"-"+(a-2)+"-x",
   "7alt":    "x-"+a+"-"+(a-1)+"-"+(a+1)+"-"+(a+1)+"-x",
   "7#11":    "x-"+a+"-"+(a+1)+"-"+a+"-"+(a+2)+"-"+(a+2),
   "maj7#11": "x-"+a+"-"+(a+2)+"-"+(a+1)+"-"+(a+2)+"-"+(a+2),
   "11":      "x-"+a+"-"+a+"-"+a+"-"+a+"-"+a,
   "m11":     "x-"+a+"-"+a+"-"+a+"-"+(a+1)+"-"+a,
   "13":      "x-"+a+"-"+(a-1)+"-"+a+"-"+(a+2)+"-x",
   "13b9":    "x-"+a+"-"+(a-1)+"-"+a+"-"+(a-1)+"-"+(a+2),
   "m13":     "x-"+a+"-"+a+"-"+a+"-"+(a+1)+"-"+(a+2),
   "sus2":    "x-"+a+"-"+(a+2)+"-"+(a+2)+"-"+a+"-"+a,
   "sus4":    "x-"+a+"-"+(a+2)+"-"+(a+2)+"-"+(a+3)+"-"+a,
   "7sus4":   "x-"+a+"-"+(a+2)+"-"+a+"-"+(a+3)+"-"+a,
   "add9":    "x-"+a+"-"+(a+2)+"-"+(a+4)+"-"+(a+2)+"-"+a,
   "madd9":   "x-"+a+"-"+(a+2)+"-"+(a+4)+"-"+(a+1)+"-"+a,
   "m7b5":    "x-"+a+"-"+(a+1)+"-"+a+"-"+(a+1)+"-x",
   "dim":     "x-"+a+"-"+(a+1)+"-"+(a-1)+"-"+(a+1)+"-x",
   "dim7":    "x-"+a+"-"+(a+1)+"-"+(a-1)+"-"+(a+1)+"-x",
   "aug":     "x-"+a+"-"+(a+3)+"-"+(a+2)+"-"+(a+2)+"-x",
   "maj7#5":  "x-"+a+"-"+(a+3)+"-"+(a+1)+"-"+(a+2)+"-x"
 };

 // 2. FORME E (Tonique sur corde 6) — Enrichie avec voicings Jazz & Rock
 var SHAPES_E = {
   "":        e+"-"+(e+2)+"-"+(e+2)+"-"+(e+1)+"-"+e+"-"+e,
   "m":       e+"-"+(e+2)+"-"+(e+2)+"-"+e+"-"+e+"-"+e,
   "5":       e+"-"+(e+2)+"-"+(e+2)+"-x-x-x",
   "6":       e+"-x-"+(e-1)+"-"+(e+1)+"-"+e+"-x",
   "m6":      e+"-x-"+(e-1)+"-"+e+"-"+e+"-x",
   "maj7":    e+"-x-"+(e+1)+"-"+(e+1)+"-"+e+"-x",
   "m7":      e+"-x-"+e+"-"+e+"-"+e+"-x",
   "7":       e+"-x-"+e+"-"+(e+1)+"-"+e+"-x",
   "mMaj7":   e+"-x-"+(e+1)+"-"+e+"-"+e+"-x",
   "maj9":    e+"-"+(e-1)+"-"+(e+1)+"-"+(e+1)+"-x-x",
   "m9":      e+"-x-"+e+"-"+e+"-"+e+"-"+(e+2),
   "9":       e+"-x-"+e+"-"+(e+1)+"-"+e+"-"+(e+2),
   "7#9":     e+"-x-"+e+"-"+(e+1)+"-"+(e+3)+"-x",
   "7b9":     e+"-x-"+e+"-"+(e+1)+"-"+e+"-"+(e+1),
   "7#11":    e+"-x-"+e+"-"+(e+1)+"-"+(e-1)+"-x",
   "maj7#11": e+"-x-"+(e+1)+"-"+(e+1)+"-"+(e-1)+"-x",
   "11":      e+"-x-"+e+"-"+e+"-"+(e-2)+"-x",
   "m11":     e+"-x-"+e+"-"+e+"-"+(e-2)+"-x",
   "13":      e+"-x-"+e+"-"+(e+1)+"-"+(e+2)+"-x",
   "13b9":    e+"-x-"+e+"-"+(e+1)+"-"+(e+2)+"-"+(e+1),
   "sus4":    e+"-"+(e+2)+"-"+(e+2)+"-"+(e+2)+"-"+e+"-"+e,
   "7sus4":   e+"-x-"+e+"-"+(e+2)+"-"+e+"-x",
   "m7b5":    e+"-x-"+e+"-"+e+"-"+(e-1)+"-x",
   "dim7":    e+"-x-"+(e-1)+"-"+e+"-"+(e-1)+"-x",
   "aug":     e+"-x-"+(e+2)+"-"+(e+1)+"-"+(e+1)+"-x",
   "maj7#5":  e+"-x-"+(e+1)+"-"+(e+1)+"-"+(e+1)+"-x"
 };

 // 3. FORME D (Tonique sur corde 4 — Triades et Drop 2 aigus)
 var SHAPES_D = {
   "":        "x-x-"+d+"-"+(d+2)+"-"+(d+3)+"-"+(d+2),
   "m":       "x-x-"+d+"-"+(d+2)+"-"+(d+3)+"-"+(d+1),
   "maj7":    "x-x-"+d+"-"+(d+2)+"-"+(d+2)+"-"+(d+2),
   "m7":      "x-x-"+d+"-"+(d+2)+"-"+(d+1)+"-"+(d+1),
   "7":       "x-x-"+d+"-"+(d+2)+"-"+(d+1)+"-"+(d+2),
   "mMaj7":   "x-x-"+d+"-"+(d+2)+"-"+(d+2)+"-"+(d+1),
   "m7b5":    "x-x-"+d+"-"+(d+1)+"-"+(d+1)+"-"+(d+1),
   "dim7":    "x-x-"+d+"-"+(d+1)+"-"+d+"-"+(d+1),
   "sus2":    "x-x-"+d+"-"+(d+2)+"-"+(d+3)+"-"+d,
   "sus4":    "x-x-"+d+"-"+(d+2)+"-"+(d+3)+"-"+(d+3),
   "6":       "x-x-"+d+"-"+(d+2)+"-"+d+"-"+(d+2),
   "m6":      "x-x-"+d+"-"+(d+2)+"-"+d+"-"+(d+1)"
 };

 // 4. FORME C (Tonique sur corde 5 — Étirement CAGED)
 var SHAPES_C = {
   "":        "x-"+c+"-"+(c-1)+"-"+(c-3)+"-"+(c-2)+"-"+(c-3),
   "m":       "x-"+c+"-"+(c-2)+"-"+(c-3)+"-"+(c-2)+"-x",
   "maj7":    "x-"+c+"-"+(c-1)+"-"+(c-3)+"-"+(c-3)+"-"+(c-3),
   "7":       "x-"+c+"-"+(c-1)+"-"+c+"-"+(c-2)+"-x",
   "m7":      "x-"+c+"-"+(c-2)+"-"+c+"-"+(c-2)+"-x",
   "add9":    "x-"+c+"-"+(c-1)+"-"+(c-3)+"-"+c+"-x"
 };

 // 5. FORME G (Tonique sur corde 6 — Étirement CAGED)
 var SHAPES_G = {
   "":        g+"-"+(g-1)+"-"+(g-3)+"-"+(g-3)+"-"+(g-3)+"-"+g,
   "m":       g+"-"+(g-2)+"-"+(g-3)+"-"+(g-3)+"-"+(g-3)+"-"+g,
   "maj7":    g+"-"+(g-1)+"-"+(g-3)+"-"+(g-3)+"-"+(g-3)+"-"+(g-1),
   "7":       g+"-"+(g-1)+"-"+(g-3)+"-"+(g-3)+"-"+(g-3)+"-"+(g-2),
   "m7":      g+"-"+(g-2)+"-"+(g-3)+"-"+(g-3)+"-"+(g-3)+"-"+(g-2)
 };

 if (cagedPos === 1 && SHAPES_E[cleanQual]) return SHAPES_E[cleanQual];
 if (cagedPos === 2 && SHAPES_D[cleanQual]) return SHAPES_D[cleanQual];
 if (cagedPos === 3 && SHAPES_C[cleanQual]) return SHAPES_C[cleanQual];
 if (cagedPos === 4 && SHAPES_G[cleanQual]) return SHAPES_G[cleanQual];
 return SHAPES_A[cleanQual] || SHAPES_E[cleanQual] || SHAPES_A[""];
}

/* --- 5. CONSTRUCTION HARMONIQUE & GRILLES DYNAMIQUES --- */
function buildDynamicKey(kName, modeKey, lvlVal) {
 var kObj = KEYS[kName] || KEYS.C;
 var mObj = MODES[modeKey] || MODES.ionian;
 var scaleArr = kObj.flat ? NOTES_FLAT : NOTES_SHARP;
 var rIdx = kObj.idx, scaleNotes = [];

 for (var i = 0; i < mObj.intervals.length; i++) {
   scaleNotes.push(scaleArr[(rIdx + mObj.intervals[i]) % 12]);
 }
 var pool = (lvlVal === 'deb') ? mObj.triads : ((lvlVal === 'adv') ? mObj.rich : mObj.chords);
 var chMap = {};
 for (var d = 1; d <= 7; d++) {
   var idx = (d - 1) % scaleNotes.length;
   var rn = scaleNotes[idx];
   var q = pool[idx];
   var posPref = (lvlVal === 'deb' && OPEN_SHAPES[rn + q]) ? -1 : 0;
   chMap[String(d)] = { n: rn + q, f: getVariedChordShape(rn, q, posPref) };
 }
 var blues = [0,3,5,6,7,10].map(function(s){ return scaleArr[(rIdx + s) % 12]; });
 return { r: kName, ch: chMap, blues: blues, modeLabel: mObj.label, scaleNotes: scaleNotes };
}

function buildSmartProg(patObj, bars, lvlVal) {
 var base = patObj.deg || [1, 5, 6, 4];
 var struct = patObj.structure || "standard";

 // Si structure dédiée (Blues 12 mesures, II-V-I, etc.)
 if (struct === "blues12" && bars >= 12) {
   var b12 = [1,4,1,1, 4,4,1,1, 5,4,1,5];
   while (b12.length < bars) b12 = b12.concat(b12);
   return b12.slice(0, bars);
 }
 if (struct === "ii_v_i" && bars >= 4) {
   var motif = (lvlVal === 'adv') ? [3,6,2,5, 1,6,2,5] : [2,5,1,6];
   var out = [];
   while (out.length < bars) out = out.concat(motif);
   return out.slice(0, bars);
 }

 // Chaîne de Markov pondérée par style
 var nextMap = {
   1: [4, 6, 2, 5, 3], 2: [5, 7, 4, 1], 3: [6, 4, 2],
   4: [5, 1, 2, 6, 7], 5: [1, 6, 3, 4], 6: [2, 4, 5, 3], 7: [1, 3, 6]
 };
 var seq = [], cur = base[0] || 1;
 for (var i = 0; i < bars; i++) {
   if (i < base.length && Math.random() > 0.35) cur = base[i];
   else if (i === bars - 1) cur = (Math.random() > 0.3) ? 5 : 4; // Tension finale
   else if (i > 0) cur = pickRandom(nextMap[cur] || [1, 4, 5]);
   seq.push(cur);
 }
 return seq;
}

/* --- 6. RENDU GRAPHIQUE (DIAGRAMMES SVG AVEC DOIGTÉS & MANCHE) --- */
function estimateFingers(shape) {
 var p = shape.split("-"), nums = [], minF = 99;
 for (var i = 0; i < 6; i++) {
   var v = parseInt(p[i], 10);
   if (!isNaN(v) && v > 0) { nums.push(v); if (v < minF) minF = v; }
 }
 if (nums.length === 0) return ["","","","","",""];
 var countMin = nums.filter(function(x){ return x === minF; }).length;
 var hasBarre = (countMin >= 2 && minF > 1);
 var fMap = ["","","","","",""], nextF = hasBarre ? 2 : 1;

 for (var s = 0; s < 6; s++) {
   var val = parseInt(p[s], 10);
   if (isNaN(val) || val === 0) continue;
   if (hasBarre && val === minF) fMap[s] = "1";
   else { fMap[s] = String(Math.min(4, nextF++)); }
 }
 return fMap;
}

function buildChordDiagram(name, shape) {
 var p = shape.split("-"), fingers = estimateFingers(shape), minF = 99, maxF = 0;
 for (var i = 0; i < p.length; i++) {
   var v = parseInt(p[i], 10);
   if (!isNaN(v) && v > 0) { if (v < minF) minF = v; if (v > maxF) maxF = v; }
 }
 var baseF = (minF === 99 || maxF <= 4) ? 1 : minF;
 var W = 102, H = 124, x0 = 20, y0 = 28, cw = 12.5, rh = 17;
 var svg = '<svg viewBox="0 0 '+W+' '+H+'" style="width:94px;height:auto;display:block;margin:4px auto;background:#1e1b18;border-radius:6px;border:1px solid #475569;">';
 svg += '<text x="'+(W/2)+'" y="14" fill="#38bdf8" font-size="11" font-weight="bold" text-anchor="middle">'+name+'</text>';

 if (baseF === 1) svg += '<rect x="'+x0+'" y="'+y0+'" width="'+(5*cw)+'" height="3.5" fill="#f8fafc"/>';
 else svg += '<text x="3" y="'+(y0+13)+'" fill="#fbbf24" font-size="10" font-weight="bold">'+baseF+'fr</text>';

 for (var r = 0; r <= 4; r++) {
   svg += '<line x1="'+x0+'" y1="'+(y0+r*rh)+'" x2="'+(x0+5*cw)+'" y2="'+(y0+r*rh)+'" stroke="#64748b" stroke-width="1"/>';
 }
 for (var s = 0; s < 6; s++) {
   var sx = x0 + s * cw, val = p[s];
   svg += '<line x1="'+sx+'" y1="'+y0+'" x2="'+sx+'" y2="'+(y0+4*rh)+'" stroke="#cbd5e1" stroke-width="1"/>';
   if (val === 'x') {
     svg += '<text x="'+sx+'" y="'+(y0-4)+'" fill="#ef4444" font-size="9" font-weight="bold" text-anchor="middle">x</text>';
   } else if (val === '0') {
     svg += '<circle cx="'+sx+'" cy="'+(y0-7)+'" r="3" fill="none" stroke="#10b981" stroke-width="1.3"/>';
   } else {
     var fr = parseInt(val, 10) - baseF + 1;
     if (fr >= 1 && fr <= 4) {
       var cy = y0 + (fr - 0.5) * rh;
       svg += '<circle cx="'+sx+'" cy="'+cy+'" r="5.5" fill="#0284c7" stroke="#fff" stroke-width="1"/>';
       if (fingers[s]) {
         svg += '<text x="'+sx+'" y="'+(cy+3)+'" fill="#fff" font-size="8" font-weight="bold" text-anchor="middle">'+fingers[s]+'</text>';
       }
     }
   }
 }
 svg += '</svg>';
 return svg;
}

function buildFretboard(title, scaleNotes, tonic) {
 var tIdx = NOTES.indexOf(norm(tonic)), W = 940, H = 195, x0 = 42, y0 = 26, fw = 56, sh = 26;
 var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block;background:#1e1b18;border-radius:8px;border:1px solid #475569;">';
 svg += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (15 * fw) + '" height="' + (5 * sh) + '" fill="#2d231a"/>';
 svg += '<rect x="' + (x0 - 4) + '" y="' + y0 + '" width="6" height="' + (5 * sh) + '" fill="#f8fafc"/>';

 // Repères de manche (3, 5, 7, 9, 12, 15)
 var dots = [3, 5, 7, 9, 12, 15];
 for (var dt = 0; dt < dots.length; dt++) {
   var df = dots[dt], dx = x0 + (df - 0.5) * fw;
   if (df === 12) {
     svg += '<circle cx="'+dx+'" cy="'+(y0 + 1.5*sh)+'" r="4" fill="#475569" opacity="0.5"/>';
     svg += '<circle cx="'+dx+'" cy="'+(y0 + 3.5*sh)+'" r="4" fill="#475569" opacity="0.5"/>';
   } else {
     svg += '<circle cx="'+dx+'" cy="'+(y0 + 2.5*sh)+'" r="4" fill="#475569" opacity="0.5"/>';
   }
 }

 for (var f = 0; f <= 15; f++) {
   var fx = x0 + f * fw;
   svg += '<line x1="' + fx + '" y1="' + y0 + '" x2="' + fx + '" y2="' + (y0 + 5 * sh) + '" stroke="#94a3b8" stroke-width="' + (f === 0 ? 4 : 2) + '"/>';
   if (f > 0) svg += '<text x="' + (fx - fw / 2) + '" y="' + (H - 8) + '" fill="#94a3b8" font-size="12" text-anchor="middle">' + f + '</text>';
 }
 var sLabels = ["e","B","G","D","A","E"];
 for (var s = 0; s < 6; s++) {
   var sy = y0 + s * sh, o = OPEN_STR[s];
   svg += '<line x1="' + (x0 - 4) + '" y1="' + sy + '" x2="' + (x0 + 15 * fw) + '" y2="' + sy + '" stroke="#cbd5e1" stroke-width="' + (1 + s * 0.35) + '"/>';
   svg += '<text x="16" y="' + (sy + 4) + '" fill="#cbd5e1" font-size="13" font-weight="bold">' + sLabels[s] + '</text>';
   for (var fr = 0; fr <= 15; fr++) {
     var nn = NOTES[(o + fr) % 12], inS = false;
     for (var n = 0; n < scaleNotes.length; n++) if (norm(scaleNotes[n]) === nn) inS = true;
     if (inS) {
       var diff = (NOTES.indexOf(nn) - tIdx + 12) % 12, col = "#475569", lbl = nn;
       if (diff === 0) { col = "#dc2626"; lbl = "R"; }
       else if (diff === 3 || diff === 4) { col = "#0284c7"; lbl = "3"; }
       else if (diff === 7) { col = "#059669"; lbl = "5"; }
       else if (diff === 10 || diff === 11) { col = "#d97706"; lbl = "7"; }
       else if (diff === 2) { col = "#7c3aed"; lbl = "9"; }
       else if (diff === 5) { col = "#db2777"; lbl = "11"; }
       else if (diff === 9) { col = "#0d9488"; lbl = "13"; }
       var cx = (fr === 0) ? (x0 - 12) : (x0 + (fr - 0.5) * fw);
       svg += '<circle cx="' + cx + '" cy="' + sy + '" r="10.5" fill="' + col + '" stroke="#fff" stroke-width="1.5"/>';
       svg += '<text x="' + cx + '" y="' + (sy + 4) + '" fill="#fff" font-size="10" font-weight="bold" text-anchor="middle">' + lbl + '</text>';
     }
   }
 }
 svg += '</svg>';
 return '<div style="background:#0f172a;padding:10px;border-radius:10px;margin-bottom:10px;border:1px solid #334155;"><div style="font-size:13px;font-weight:bold;color:#38bdf8;margin-bottom:6px;">' + title + '</div><div style="overflow-x:auto;">' + svg + '</div></div>';
}

/* --- 7. TABLATURES RYTHMIQUES ADAPTATIVES --- */
function buildFullWidthTab(chords, lvl, groove) {
 var w = window.innerWidth || 768, perRow = (w >= 680) ? 4 : 2;
 var charsPerBar = Math.max(16, Math.floor(((w - 65) / 7.8 - perRow - 2) / perRow)), dash = "";
 for (var d = 0; d < charsPerBar; d++) dash += "-";
 var strNames = ["e|","B|","G|","D|","A|","E|"], blocks = [], grv = groove || 'rock';

 for (var i = 0; i < chords.length; i++) {
   var c = chords[i], p = c.f.split("-");
   var e6 = p[0], a5 = p[1], d4 = p[2], g3 = p[3], b2 = p[4], e1 = p[5];
   var bStr = (e6 !== "x") ? 5 : 4, bVal = (e6 !== "x") ? e6 : a5;
   var altStr = (bStr === 5 && a5 !== "x") ? 4 : 3, altVal = (bStr === 5 && a5 !== "x") ? a5 : d4;
   var col = [dash, dash, dash, dash, dash, dash];

   function put(row, ratio, val) {
     if (!val || val === "x") return;
     var pos = Math.max(1, Math.min(charsPerBar - val.length - 1, Math.floor(charsPerBar * ratio)));
     var s = col[row];
     col[row] = s.substring(0, pos) + val + s.substring(pos + val.length);
   }

   if (grv === 'bossa') {
     put(bStr, 0.05, bVal); put(3, 0.22, d4); put(2, 0.22, g3); put(1, 0.22, b2);
     put(altStr, 0.48, altVal); put(3, 0.65, d4); put(2, 0.65, g3); put(1, 0.65, b2);
     if (lvl !== "Débutant") put(0, 0.85, e1);
   } else if (grv === 'funk') {
     put(2, 0.08, g3); put(1, 0.08, b2); put(0, 0.08, e1); put(2, 0.28, "x"); put(1, 0.28, "x");
     put(2, 0.48, g3); put(1, 0.48, b2); put(0, 0.48, e1); put(2, 0.68, "x"); put(1, 0.68, "x");
     if (lvl !== "Débutant") { put(2, 0.84, g3); put(1, 0.84, b2); }
   } else if (grv === 'jazz') {
     put(bStr, 0.05, bVal); put(3, 0.25, d4); put(2, 0.42, g3); put(1, 0.58, b2);
     if (lvl !== "Débutant") put(0, 0.72, e1); put(2, 0.86, g3);
   } else if (grv === 'reggae') {
     put(2, 0.28, g3); put(1, 0.28, b2); put(0, 0.28, e1); put(2, 0.72, g3); put(1, 0.72, b2); put(0, 0.72, e1);
   } else {
     if (i % 2 === 0) {
       put(bStr, 0.05, bVal); put(2, 0.24, g3); put(1, 0.42, b2); put(altStr, 0.60, altVal);
       if (lvl !== "Débutant") put(0, 0.78, e1); else put(2, 0.78, g3);
     } else {
       put(bStr, 0.05, bVal); put(3, 0.28, d4); put(2, 0.28, g3); put(1, 0.28, b2);
       put(altStr, 0.55, altVal); put(2, 0.76, g3); put(1, 0.76, b2);
     }
   }
   blocks.push({ name: c.n, lines: col });
 }

 var out = "";
 for (var m = 0; m < blocks.length; m += perRow) {
   var sl = blocks.slice(m, m + perRow), hdr = "Mes. " + (m + 1) + "-" + (m + sl.length) + " : ";
   for (var h = 0; h < sl.length; h++) hdr += sl[h].name + (h < sl.length - 1 ? " | " : "");
   out += hdr + "
";
   for (var r = 0; r < 6; r++) {
     var rs = strNames[r];
     for (var b = 0; b < sl.length; b++) rs += sl[b].lines[r] + "|";
     out += rs + "
";
   }
   out += "
";
 }
 return out;
}

/* --- 8. GÉNÉRATEUR DE PROGRESSIONS HARMONIQUES --- */
function genProg(rnd) {
 if (rnd) {
   if (!LOCKS.style) document.getElementById('styleSelect').value = pickRandom(Object.keys(PATS));
   var tmpSt = PATS[document.getElementById('styleSelect').value];
   if (!LOCKS.inst) document.getElementById('instSelect').value = (LOCKS.style && tmpSt) ? tmpSt.guitar : pickRandom(Object.keys(GUITARS));
   if (!LOCKS.lvl) document.getElementById('lvlSelect').value = pickRandom(['deb', 'int', 'adv']);
   if (!LOCKS.key) {
     document.getElementById('keySelect').value = pickRandom(Object.keys(KEYS));
     document.getElementById('modeSelect').value = LOCKS.style ? 'auto' : pickRandom(['auto', 'major', 'minor', 'blues', 'modal']);
   }
 }
 updateGuitarTip();
 var k = document.getElementById('keySelect').value, mSel = document.getElementById('modeSelect').value;
 var stKey = document.getElementById('styleSelect').value, instKey = document.getElementById('instSelect').value;
 var lvlVal = document.getElementById('lvlSelect').value;
 var lvlLabel = lvlVal === 'deb' ? 'Débutant' : (lvlVal === 'int' ? 'Intermédiaire' : 'Avancé');
 var bars = parseInt((document.getElementById('pg-bars') || {value:8}).value, 10) || 8;
 var patObj = PATS[stKey] || PATS.pop_canon;

 if (patObj.bpm) {
   progBpm = patObj.bpm;
   if (!aMode) { bpm = progBpm; document.getElementById("bpm-lbl").textContent = bpm + " BPM"; }
 }
 var activeMode = (mSel === 'auto') ? patObj.mode : (mSel === 'major' ? 'ionian' : (mSel === 'minor' ? 'aeolian' : (mSel === 'modal' ? 'dorian' : 'blues')));
 var kd = buildDynamicKey(k, activeMode, lvlVal), gObj = GUITARS[instKey] || GUITARS.strat;
 var chosenSeq = buildSmartProg(patObj, bars, lvlVal);
 var altPos = (lvlVal === 'deb') ? -1 : Math.floor(Math.random() * 3);
 var cHtml = '', chObjs = [], seen = {}, harmTag = "Diatonique";
 curProgRoots = [];

 for (var b = 0; b < bars; b++) {
   var deg = String(chosenSeq[b]), baseC = kd.ch[deg] || kd.ch['1'];
   var mR = baseC.n.match(/^[A-G][#b]?/), rn = mR ? mR[0] : k, qual = baseC.n.slice(rn.length), lblDeg = "Degré " + deg;

   // Enrichissements harmoniques avancés (Substitutions, Dominantes secondaires, Emprunts)
   if (lvlVal !== 'deb' && b > 0 && b < bars - 1 && Math.random() > 0.65) {
     var rIdx = NOTES.indexOf(norm(rn));
     if (patObj.groove === 'jazz' || patObj.groove === 'bossa') {
       rn = NOTES[(rIdx + 1) % 12];
       qual = (lvlVal === 'adv') ? '7#11' : 'dim7';
       lblDeg = "Sub. Tritonique"; harmTag = "Substitutions Jazz";
     } else if (deg === '4' && activeMode === 'ionian') {
       qual = (lvlVal === 'adv') ? 'm6/9' : 'm6';
       lblDeg = "Emprunt IVm"; harmTag = "Emprunt Modal";
     } else if (deg === '1' && lvlVal === 'adv') {
       var thirdN = NOTES[(rIdx + 4) % 12];
       qual = '/' + thirdN;
       lblDeg = "Renversement I/3"; harmTag = "Slash Chords";
     } else if (deg === '6' && lvlVal === 'adv') {
       qual = '7#9';
       lblDeg = "V7/ii (Sec.)"; harmTag = "Dominantes Sec.";
     }
   }

   var rawF = getVariedChordShape(rn, qual, altPos);
   var shiftedF = rawF.split('-').map(function(v) { return (v === 'x') ? 'x' : String(parseInt(v, 10) + gObj.shift); }).join('-');
   var c = { n: rn + qual, f: shiftedF }, an = anatomy(c.n);
   chObjs.push(c); curProgRoots.push(norm(an.R));

   if (!seen[c.n]) {
     seen[c.n] = true;
     cHtml += '<div class="chord-box"><small>'+lblDeg+'</small>'+buildChordDiagram(c.n, c.f)+'<div style="font-size:11px;color:#94a3b8;">'+c.f+'</div><span class="deg d-R">R:'+an.R+'</span><span class="deg d-3">3:'+an.T+'</span><span class="deg d-5">5:'+an.Q+'</span><span class="deg d-7">7:'+an.S+'</span></div>';
   }
 }

 curProgChords = chObjs;
 lastProgState = { chObjs: chObjs, lvlLabel: lvlLabel, groove: patObj.groove };
 var tab = buildFullWidthTab(chObjs, lvlLabel, patObj.groove);
 curItem = { title: patObj.name + ' en ' + k + ' (' + bars + ' mes.)', meta: gObj.name + ' • ' + kd.modeLabel + ' • ' + lvlLabel, tab: tab, tip: gObj.tip };

 var h = '<div class="card"><span class="badge">'+patObj.name+'</span><span class="badge">'+kd.modeLabel+'</span><span class="badge">'+harmTag+'</span><span class="badge">'+gObj.name+'</span><h2>'+patObj.name+' ('+k+' — '+kd.modeLabel+')</h2>';
 h += '<h3>1. Diagrammes & Harmonie ('+bars+' Mesures — Doigtés inclus)</h3><div>'+cHtml+'</div><h3>2. Tablature Rythmique Complète</h3><div class="tab">'+tab+'</div>';
 h += buildFretboard('Gamme : ' + k + ' ' + kd.modeLabel + ' (R, 3, 5, 7, 9, 11, 13)', kd.scaleNotes, k);
 h += buildFretboard('Pentatonique / Blues de ' + k, kd.blues, k);
 h += '<div class="tone-tip">🎸 <strong>Réglage '+gObj.name+' :</strong> '+gObj.tip+'</div></div>';
 document.getElementById('prog-res').innerHTML = h;
}

/* --- 9. GÉNÉRATEUR D'EXERCICES MULTI-NIVEAUX (36 ÉTUDES VARIÉES) --- */
function getExercisePattern(th, lvl, f, sh) {
 var f1 = f + sh, f2 = f + 2 + sh, f3 = f + 3 + sh, f4 = f + 5 + sh, f5 = f + 7 + sh, tap = f + 12 + sh;
 var res = { e:"", B:"", G:"", D:"", A:"", E:"", fing:"", tip:"" };

 if (th === "Fingerpicking") {
   res.fing = "Main droite : P (basses E/A/D), i (G), m (B), a (e)";
   if (lvl === "Débutant") {
     res.tip = "Arpège régulier P-i-m-a sans déplacer la main gauche.";
     res.A = "-"+f1+"-------"+f1+"-------|"; res.D = "---"+f2+"-------"+f2+"-----|"; res.G = "-----"+f2+"-------"+f2+"---|"; res.B = "-------"+f1+"-------"+f1+"-|"; res.e = "-----------------|"; res.E = "-----------------|";
   } else if (lvl === "Intermédiaire") {
     res.tip = "Basse alternée (Travis Picking) sur les cordes A et D avec mélodie syncopée.";
     res.A = "-"+f1+"-------"+f1+"-------|"; res.D = "-----"+f2+"-------"+f2+"---|"; res.G = "---"+f2+"-------"+f2+"-----|"; res.B = "-------"+f1+"-----"+f3+"---|"; res.e = "-----------"+f1+"-----|"; res.E = "-----------------|";
   } else {
     res.tip = "Contrepoint complexe à deux voix : basse marchante et triolet aigu.";
     res.A = "-"+f1+"-----"+f3+"---------|"; res.D = "---"+f2+"-------"+f2+"-----|"; res.G = "-----"+f2+"-------"+f4+"---|"; res.B = "-"+f3+"-------"+f1+"---"+f3+"---|"; res.e = "-----"+f4+"-------"+f1+"---|"; res.E = "-----------------|";
   }
 } else if (th === "Bends & Vibrato") {
   res.fing = "Main gauche : Doigts 1-2-3 réunis pour soutenir le bend";
   if (lvl === "Débutant") {
     res.tip = "Bend d'un demi-ton (+1 case) puis retour contrôlé.";
     res.G = "-"+f2+"b"+(f2+1)+"r"+f2+"-----"+f1+"-----|"; res.B = "-------------"+f1+"~---|"; res.e = "-----------------|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   } else if (lvl === "Intermédiaire") {
     res.tip = "Bend d'un ton entier (+2 cases) suivi d'un vibrato ample sur la corde de Si.";
     res.G = "-"+f2+"b"+f4+"r"+f2+"-----------|"; res.B = "---------"+f1+"-"+f3+"~-----|"; res.e = "-------------"+f1+"---|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   } else {
     res.tip = "Pre-bend (tirer avant d'attaquer) + Bend d'un ton et demi (+3 cases) style Gilmour.";
     res.G = "-pb"+f4+"r"+f2+"-----------|"; res.B = "-------"+f3+"b"+(f3+3)+"~-----|"; res.e = "-------------"+f4+"~---|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   }
 } else if (th === "Legato & Tapping") {
   res.fing = "Main gauche : 1-3-4 | Main droite : Index (t) perpendiculaire à la frette";
   if (lvl === "Débutant") {
     res.tip = "Trilles Hammer-on / Pull-off réguliers sans médiator.";
     res.B = "-"+f1+"h"+f3+"p"+f1+"h"+f3+"p"+f1+"-------|"; res.e = "---------"+f1+"h"+f3+"p"+f1+"---|"; res.G = "-----------------|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   } else if (lvl === "Intermédiaire") {
     res.tip = "Plan pentatonique en legato sur 2 cordes avec glissé de liaison.";
     res.G = "-"+f1+"h"+f3+"---"+f3+"/"+f4+"-------|"; res.B = "-----"+f1+"h"+f3+"---"+f1+"h"+f4+"p"+f1+"-|"; res.e = "-----------------|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   } else {
     res.tip = "Tapping à 2 mains sur arpège mineur 7 (style Van Halen).";
     res.e = "-"+f1+"h"+f4+"t"+tap+"p"+f4+"p"+f1+"t"+tap+"p"+f1+"-|"; res.B = "-----------------|"; res.G = "-----------------|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   }
 } else if (th === "Sweep & Arpèges") {
   res.fing = "Main droite : Un seul mouvement continu (glissé de médiator) sans à-coups";
   if (lvl === "Débutant") {
     res.tip = "Arpège 3 cordes (triade mineure) en roulement de doigt.";
     res.G = "-"+f3+"-----------"+f3+"---|"; res.B = "---"+f2+"-------"+f2+"-----|"; res.e = "-----"+f1+"h"+f4+"p"+f1+"-------|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   } else if (lvl === "Intermédiaire") {
     res.tip = "Sweep 4 cordes : étouffez chaque corde avec la paume dès qu'elle est jouée.";
     res.D = "-"+f4+"---------------"+f4+"-|"; res.G = "---"+f3+"-----------"+f3+"---|"; res.B = "-----"+f2+"-------"+f2+"-----|"; res.e = "-------"+f1+"h"+f4+"p"+f1+"-------|"; res.A = "-----------------|"; res.E = "-----------------|";
   } else {
     res.tip = "Grand Sweep 5 cordes forme CAGED avec tapping à l'octave.";
     res.A = "-"+f1+"h"+f4+"-----------------"+f4+"p"+f1+"-|"; res.D = "-----"+f3+"-------------"+f3+"-----|"; res.G = "-------"+f2+"---------"+f2+"-------|"; res.B = "---------"+f2+"-----"+f2+"---------|"; res.e = "-----------"+f1+"t"+tap+"p"+f1+"-----------|"; res.E = "-------------------------|";
   }
 } else if (th === "Cocottes & Funk 16e") {
   res.fing = "Main droite : Pendule aller-retour continu en doubles-croches (16e)";
   if (lvl === "Débutant") {
     res.tip = "Accents sur les temps 2 et 4 avec relâchement immédiat main gauche.";
     res.G = "-"+f1+"---x---"+f1+"---x---|"; res.B = "-"+f1+"---x---"+f1+"---x---|"; res.e = "-----------------|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   } else if (lvl === "Intermédiaire") {
     res.tip = "Cocotte classique sur 3 cordes aiguës avec ghost notes (x).";
     res.e = "-"+f2+"-x-"+f2+"-x-"+f4+"-x-"+f2+"-x-|"; res.B = "-"+f2+"-x-"+f2+"-x-"+f3+"-x-"+f2+"-x-|"; res.G = "-"+f1+"-x-"+f1+"-x-"+f2+"-x-"+f1+"-x-|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   } else {
     res.tip = "Funk syncopé façon Nile Rodgers avec glissés d'accords 9e.";
     res.e = "-"+f2+"/"+f4+"-x-x-"+f4+"-"+f2+"-x-"+f4+"-|"; res.B = "-"+f2+"/"+f4+"-x-x-"+f3+"-"+f2+"-x-"+f3+"-|"; res.G = "-"+f1+"/"+f3+"-x-x-"+f2+"-"+f1+"-x-"+f2+"-|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   }
 } else {
   // Motifs adaptatifs pour Hybrid Picking, Double-Stops, Harmoniques, Voicings, Octaves, Alternate, Slide
   res.fing = "Main gauche : Position " + f1 + " | Synchronisation stricte au métronome";
   if (lvl === "Débutant") {
     res.tip = "Travaillez lentement en articulant chaque note distinctement.";
     res.G = "-"+f1+"---"+f2+"---"+f3+"---"+f2+"---|"; res.B = "---"+f1+"-------"+f1+"-----|"; res.e = "-----------------|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   } else if (lvl === "Intermédiaire") {
     res.tip = "Sauts de cordes et liaisons expressives (glissés et vibrato).";
     res.D = "-"+f1+"-------"+f2+"-------|"; res.G = "---"+f1+"/"+f3+"-----"+f2+"-----|"; res.B = "-------"+f2+"-------"+f3+"~-|"; res.e = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   } else {
     res.tip = "Phrasé rapide en sextolets / déplacements horizontaux sur le manche.";
     res.G = "-"+f1+"-"+f2+"-"+f4+"-----------|"; res.B = "-------"+f1+"-"+f3+"-"+f4+"-----|"; res.e = "-------------"+f1+"/"+f4+"~-|"; res.D = "-----------------|"; res.A = "-----------------|"; res.E = "-----------------|";
   }
 }
 return res;
}

function genExo(rnd) {
 var themes = ["Fingerpicking","Hybrid Picking","Bends & Vibrato","Double-Stops","Harmoniques","Voicings & Slap","Legato & Tapping","Sweep & Arpèges","Cocottes & Funk 16e","Octaves & Jazz","Aller-Retour (Alternate)","Slide & Open Tuning"];
 if (rnd) {
   document.getElementById("ex-inst").value = pickRandom(["Stratocaster","Les Paul","Acoustique"]);
   document.getElementById("ex-lvl").value = pickRandom(["Débutant","Intermédiaire","Avancé"]);
   document.getElementById("ex-theme").value = pickRandom(themes);
   var kEl = document.getElementById("ex-key");
   if (kEl) kEl.value = pickRandom(Object.keys(KEYS));
 }
 var inst = document.getElementById("ex-inst").value;
 var lvl = document.getElementById("ex-lvl").value;
 var th = document.getElementById("ex-theme").value;
 var keyEl = document.getElementById("ex-key");
 var rootNote = keyEl ? keyEl.value : "A";

 // Calcul de la position f sur le manche en fonction de la tonalité choisie
 var rIdx = NOTES.indexOf(norm(rootNote));
 var basePos = (rIdx - 4 + 12) % 12; // Position sur corde Mi grave
 var f = (inst === "Acoustique" && basePos <= 3) ? basePos : (basePos === 0 ? 12 : basePos);

 var shifts = [0, 0, 2, 0]; // Structure harmonique I - I - II/IV - I
 var eL="e|", bL="B|", gL="G|", dL="D|", aL="A|", EL="E|", tip = "", fing = "";

 for (var m = 0; m < 4; m++) {
   var pat = getExercisePattern(th, lvl, f, shifts[m]);
   eL += pat.e; bL += pat.B; gL += pat.G; dL += pat.D; aL += pat.A; EL += pat.E;
   tip = pat.tip; fing = pat.fing;
 }

 exoBpm = (lvl === "Débutant") ? 70 : (lvl === "Intermédiaire" ? 95 : 120);
 if (!aMode) { bpm = exoBpm; document.getElementById("bpm-lbl").textContent = bpm + " BPM"; }

 var fifthNote = NOTES[(rIdx + 7) % 12];
 var qualExo = (lvl === "Débutant") ? "m" : ((th === "Bends & Vibrato" || th === "Cocottes & Funk 16e") ? "9" : "m11");
 var qualFifth = (lvl === "Débutant") ? "7" : "13b9";
 var c1F = getVariedChordShape(rootNote, qualExo, 0), c2F = getVariedChordShape(fifthNote, qualFifth, 1);
 var an1 = anatomy(rootNote + qualExo), an2 = anatomy(fifthNote + qualFifth);
 curProgRoots = [norm(rootNote), norm(fifthNote)];
 curProgChords = [{f: c1F}, {f: c2F}];

 var chordCards =
   '<div class="chord-box"><small>Accord Tonique</small>' + buildChordDiagram(rootNote + qualExo, c1F) + '<div style="font-size:11px;color:#94a3b8;">' + c1F + '</div><span class="deg d-R">R:' + an1.R + '</span><span class="deg d-3">3:' + an1.T + '</span><span class="deg d-5">5:' + an1.Q + '</span></div>' +
   '<div class="chord-box"><small>Accord Relance</small>' + buildChordDiagram(fifthNote + qualFifth, c2F) + '<div style="font-size:11px;color:#94a3b8;">' + c2F + '</div><span class="deg d-R">R:' + an2.R + '</span><span class="deg d-3">3:' + an2.T + '</span><span class="deg d-5">5:' + an2.Q + '</span></div>';

 var ivsEx = (qualExo === "9") ? [0,2,4,7,9,10] : [0,2,3,5,7,9,10];
 var exoNotes = ivsEx.map(function(iv){ return NOTES[(rIdx + iv) % 12]; });

 // Alignement automatique des barres de mesure
 var rawArr = [eL, bL, gL, dL, aL, EL], barsSplit = rawArr.map(function(ln) { return ln.split("|"); }), aligned = ["", "", "", "", "", ""];
 for (var col = 0; col < 5; col++) {
   var maxLen = 0;
   for (var r = 0; r < 6; r++) { var seg = barsSplit[r][col] || ""; if (seg.length > maxLen) maxLen = seg.length; }
   for (var r2 = 0; r2 < 6; r2++) {
     var s2 = barsSplit[r2][col] || "";
     while (s2.length < maxLen) s2 += "-";
     aligned[r2] += s2 + (col < 4 ? "|" : "");
   }
 }
 var tab = "Mes. 1 (Tonique) | Mes. 2 (Var.)    | Mes. 3 (+2 cases)| Mes. 4 (Résol.)
" + aligned.join("
");
 curItem = {title: th + " en " + rootNote + " (" + lvl + ")", meta: inst + " • " + lvl + " • " + exoBpm + " BPM", tab: tab, tip: tip};

 document.getElementById("exo-res").innerHTML =
   '<div class="card"><span class="badge">' + th + '</span><span class="badge">Tonalité : ' + rootNote + '</span><span class="badge">' + lvl + '</span><span class="badge">' + exoBpm + ' BPM</span>' +
   '<h2>' + th + ' en ' + rootNote + ' — Étude 4 Mesures (Pos. ' + f + ')</h2>' +
   '<h3>1. Accords d'Accompagnement</h3><div>' + chordCards + '</div>' +
   '<p style="font-size:12px;color:#0284c7;font-weight:bold;margin:8px 0;">🖐️ ' + fing + '</p>' +
   '<h3>2. Tablature de l'Étude</h3><div class="tab">' + tab + '</div>' +
   buildFretboard('3. Manche des Notes à Jouer — ' + rootNote, exoNotes, rootNote) +
   '<div class="tone-tip">💡 ' + tip + '</div></div>';
}

/* --- 10. MOTEUR AUDIO WEB AUDIO API (ACCOMPAGNEMENT & GAMMES) --- */
var aCtx = null, aMode = null, aInt = null, bpm = 90, step = 0, sInt = null, refOsc = null, tunAnim = null;

function initACtx() {
 if (!aCtx) aCtx = new (window.AudioContext || window.webkitAudioContext)();
 if (aCtx.state === 'suspended') aCtx.resume();
}

function chgBpm(d) {
 bpm = Math.max(40, Math.min(200, bpm + d));
 document.getElementById("bpm-lbl").textContent = bpm + " BPM";
 if (aMode) { var m = aMode; stopAudio(); toggleAudio(m); }
}

function stopAudio() {
 clearInterval(aInt); aInt = null; aMode = null;
 var p1 = document.getElementById("btn-play"), p2 = document.getElementById("btn-drum"), p3 = document.getElementById("btn-met");
 if (p1) p1.textContent = "▶ Basse+Batterie";
 if (p2) p2.textContent = "🥁 Batterie";
 if (p3) p3.textContent = "⏱ Métro";
}

function playSingleNote(t, midi, dur) {
 var freq = 440 * Math.pow(2, (midi - 69) / 12);
 var osc = aCtx.createOscillator(), flt = aCtx.createBiquadFilter(), g = aCtx.createGain();
 osc.type = 'triangle'; osc.frequency.value = freq;
 flt.type = 'lowpass'; flt.frequency.setValueAtTime(1800, t); flt.frequency.exponentialRampToValueAtTime(500, t + dur);
 g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.22, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
 osc.connect(flt); flt.connect(g); g.connect(aCtx.destination);
 osc.start(t); osc.stop(t + dur + 0.02);
}

function playScaleAudio(rootNote, modeKey) {
 initACtx();
 var kd = buildDynamicKey(rootNote, modeKey, 'int');
 var rIdx = NOTES.indexOf(norm(rootNote));
 var mObj = MODES[modeKey] || MODES.ionian;
 var baseMidi = 48 + rIdx; // Octave 3 (C3 = 48)
 var now = aCtx.currentTime;
 for (var i = 0; i <= mObj.intervals.length; i++) {
   var iv = (i < mObj.intervals.length) ? mObj.intervals[i] : 12;
   playSingleNote(now + i * 0.32, baseMidi + iv, 0.30);
 }
}

function playNoise(t, dur, freq, type, vol) {
 var bufSize = Math.floor(aCtx.sampleRate * dur), buf = aCtx.createBuffer(1, bufSize, aCtx.sampleRate), data = buf.getChannelData(0);
 for (var i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
 var src = aCtx.createBufferSource(), flt = aCtx.createBiquadFilter(), g = aCtx.createGain();
 src.buffer = buf; flt.type = type; flt.frequency.value = freq;
 g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
 src.connect(flt); flt.connect(g); g.connect(aCtx.destination); src.start(t); src.stop(t + dur);
}

function playElectricBass(t, freq, dur) {
 var sub = aCtx.createOscillator(), body = aCtx.createOscillator(), flt = aCtx.createBiquadFilter(), g = aCtx.createGain();
 sub.type = 'sine'; sub.frequency.value = freq; body.type = 'triangle'; body.frequency.value = freq;
 flt.type = 'lowpass'; flt.frequency.setValueAtTime(480, t); flt.frequency.exponentialRampToValueAtTime(140, t + 0.14);
 g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.38, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
 sub.connect(flt); body.connect(flt); flt.connect(g); g.connect(aCtx.destination);
 sub.start(t); body.start(t); sub.stop(t + dur); body.stop(t + dur);
}

function playGuitarChord(t, shape, dur, groove) {
 if (!shape) return;
 var p = shape.split("-"), notes = [];
 for (var s = 0; s < 6; s++) {
   var v = parseInt(p[s], 10);
   if (!isNaN(v)) {
     var midi = 40 + (s === 0 ? 0 : (s === 1 ? 5 : (s === 2 ? 10 : (s === 3 ? 15 : (s === 4 ? 19 : 24))))) + v;
     notes.push(440 * Math.pow(2, (midi - 69) / 12));
   }
 }
 var strum = (groove === 'bossa' || groove === 'jazz') ? 0.025 : 0.012;
 for (var i = 0; i < notes.length; i++) {
   var st = t + i * strum, osc = aCtx.createOscillator(), flt = aCtx.createBiquadFilter(), g = aCtx.createGain();
   osc.type = (groove === 'funk' || groove === 'rock') ? 'sawtooth' : 'triangle';
   osc.frequency.value = notes[i]; flt.type = 'lowpass';
   flt.frequency.setValueAtTime(groove === 'bossa' ? 1100 : 2200, st);
   flt.frequency.exponentialRampToValueAtTime(450, st + dur);
   g.gain.setValueAtTime(0.001, st); g.gain.linearRampToValueAtTime(0.055, st + 0.012);
   g.gain.exponentialRampToValueAtTime(0.0008, st + dur);
   osc.connect(flt); flt.connect(g); g.connect(aCtx.destination); osc.start(st); osc.stop(st + dur + 0.02);
 }
}

function toggleAudio(mode) {
 initACtx(); if (aMode === mode) { stopAudio(); return; } stopAudio(); aMode = mode; step = 0;
 if (mode === 'band') document.getElementById("btn-play").textContent = "⏹ Stop";
 if (mode === 'drum') document.getElementById("btn-drum").textContent = "⏹ Stop";
 if (mode === 'met') document.getElementById("btn-met").textContent = "⏹ Stop";
 var stEl = document.getElementById('styleSelect'), pat = (stEl && PATS[stEl.value]) ? PATS[stEl.value] : { groove: 'rock' }, grv = pat.groove || 'rock';
 var KICK = { rock:'10001000', blues:'10010000', funk:'10010100', bossa:'10011001', reggae:'00001000', jazz:'10001000' };
 var SNARE= { rock:'00100010', blues:'00100010', funk:'00100010', bossa:'01001010', reggae:'00001000', jazz:'00000010' };
 var HAT  = { rock:'10101010', blues:'10110110', funk:'11101110', bossa:'10101010', reggae:'01010101', jazz:'10111011' };
 var BASS = { rock:'10001000', blues:'10010010', funk:'10100100', bossa:'10011001', reggae:'00100100', jazz:'10101010' };
 var GTR  = { rock:'10010010', blues:'10010010', funk:'01010110', bossa:'10100101', reggae:'00100010', jazz:'10010000' };
 var BMULT= { rock:[1,1], blues:[1,1.25,1.5], funk:[1,2,1.5], bossa:[1,1.5,1,0.75], reggae:[1,1.5], jazz:[1,1.25,1.5,1.75] };

 aInt = setInterval(function() {
   var t = aCtx.currentTime, s8 = step % 8, barIdx = Math.floor(step / 8);
   if (mode === 'met') {
     if (s8 % 2 === 0) {
       var o = aCtx.createOscillator(), g = aCtx.createGain();
       o.frequency.value = (s8 === 0) ? 880 : 440;
       g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
       o.connect(g); g.connect(aCtx.destination); o.start(t); o.stop(t + 0.05);
     }
   } else {
     if (HAT[grv].charAt(s8) === '1') playNoise(t, grv === 'jazz' ? 0.08 : 0.03, grv === 'jazz' ? 4500 : 7500, 'highpass', (s8 % 2 === 0) ? 0.06 : 0.03);
     if (KICK[grv].charAt(s8) === '1') {
       var k = aCtx.createOscillator(), kg = aCtx.createGain();
       k.frequency.setValueAtTime(grv === 'reggae' ? 105 : 130, t); k.frequency.exponentialRampToValueAtTime(38, t + 0.14);
       kg.gain.setValueAtTime(0.42, t); kg.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
       k.connect(kg); kg.connect(aCtx.destination); k.start(t); k.stop(t + 0.15);
     }
     if (SNARE[grv].charAt(s8) === '1') playNoise(t, grv === 'bossa' ? 0.04 : 0.11, grv === 'bossa' ? 2000 : 1100, 'bandpass', grv === 'bossa' ? 0.14 : 0.20);
     if (mode === 'band') {
       if (BASS[grv].charAt(s8) === '1') {
         var rn = curProgRoots[barIdx % curProgRoots.length] || "C";
         var mults = BMULT[grv], f = (BASS_FREQ[rn] || 65.41) * mults[step % mults.length];
         playElectricBass(t, f, (60 / bpm) * 0.85);
       }
       if (GTR[grv].charAt(s8) === '1' && curProgChords.length > 0) {
         var ch = curProgChords[barIdx % curProgChords.length];
         var gDur = (grv === 'funk' || grv === 'reggae') ? (60 / bpm) * 0.35 : (60 / bpm) * 1.1;
         playGuitarChord(t, ch.f, gDur, grv);
       }
     }
   }
   step++;
 }, (60 / bpm) * 250);
}

/* --- 11. ENCYCLOPÉDIE EXHAUSTIVE (CAGED + HARMONISATION + AUDIO) --- */
function initEncyclopedia() {
 var nav = document.querySelector(".nav") || document.querySelector("nav");
 if (nav && !document.getElementById("nav-enc-btn")) {
   var btn = document.createElement("button");
   btn.type = "button"; btn.id = "nav-enc-btn"; btn.className = "nav-btn";
   btn.textContent = "📖 Encyclopédie";
   btn.setAttribute("onclick", "goTab('enc', this)");
   nav.appendChild(btn);
 }
 var main = document.getElementById("p-fav") ? document.getElementById("p-fav").parentNode : document.body;
 if (!document.getElementById("p-enc")) {
   var sec = document.createElement("div"); sec.id = "p-enc"; sec.className = "panel";
   var ks = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'], kOpt = '';
   for (var i = 0; i < ks.length; i++) kOpt += '<option value="'+ks[i]+'">'+ks[i]+'</option>';
   var qs = ['','m','5','6','m6','6/9','m6/9','maj7','m7','7','mMaj7','maj9','m9','9','7#9','7b9','7#5','7b5','7alt','7#11','maj7#11','11','m11','13','13b9','m13','sus2','sus4','7sus4','add9','madd9','m7b5','dim','dim7','aug','maj7#5'], qOpt = '';
   for (var j = 0; j < qs.length; j++) qOpt += '<option value="'+qs[j]+'">'+(qs[j] || 'Majeur (Triade)')+'</option>';
   var mKeys = Object.keys(MODES), mOpt = '';
   for (var m = 0; m < mKeys.length; m++) mOpt += '<option value="'+mKeys[m]+'">'+MODES[mKeys[m]].label+'</option>';
   sec.innerHTML = '<div class="card"><h2>📖 Encyclopédie Exhaustive CAGED & Harmonisation</h2><div class="ctrl-row"><select id="enc-root" onchange="renderEnc()">'+kOpt+'</select><select id="enc-qual" onchange="renderEnc()">'+qOpt+'</select><select id="enc-mode" onchange="renderEnc()">'+mOpt+'</select></div><div id="enc-out"></div></div>';
   main.appendChild(sec);
 }
 renderEnc();
}

function renderEnc() {
 var r = document.getElementById("enc-root").value;
 var q = document.getElementById("enc-qual").value;
 var m = document.getElementById("enc-mode").value;

 var shapes = [
   { lbl: "Ouvert (Open)", f: getVariedChordShape(r, q, -1) },
   { lbl: "Forme C (CAGED)", f: getVariedChordShape(r, q, 3) },
   { lbl: "Forme A (CAGED)", f: getVariedChordShape(r, q, 0) },
   { lbl: "Forme G (CAGED)", f: getVariedChordShape(r, q, 4) },
   { lbl: "Forme E (CAGED)", f: getVariedChordShape(r, q, 1) },
   { lbl: "Forme D (CAGED)", f: getVariedChordShape(r, q, 2) }
 ];

 // Déduplication des formes identiques
 var uniqueShapes = [], seenF = {};
 for (var i = 0; i < shapes.length; i++) {
   if (!seenF[shapes[i].f]) { seenF[shapes[i].f] = true; uniqueShapes.push(shapes[i]); }
 }

 var an = anatomy(r + q), kd = buildDynamicKey(r, m, 'int');
 var h = '<div style="margin:10px 0;">';
 h += '<button type="button" class="btn" onclick="initACtx();playGuitarChord(aCtx.currentTime,''+uniqueShapes[0].f+'',1.5,'bossa')">🔊 Écouter l'Accord ('+r+q+')</button> ';
 h += '<button type="button" class="btn btn-sec" onclick="playScaleAudio(''+r+'',''+m+'')">🎵 Écouter la Gamme ('+r+' '+kd.modeLabel+')</button>';
 h += '</div>';

 h += '<h3>Positions CAGED sur le Manche ('+r+q+')</h3><div>';
 for (var u = 0; u < uniqueShapes.length; u++) {
   h += '<div class="chord-box"><small>'+uniqueShapes[u].lbl+'</small>'+buildChordDiagram(r+q, uniqueShapes[u].f)+'<div style="font-size:11px;">'+uniqueShapes[u].f+'</div></div>';
 }
 h += '</div>';
 h += '<p style="font-size:13px;"><strong>Anatomie de l'accord :</strong> Fondamentale (R): '+an.R+' | Tierce (3): '+an.T+' | Quinte (5): '+an.Q+' | Septième (7): '+an.S+'</p>';

 // Harmonisation complète du mode (Degrés I à VII)
 h += '<h3>Accords Diatoniques du Mode ('+r+' '+kd.modeLabel+')</h3><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">';
 var romans = ["I", "II", "III", "IV", "V", "VI", "VII"];
 for (var d = 1; d <= 7; d++) {
   if (kd.ch[String(d)]) {
     var chObj = kd.ch[String(d)];
     h += '<button type="button" class="btn btn-sec" style="font-size:12px;padding:6px 10px;" onclick="initACtx();playGuitarChord(aCtx.currentTime,''+chObj.f+'',1.2,'rock')"><strong>'+romans[d-1]+'</strong> : '+chObj.n+' 🔊</button>';
   }
 }
 h += '</div>';

 h += buildFretboard('Carte du Manche : ' + r + ' ' + kd.modeLabel, kd.scaleNotes, r);
 document.getElementById("enc-out").innerHTML = h;
}

/* --- 12. MODULE LUDIQUE : OREILLE MUSICALE & QUIZ MANCHE --- */
function initQuizModule() {
 var nav = document.querySelector(".nav") || document.querySelector("nav");
 if (nav && !document.getElementById("nav-quiz-btn")) {
   var btn = document.createElement("button");
   btn.type = "button"; btn.id = "nav-quiz-btn"; btn.className = "nav-btn";
   btn.textContent = "🎯 Défis & Oreille";
   btn.setAttribute("onclick", "goTab('quiz', this)");
   nav.appendChild(btn);
 }
 var main = document.getElementById("p-fav") ? document.getElementById("p-fav").parentNode : document.body;
 if (!document.getElementById("p-quiz")) {
   var sec = document.createElement("div"); sec.id = "p-quiz"; sec.className = "panel";
   sec.innerHTML = '<div class="card"><h2>🎯 Entraînement Ludique : Oreille & Lecture de Manche</h2><div style="margin-bottom:10px;"><span class="badge" id="qz-score">Score : 0</span><span class="badge" id="qz-streak">Série : 0 🔥</span><span class="badge" id="qz-best">Record : '+quizState.best+' 🏆</span></div><div class="ctrl-row"><button type="button" class="btn" onclick="startEarQuestion()">👂 Défi Oreille (Accords)</button> <button type="button" class="btn btn-sec" onclick="startFretboardQuestion()">🎸 Défi Manche (Notes)</button></div><div id="quiz-area" style="margin-top:14px;"></div></div>';
   main.appendChild(sec);
 }
 startEarQuestion();
}

function startEarQuestion() {
 quizState.currentType = "ear";
 var pool = [
   { q: "", lbl: "Majeur (Triade)" }, { q: "m", lbl: "Mineur (Triade)" },
   { q: "7", lbl: "Dominante 7" }, { q: "maj7", lbl: "Majeur 7" },
   { q: "m7", lbl: "Mineur 7" }, { q: "dim7", lbl: "Diminué 7" }
 ];
 var root = pickRandom(["C","D","E","G","A"]);
 var target = pickRandom(pool);
 var shape = getVariedChordShape(root, target.q, 0);
 quizState.currentAnswer = target.lbl;
 quizState.currentData = shape;

 var h = '<p><strong>Écoutez l'accord mystère</strong> (tonique '+root+') et identifiez sa nature :</p>';
 h += '<button type="button" class="btn btn-rand" onclick="initACtx();playGuitarChord(aCtx.currentTime,''+shape+'',1.6,'bossa')">🔊 Réécouter l'Accord</button><div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:8px;">';
 for (var i = 0; i < pool.length; i++) {
   h += '<button type="button" class="btn btn-sec" onclick="checkQuizAnswer(''+pool[i].lbl+'')">'+pool[i].lbl+'</button>';
 }
 h += '</div><div id="quiz-feedback" style="margin-top:10px;font-weight:bold;"></div>';
 document.getElementById("quiz-area").innerHTML = h;
}

function startFretboardQuestion() {
 quizState.currentType = "fret";
 var strIdx = Math.floor(Math.random() * 6); // 0=e ... 5=E
 var fret = Math.floor(Math.random() * 12) + 1;
 var sNames = ["Corde 1 (e aigu)", "Corde 2 (B)", "Corde 3 (G)", "Corde 4 (D)", "Corde 5 (A)", "Corde 6 (E grave)"];
 var targetNote = NOTES[(OPEN_STR[strIdx] + fret) % 12];
 quizState.currentAnswer = targetNote;

 var h = '<p><strong>Quelle note se trouve sur :</strong> <span style="color:#38bdf8;font-size:16px;">'+sNames[strIdx]+' — Case '+fret+'</span> ?</p>';
 h += '<div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:6px;">';
 for (var i = 0; i < NOTES.length; i++) {
   h += '<button type="button" class="btn btn-sec" onclick="checkQuizAnswer(''+NOTES[i]+'')">'+NOTES[i]+'</button>';
 }
 h += '</div><div id="quiz-feedback" style="margin-top:10px;font-weight:bold;"></div>';
 document.getElementById("quiz-area").innerHTML = h;
}

function checkQuizAnswer(ans) {
 var fb = document.getElementById("quiz-feedback");
 if (ans === quizState.currentAnswer) {
   quizState.score += 10; quizState.streak += 1;
   if (quizState.streak > quizState.best) {
     quizState.best = quizState.streak;
     try { localStorage.setItem("glab_stats", JSON.stringify({ best: quizState.best })); } catch(e) {}
   }
   fb.style.color = "#10b981";
   fb.textContent = "✓ Bravo ! C'était bien " + quizState.currentAnswer + ".";
 } else {
   quizState.streak = 0;
   fb.style.color = "#ef4444";
   fb.textContent = "✗ Raté ! La bonne réponse était : " + quizState.currentAnswer + ".";
 }
 document.getElementById("qz-score").textContent = "Score : " + quizState.score;
 document.getElementById("qz-streak").textContent = "Série : " + quizState.streak + " 🔥";
 document.getElementById("qz-best").textContent = "Record : " + quizState.best + " 🏆";
}

/* --- 13. ACCORDEUR CHROMATIQUE, FAVORIS & INITIALISATION UI --- */
function toggleScroll() {
 var btn = document.getElementById("btn-scr");
 if (sInt) { clearInterval(sInt); sInt = null; btn.textContent = "⬇ Défil."; return; }
 btn.textContent = "⏸ Stop"; sInt = setInterval(function() { window.scrollBy(0, 1); }, 45);
}
function playRef(freq) { initACtx(); stopRef(); refOsc = aCtx.createOscillator(); var g = aCtx.createGain(); refOsc.frequency.value = freq; g.gain.value = 0.15; refOsc.connect(g); g.connect(aCtx.destination); refOsc.start(); }
function stopRef() { if (refOsc) { try { refOsc.stop(); } catch(e) {} refOsc = null; } }

function initTunerUI() {
 var ui = document.getElementById("tun-ui");
 if (!ui) return;
 var ns = [{n:"E2 (6e)",f:82.41},{n:"A2 (5e)",f:110},{n:"D3 (4e)",f:146.83},{n:"G3 (3e)",f:196},{n:"B3 (2e)",f:246.94},{n:"E4 (1re)",f:329.63},{n:"La 440 Hz",f:440}];
 var h = '<div style="text-align:center;padding:12px;background:#0f172a;border-radius:10px;border:1px solid #334155;margin-bottom:12px;"><button type="button" class="btn" onclick="startMicTuner()">🎙 Activer Accordeur Micro</button><div id="tun-note" style="font-size:36px;font-weight:bold;color:#38bdf8;margin:8px 0;">--</div><div style="position:relative;height:18px;background:#1e293b;border-radius:9px;border:1px solid #475569;margin:8px auto;max-width:320px;"><div style="position:absolute;left:50%;top:0;bottom:0;width:2px;background:#10b981;"></div><div id="tun-pin" style="position:absolute;left:50%;top:2px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#f59e0b;transition:left 0.08s;"></div></div><div id="tun-cents" style="font-size:12px;color:#94a3b8;">Jouez une corde à vide près du micro</div></div>';
 for (var i = 0; i < ns.length; i++) h += '<button type="button" class="btn btn-sec" style="margin:3px;" onclick="playRef('+ns[i].f+')">'+ns[i].n+'</button>';
 h += '<button type="button" class="btn btn-del" style="margin:3px;" onclick="stopRef()">⏹ Stop</button>';
 ui.innerHTML = h;
}

function startMicTuner() {
 initACtx();
 if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { alert("Micro non supporté sur ce navigateur."); return; }
 navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream) {
   var src = aCtx.createMediaStreamSource(stream), an = aCtx.createAnalyser(); an.fftSize = 2048; src.connect(an); var buf = new Float32Array(an.fftSize);
   function loop() {
     an.getFloatTimeDomainData(buf); var rms = 0; for (var i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
     if (Math.sqrt(rms / buf.length) > 0.015) {
       var bestO = -1, bestC = 0;
       for (var o = 60; o < 600; o++) { var corr = 0; for (var j = 0; j < 700; j++) corr += buf[j] * buf[j + o]; if (corr > bestC) { bestC = corr; bestO = o; } }
       if (bestO > 0) {
         var freq = aCtx.sampleRate / bestO, midi = Math.round(12 * (Math.log(freq / 440) / Math.LN2)) + 69, exact = 440 * Math.pow(2, (midi - 69) / 12), cents = Math.round(1200 * Math.log(freq / exact) / Math.LN2);
         var nName = NOTES[((midi % 12) + 12) % 12], pin = document.getElementById("tun-pin"), nEl = document.getElementById("tun-note");
         nEl.textContent = nName; pin.style.left = Math.max(5, Math.min(95, 50 + cents)) + "%"; var ok = Math.abs(cents) <= 5;
         pin.style.background = ok ? "#10b981" : "#f59e0b"; nEl.style.color = ok ? "#10b981" : "#38bdf8";
         document.getElementById("tun-cents").textContent = (ok ? "✓ Accordé ! (" : (cents > 0 ? "Trop haut +" : "Trop bas ")) + cents + " cents)";
       }
     }
     tunAnim = requestAnimationFrame(loop);
   }
   loop();
 }).catch(function() { alert("Autorisez l'accès au micro dans votre navigateur."); });
}

function saveFav() { if (!curItem) return; favs.unshift(curItem); try { localStorage.setItem("glab_f", JSON.stringify(favs)); } catch(e) {} renderFavs(); alert("Sauvegardé !"); }
function delFav(i) { favs.splice(i,1); try { localStorage.setItem("glab_f", JSON.stringify(favs)); } catch(e) {} renderFavs(); }
function renderFavs() {
 var fn = document.getElementById("fav-n"); if (fn) fn.textContent = favs.length;
 var fl = document.getElementById("fav-list"); if (!fl) return;
 var h = "";
 for (var i = 0; i < favs.length; i++) {
   var f = favs[i];
   h += '<div class="card"><span class="badge">'+f.meta+'</span><h2>'+f.title+'</h2><div class="tab">'+f.tab+'</div><p style="font-size:13px;">'+f.tip+'</p><button type="button" class="btn btn-del no-print" onclick="delFav('+i+')">🗑️ Supprimer</button></div>';
 }
 fl.innerHTML = h || '<div class="card"><p>Aucun favori enregistré.</p></div>';
}

function buildAllUI() {
 var ks = ['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'], kOpt = '';
 for (var i = 0; i < ks.length; i++) kOpt += '<option value="' + ks[i] + '">' + ks[i] + '</option>';

 var pBox = document.getElementById('prog-controls');
 if (pBox) {
   pBox.innerHTML = '<label>Guitare</label><div class="ctrl-row"><select id="instSelect" onchange="updateGuitarTip()"><option value="strat">Fender Stratocaster</option><option value="lespaul">Gibson Les Paul</option><option value="acoustic">Acoustique Folk</option><option value="nylon">Guitare Nylon</option></select><button type="button" class="lock-btn" id="lock-inst" onclick="toggleLock(this.id.slice(5))">🔓</button></div><label>Niveau</label><div class="ctrl-row"><select id="lvlSelect"><option value="deb">Débutant</option><option value="int">Intermédiaire</option><option value="adv">Avancé</option></select><button type="button" class="lock-btn" id="lock-lvl" onclick="toggleLock(this.id.slice(5))">🔓</button></div><label>Tonalité & Mode</label><div class="ctrl-row"><select id="keySelect">' + kOpt + '</select><select id="modeSelect"><option value="auto">Mode du Style (Auto)</option><option value="major">Majeur</option><option value="minor">Mineur</option><option value="blues">Blues</option><option value="modal">Modal</option></select><button type="button" class="lock-btn" id="lock-key" onclick="toggleLock(this.id.slice(5))">🔓</button></div><label>Style & Référence</label><div class="ctrl-row"><select id="styleSelect"></select><button type="button" class="lock-btn" id="lock-style" onclick="toggleLock(this.id.slice(5))">🔓</button></div><div id="guitarTipBox" class="tone-tip"></div><label>Mesures</label><select id="pg-bars"><option value="4">4 mesures</option><option value="8" selected>8 mesures</option><option value="12">12 mesures</option><option value="16">16 mesures</option></select><div style="margin-top:12px;"><button type="button" class="btn" onclick="genProg(false)">✨ Générer</button> <button type="button" class="btn btn-rand" onclick="genProg(true)">🎲 Aléatoire</button> <button type="button" class="btn btn-sec" onclick="saveFav()">⭐ Sauvegarder</button> <button type="button" class="btn btn-sec" onclick="window.print()">🖨 Imprimer</button></div>';
 }
 var eBox = document.getElementById('exo-controls');
 if (eBox) {
   var ths = ["Fingerpicking","Hybrid Picking","Bends & Vibrato","Double-Stops","Harmoniques","Voicings & Slap","Legato & Tapping","Sweep & Arpèges","Cocottes & Funk 16e","Octaves & Jazz","Aller-Retour (Alternate)","Slide & Open Tuning"], tOpt = '';
   for (var j = 0; j < ths.length; j++) tOpt += '<option value="' + ths[j] + '">' + ths[j] + '</option>';
   eBox.innerHTML = '<label>Instrument & Tonalité</label><div class="ctrl-row"><select id="ex-inst"><option value="Stratocaster">Fender Stratocaster</option><option value="Les Paul">Gibson Les Paul</option><option value="Acoustique">Acoustique Folk</option></select><select id="ex-key">' + kOpt + '</select></div><label>Niveau</label><select id="ex-lvl"><option value="Débutant">Débutant</option><option value="Intermédiaire">Intermédiaire</option><option value="Avancé">Avancé</option></select><label>Thème Technique (36 études)</label><select id="ex-theme">' + tOpt + '</select><div style="margin-top:12px;"><button type="button" class="btn" onclick="genExo(false)">✨ Générer</button> <button type="button" class="btn btn-rand" onclick="genExo(true)">🎲 Aléatoire</button> <button type="button" class="btn btn-sec" onclick="saveFav()">⭐ Sauvegarder</button> <button type="button" class="btn btn-sec" onclick="window.print()">🖨 Imprimer</button></div>';
 }
 var sel = document.getElementById('styleSelect');
 if (sel) {
   var keys = Object.keys(PATS);
   for (var k = 0; k < keys.length; k++) {
     var key = keys[k], opt = document.createElement('option');
     opt.value = key; opt.textContent = (k + 1) + '. ' + PATS[key].name; sel.appendChild(opt);
   }
   updateGuitarTip();
 }
}

var lastW = window.innerWidth;
window.onresize = function() {
 if (window.innerWidth === lastW) return;
 lastW = window.innerWidth;
 if (lastProgState && document.getElementById("p-prog").className.indexOf("active") !== -1) {
   var tabEl = document.querySelector("#prog-res .tab");
   if (tabEl) tabEl.textContent = buildFullWidthTab(lastProgState.chObjs, lastProgState.lvlLabel, lastProgState.groove);
 }
};

buildAllUI();
initEncyclopedia();
initQuizModule();
initTunerUI();
renderFavs();
genProg(false);
genExo(false);

window.onerror = function(msg, url, line) { alert("Erreur app.js ligne " + line + " : " + msg); };
var LOCKS = { inst: false, lvl: false, key: false, style: false };
var curItem = null, curProgRoots = new Array("C","G","A","F"), curProgChords = new Array(), favs = new Array();
var lastProgState = null, progBpm = 90, exoBpm = 85;
try { favs = JSON.parse(localStorage.getItem("glab_f") || "[]"); } catch(e) {}
function pickRandom(arr) { return arr.slice(Math.floor(Math.random() * arr.length)).shift(); }
function goTab(id, el) {
  var p = document.getElementsByClassName("panel");
  for (var i = 0; i < p.length; i++) p.item(i).className = "panel";
  var target = document.getElementById("p-" + id);
  if (target) target.className = "panel active";
  var b = document.getElementsByClassName("nav-btn");
  for (var j = 0; j < b.length; j++) b.item(j).className = "nav-btn";
  if (!aMode) { bpm = (id === 'exo') ? exoBpm : progBpm; document.getElementById("bpm-lbl").textContent = bpm + " BPM"; }
  if (el) el.className = "nav-btn active";
}
function toggleLock(part) {
  LOCKS[part] = !LOCKS[part];
  var btn = document.getElementById('lock-' + part);
  if (btn) { btn.textContent = LOCKS[part] ? '🔒' : '🔓'; btn.className = LOCKS[part] ? 'lock-btn locked' : 'lock-btn'; }
}
function updateGuitarTip() {
  var inst = document.getElementById('instSelect').value, box = document.getElementById('guitarTipBox');
  if (box && GUITARS[inst]) box.textContent = '🎸 ' + GUITARS[inst].tip;
}
function norm(n) { return n.replace("Bb","A#").replace("Ab","G#").replace("Eb","D#").replace("Db","C#").replace("Gb","F#"); }
function anatomy(name) {
  var base = name.split("/").shift();
  var r = base.match(/^[A-G][#b]?/).toString();
  var min = (base.indexOf("m") !== -1 && base.indexOf("maj") === -1);
  var idx = NOTES.indexOf(norm(r)); if (idx < 0) idx = 0;
  return {R:r, T:NOTES.slice((idx+(min?3:4))%12).shift(), Q:NOTES.slice((idx+7)%12).shift(), S:NOTES.slice((idx+(base.indexOf("maj")!==-1?11:10))%12).shift()};
}
function getVariedChordShape(rootNote, qual, altPos) {
  var cleanQual = qual.split("/").shift();
  var rIdx = NOTES.indexOf(norm(rootNote)); if (rIdx < 0) rIdx = 0;
  var rE = (rIdx - 4 + 12) % 12, rA = (rIdx - 9 + 12) % 12, rD = (rIdx - 2 + 12) % 12;
  var a = rA || 12, e = rE || 12, d = rD || 12;
  var SHAPES_A = {
    '':'x-'+a+'-'+(a+2)+'-'+(a+2)+'-'+(a+2)+'-'+a, 'm':'x-'+a+'-'+(a+2)+'-'+(a+2)+'-'+(a+1)+'-'+a,
    '5':'x-'+a+'-'+(a+2)+'-'+(a+2)+'-x-x', '6':'x-'+a+'-'+(a+2)+'-'+(a+2)+'-'+(a+2)+'-'+(a+2),
    'm6':'x-'+a+'-'+(a+2)+'-'+(a+2)+'-'+(a+1)+'-'+(a+2), '6/9':'x-'+a+'-'+(a-1)+'-'+(a-1)+'-'+a+'-'+a,
    'm6/9':'x-'+a+'-'+(a-2)+'-'+(a-1)+'-'+a+'-'+a, 'maj7':'x-'+a+'-'+(a+2)+'-'+(a+1)+'-'+(a+2)+'-'+a,
    'm7':'x-'+a+'-'+(a+2)+'-'+a+'-'+(a+1)+'-'+a, '7':'x-'+a+'-'+(a+2)+'-'+a+'-'+(a+2)+'-'+a,
    'mMaj7':'x-'+a+'-'+(a+2)+'-'+(a+1)+'-'+(a+1)+'-'+a, 'maj9':'x-'+a+'-'+(a-1)+'-'+(a+1)+'-'+a+'-x',
    'm9':'x-'+a+'-'+(a-2)+'-'+a+'-'+a+'-x', '9':'x-'+a+'-'+(a-1)+'-'+a+'-'+a+'-x',
    '7#9':'x-'+a+'-'+(a-1)+'-'+a+'-'+(a+1)+'-x', '7b9':'x-'+a+'-'+(a-1)+'-'+a+'-'+(a-1)+'-x',
    '7#5':'x-'+a+'-'+(a-1)+'-'+a+'-'+(a+1)+'-x', '7b5':'x-'+a+'-'+(a-1)+'-'+a+'-'+(a-2)+'-x',
    '7#11':'x-'+a+'-'+(a+1)+'-'+a+'-'+(a+2)+'-'+(a+2), 'maj7#11':'x-'+a+'-'+(a+2)+'-'+(a+1)+'-'+(a+2)+'-'+(a+2),
    '11':'x-'+a+'-'+a+'-'+a+'-'+a+'-'+a, 'm11':'x-'+a+'-'+a+'-'+a+'-'+(a+1)+'-'+a,
    '13':'x-'+a+'-'+(a-1)+'-'+a+'-'+(a+2)+'-x', '13b9':'x-'+a+'-'+(a-1)+'-'+a+'-'+(a-1)+'-'+(a+2),
    'm13':'x-'+a+'-'+a+'-'+a+'-'+(a+1)+'-'+(a+2), 'sus2':'x-'+a+'-'+(a+2)+'-'+(a+2)+'-'+a+'-'+a,
    'sus4':'x-'+a+'-'+(a+2)+'-'+(a+2)+'-'+(a+3)+'-'+a, '7sus4':'x-'+a+'-'+(a+2)+'-'+a+'-'+(a+3)+'-'+a,
    'add9':'x-'+a+'-'+(a+2)+'-'+(a+4)+'-'+(a+2)+'-'+a, 'madd9':'x-'+a+'-'+(a+2)+'-'+(a+4)+'-'+(a+1)+'-'+a,
    'm7b5':'x-'+a+'-'+(a+1)+'-'+a+'-'+(a+1)+'-x', 'dim':'x-'+a+'-'+(a+1)+'-'+(a-1)+'-'+(a+1)+'-x',
    'dim7':'x-'+a+'-'+(a+1)+'-'+(a-1)+'-'+(a+1)+'-x', 'aug':'x-'+a+'-'+(a+3)+'-'+(a+2)+'-'+(a+2)+'-x',
    'maj7#5':'x-'+a+'-'+(a+3)+'-'+(a+1)+'-'+(a+2)+'-x'
  };
  var SHAPES_E = {
    '':e+'-'+(e+2)+'-'+(e+2)+'-'+(e+1)+'-'+e+'-'+e, 'm':e+'-'+(e+2)+'-'+(e+2)+'-'+e+'-'+e+'-'+e,
    '5':e+'-'+(e+2)+'-'+(e+2)+'-x-x-x', 'maj7':e+'-x-'+(e+1)+'-'+(e+1)+'-'+e+'-x',
    'm7':e+'-x-'+e+'-'+e+'-'+e+'-x', '7':e+'-x-'+e+'-'+(e+1)+'-'+e+'-x',
    '13':e+'-x-'+e+'-'+(e+1)+'-'+(e+2)+'-x', '7#11':e+'-x-'+e+'-'+(e+1)+'-'+(e-1)+'-x',
    'sus4':e+'-'+(e+2)+'-'+(e+2)+'-'+(e+2)+'-'+e+'-'+e, '7sus4':e+'-x-'+e+'-'+(e+2)+'-'+e+'-x'
  };
  if (qual.indexOf("/") !== -1) {
    var bassN = qual.split("/").pop(), bIdx = NOTES.indexOf(norm(bassN));
    var bE = (bIdx - 4 + 12) % 12 || 12;
    return bE + '-x-' + (a + 2) + '-' + (a + 1) + '-' + a + '-x';
  }
  if (altPos === 2 && d <= 8) {
    if (cleanQual === 'maj7' || cleanQual === 'maj9') return 'x-x-'+d+'-'+(d+2)+'-'+(d+2)+'-'+(d+2);
    if (cleanQual === 'm7' || cleanQual === 'm9') return 'x-x-'+d+'-'+(d+2)+'-'+(d+1)+'-'+(d+1);
    if (cleanQual === '7' || cleanQual === '9') return 'x-x-'+d+'-'+(d+2)+'-'+(d+1)+'-'+(d+2);
  }
  var useE = (altPos === 1) ? (rE <= 7) : (rE <= 4);
  if (useE && SHAPES_E[cleanQual]) return SHAPES_E[cleanQual];
  return SHAPES_A[cleanQual] || SHAPES_A[''];
}
function buildDynamicKey(kName, modeKey, lvlVal) {
  var kObj = KEYS[kName] || KEYS.C, mObj = MODES[modeKey] || MODES.ionian;
  var scaleArr = kObj.flat ? NOTES_FLAT : NOTES_SHARP, rIdx = kObj.idx, scaleNotes = new Array();
  for (var i = 0; i < mObj.intervals.length; i++) {
    var iv = mObj.intervals.slice(i, i + 1).pop();
    scaleNotes.push(scaleArr.slice((rIdx + iv) % 12).shift());
  }
  var pool = (lvlVal === 'deb') ? mObj.triads : ((lvlVal === 'adv') ? mObj.rich : mObj.chords);
  var chMap = {};
  for (var d = 1; d <= 7; d++) {
    var idx = (d - 1) % scaleNotes.length, rn = scaleNotes.slice(idx).shift(), q = pool.slice(idx).shift();
    if (lvlVal === 'adv' && d === 4 && Math.random() > 0.5) q = 'sus2';
    if (lvlVal === 'adv' && d === 5 && Math.random() > 0.5) q = 'sus4';
    chMap[String(d)] = { n: rn + q, f: getVariedChordShape(rn, q, 0) };
  }
  var blues = new Array(0,3,5,6,7,10).map(function(s){ return scaleArr.slice((rIdx+s)%12).shift(); });
  return { r: kName, ch: chMap, blues: blues, modeLabel: mObj.label, scaleNotes: scaleNotes };
}
function buildFullWidthTab(chords, lvl, groove) {
  var w = window.innerWidth || 768, perRow = (w >= 680) ? 4 : 2;
  var charsPerBar = Math.max(14, Math.floor(((w - 65) / 7.8 - perRow - 2) / perRow)), dash = "";
  for (var d = 0; d < charsPerBar; d++) dash += "-";
  var strNames = new Array("e|","B|","G|","D|","A|","E|"), blocks = new Array(), grv = groove || 'rock';
  for (var i = 0; i < chords.length; i++) {
    var c = chords.slice(i).shift(), p = c.f.split("-");
    var e6 = p.slice(0,1).pop(), a5 = p.slice(1,2).pop(), d4 = p.slice(2,3).pop(), g3 = p.slice(3,4).pop(), b2 = p.slice(4,5).pop(), e1 = p.slice(5,6).pop();
    var bStr = (e6 !== "x") ? 5 : 4, bVal = (e6 !== "x") ? e6 : a5;
    var altStr = (bStr === 5 && a5 !== "x") ? 4 : 3, altVal = (bStr === 5 && a5 !== "x") ? a5 : d4;
    var col = new Array(dash, dash, dash, dash, dash, dash);
    function put(row, ratio, val) {
      if (!val || val === "x") return;
      var pos = Math.max(1, Math.min(charsPerBar - val.length - 1, Math.floor(charsPerBar * ratio)));
      var s = col.slice(row).shift();
      col.splice(row, 1, s.substring(0, pos) + val + s.substring(pos + val.length));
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
    blocks.push({name: c.n, lines: col});
  }
  var out = "";
  for (var m = 0; m < blocks.length; m += perRow) {
    var sl = blocks.slice(m, m + perRow), hdr = "Mes. " + (m + 1) + "-" + (m + sl.length) + " : ";
    for (var h = 0; h < sl.length; h++) hdr += sl.slice(h).shift().name + (h < sl.length - 1 ? " | " : "");
    out += hdr + "\n";
    for (var r = 0; r < 6; r++) {
      var rs = strNames.slice(r).shift();
      for (var b = 0; b < sl.length; b++) rs += sl.slice(b).shift().lines.slice(r).shift() + "|";
      out += rs + "\n";
    }
    out += "\n";
  }
  return out;
}
function buildChordDiagram(name, shape) {
  var p = shape.split("-"), minF = 99, maxF = 0;
  for (var i = 0; i < p.length; i++) {
    var v = parseInt(p[i], 10);
    if (!isNaN(v) && v > 0) { if (v < minF) minF = v; if (v > maxF) maxF = v; }
  }
  var baseF = (minF === 99 || maxF <= 4) ? 1 : minF;
  var W = 96, H = 118, x0 = 18, y0 = 26, cw = 12, rh = 16;
  var svg = '<svg viewBox="0 0 '+W+' '+H+'" style="width:88px;height:auto;display:block;margin:4px auto;background:#1e1b18;border-radius:6px;border:1px solid #475569;">';
  svg += '<text x="'+(W/2)+'" y="13" fill="#38bdf8" font-size="11" font-weight="bold" text-anchor="middle">'+name+'</text>';
  if (baseF === 1) svg += '<rect x="'+x0+'" y="'+y0+'" width="'+(5*cw)+'" height="3" fill="#f8fafc"/>';
  else svg += '<text x="4" y="'+(y0+12)+'" fill="#fbbf24" font-size="10" font-weight="bold">'+baseF+'fr</text>';
  for (var r = 0; r <= 4; r++) svg += '<line x1="'+x0+'" y1="'+(y0+r*rh)+'" x2="'+(x0+5*cw)+'" y2="'+(y0+r*rh)+'" stroke="#64748b" stroke-width="1"/>';
  for (var s = 0; s < 6; s++) {
    var sx = x0 + s * cw, val = p[s];
    svg += '<line x1="'+sx+'" y1="'+y0+'" x2="'+sx+'" y2="'+(y0+4*rh)+'" stroke="#cbd5e1" stroke-width="1"/>';
    if (val === 'x') svg += '<text x="'+sx+'" y="'+(y0-4)+'" fill="#ef4444" font-size="9" text-anchor="middle">x</text>';
    else if (val === '0') svg += '<circle cx="'+sx+'" cy="'+(y0-7)+'" r="2.8" fill="none" stroke="#10b981" stroke-width="1.2"/>';
    else {
      var fr = parseInt(val, 10) - baseF + 1;
      if (fr >= 1 && fr <= 4) svg += '<circle cx="'+sx+'" cy="'+(y0+(fr-0.5)*rh)+'" r="4.5" fill="#0284c7" stroke="#fff" stroke-width="1"/>';
    }
  }
  svg += '</svg>';
  return svg;
}
function buildFretboard(title, scaleNotes, tonic) {
  var tIdx = NOTES.indexOf(norm(tonic)), W = 940, H = 195, x0 = 42, y0 = 26, fw = 56, sh = 26;
  var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;height:auto;display:block;background:#1e1b18;border-radius:8px;border:1px solid #475569;">';
  svg += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (15 * fw) + '" height="' + (5 * sh) + '" fill="#2d231a"/><rect x="' + (x0 - 4) + '" y="' + y0 + '" width="6" height="' + (5 * sh) + '" fill="#f8fafc"/>';
  for (var f = 0; f <= 15; f++) {
    var fx = x0 + f * fw;
    svg += '<line x1="' + fx + '" y1="' + y0 + '" x2="' + fx + '" y2="' + (y0 + 5 * sh) + '" stroke="#94a3b8" stroke-width="' + (f === 0 ? 4 : 2) + '"/>';
    if (f > 0) svg += '<text x="' + (fx - fw / 2) + '" y="' + (H - 8) + '" fill="#94a3b8" font-size="12" text-anchor="middle">' + f + '</text>';
  }
  var sLabels = new Array("e","B","G","D","A","E");
  for (var s = 0; s < 6; s++) {
    var sy = y0 + s * sh, o = OPEN_STR.slice(s).shift();
    svg += '<line x1="' + (x0 - 4) + '" y1="' + sy + '" x2="' + (x0 + 15 * fw) + '" y2="' + sy + '" stroke="#cbd5e1" stroke-width="' + (1 + s * 0.35) + '"/>';
    svg += '<text x="16" y="' + (sy + 4) + '" fill="#cbd5e1" font-size="13" font-weight="bold">' + sLabels.slice(s).shift() + '</text>';
    for (var fr = 0; fr <= 15; fr++) {
      var nn = NOTES.slice((o + fr) % 12).shift(), inS = false;
      for (var n = 0; n < scaleNotes.length; n++) if (norm(scaleNotes.slice(n).shift()) === nn) inS = true;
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
        svg += '<circle cx="' + cx + '" cy="' + sy + '" r="10.5" fill="' + col + '" stroke="#fff" stroke-width="1.5"/><text x="' + cx + '" y="' + (sy + 4) + '" fill="#fff" font-size="10" font-weight="bold" text-anchor="middle">' + lbl + '</text>';
      }
    }
  }
  svg += '</svg>';
  return '<div style="background:#0f172a;padding:10px;border-radius:10px;margin-bottom:10px;border:1px solid #334155;"><div style="font-size:13px;font-weight:bold;color:#38bdf8;margin-bottom:6px;">' + title + '</div><div style="overflow-x:auto;">' + svg + '</div></div>';
}
function buildMarkovProg(baseDegs, bars) {
  var nextMap = {
    1: new Array(4, 6, 2, 5, 3), 2: new Array(5, 7, 4, 1), 3: new Array(6, 4, 2),
    4: new Array(5, 1, 2, 6, 7), 5: new Array(1, 6, 3, 4), 6: new Array(2, 4, 5, 3), 7: new Array(1, 3, 6)
  };
  var seq = new Array(), cur = baseDegs.slice(0).shift() || 1;
  for (var i = 0; i < bars; i++) {
    if (i < baseDegs.length && Math.random() > 0.45) cur = baseDegs.slice(i).shift();
    else if (i === bars - 1) cur = (Math.random() > 0.35) ? 5 : 4;
    else if (i > 0) cur = pickRandom(nextMap[cur] || new Array(1, 4, 5));
    seq.push(cur);
  }
  return seq;
}
function genProg(rnd) {
  if (rnd) {
    if (!LOCKS.style) document.getElementById('styleSelect').value = pickRandom(Object.keys(PATS));
    var tmpSt = PATS[document.getElementById('styleSelect').value];
    if (!LOCKS.inst) document.getElementById('instSelect').value = (LOCKS.style && tmpSt) ? tmpSt.guitar : pickRandom(Object.keys(GUITARS));
    if (!LOCKS.lvl) document.getElementById('lvlSelect').value = pickRandom(new Array('deb', 'int', 'adv'));
    if (!LOCKS.key) {
      document.getElementById('keySelect').value = pickRandom(Object.keys(KEYS));
      document.getElementById('modeSelect').value = LOCKS.style ? 'auto' : pickRandom(new Array('auto', 'major', 'minor', 'blues', 'modal'));
    }
  }
  updateGuitarTip();
  var k = document.getElementById('keySelect').value, mSel = document.getElementById('modeSelect').value;
  var stKey = document.getElementById('styleSelect').value, instKey = document.getElementById('instSelect').value;
  var lvlVal = document.getElementById('lvlSelect').value, lvlLabel = lvlVal === 'deb' ? 'Débutant' : (lvlVal === 'int' ? 'Intermédiaire' : 'Avancé');
  var bars = parseInt((document.getElementById('pg-bars') || {value:8}).value, 10) || 8;
  var patObj = PATS[stKey] || PATS.emmanuel;
  if (patObj.bpm) { progBpm = patObj.bpm; if (!aMode) { bpm = progBpm; document.getElementById("bpm-lbl").textContent = bpm + " BPM"; } }
  var activeMode = (mSel === 'auto') ? patObj.mode : (mSel === 'major' ? 'ionian' : (mSel === 'minor' ? 'aeolian' : (mSel === 'modal' ? 'dorian' : 'blues')));
  var kd = buildDynamicKey(k, activeMode, lvlVal), gObj = GUITARS[instKey] || GUITARS.strat;
  var chosenSeq = buildMarkovProg(patObj.deg, bars);
  var altPos = Math.floor(Math.random() * 3), cHtml = '', chObjs = new Array(), seen = {}, harmTag = "Diatonique";
  curProgRoots = new Array();
  for (var b = 0; b < bars; b++) {
    var deg = String(chosenSeq.slice(b).shift()), baseC = kd.ch[deg] || kd.ch['1'];
    var rn = baseC.n.match(/^[A-G][#b]?/).toString(), qual = baseC.n.replace(rn, ''), lblDeg = "Degré " + deg;
    if (lvlVal !== 'deb' && b > 0 && b < bars - 1 && Math.random() > 0.72) {
      var rIdx = NOTES.indexOf(norm(rn));
      if (patObj.groove === 'jazz' || patObj.groove === 'bossa') {
        rn = NOTES.slice((rIdx + 1) % 12).shift(); qual = (lvlVal === 'adv') ? '7#11' : 'dim7'; lblDeg = "Sub. / Dim7"; harmTag = "Substitutions Jazz";
      } else if (deg === '4' && activeMode === 'ionian') {
        qual = (lvlVal === 'adv') ? 'm6/9' : 'm6'; lblDeg = "Emprunt IVm"; harmTag = "Emprunt Modal";
      } else if (deg === '1' && lvlVal === 'adv') {
        var thirdN = NOTES.slice((rIdx + 4) % 12).shift(); qual = '/' + thirdN; lblDeg = "Renversement"; harmTag = "Slash Chords";
      } else if (deg === '6' && lvlVal === 'adv') {
        qual = '7#9'; lblDeg = "Dom. Secondaire"; harmTag = "Dominantes Sec.";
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
  curItem = {title: patObj.name + ' en ' + k + ' (' + bars + ' mes.)', meta: gObj.name + ' • ' + kd.modeLabel + ' • ' + lvlLabel, tab: tab, tip: gObj.tip};
  var h = '<div class="card"><span class="badge">'+patObj.name+'</span><span class="badge">'+kd.modeLabel+'</span><span class="badge">'+harmTag+'</span><span class="badge">'+gObj.name+'</span><h2>'+patObj.name+' ('+k+' — '+kd.modeLabel+')</h2>';
  h += '<h3>1. Diagrammes & Harmonie ('+bars+' Mesures)</h3><div>'+cHtml+'</div><h3>2. Tablature Complète</h3><div class="tab">'+tab+'</div>';
  h += buildFretboard('Gamme : ' + k + ' ' + kd.modeLabel + ' (R, 3, 5, 7, 9, 11, 13)', kd.scaleNotes, k);
  h += buildFretboard('Pentatonique / Blues de ' + k, kd.blues, k);
  h += '<div class="tone-tip">🎸 <strong>Réglage '+gObj.name+' :</strong> '+gObj.tip+'</div></div>';
  document.getElementById('prog-res').innerHTML = h;
}
function genExo(rnd) {
  var themes = new Array("Fingerpicking","Hybrid Picking","Bends & Vibrato","Double-Stops","Harmoniques","Voicings & Slap","Legato & Tapping","Sweep & Arpèges","Cocottes & Funk 16e","Octaves & Jazz","Aller-Retour (Alternate)","Slide & Open Tuning");
  if (rnd) {
    document.getElementById("ex-inst").value = pickRandom(new Array("Stratocaster","Les Paul","Acoustique"));
    document.getElementById("ex-lvl").value = pickRandom(new Array("Débutant","Intermédiaire","Avancé"));
    document.getElementById("ex-theme").value = pickRandom(themes);
  }
  var inst = document.getElementById("ex-inst").value, lvl = document.getElementById("ex-lvl").value, th = document.getElementById("ex-theme").value;
  var f = (inst === "Acoustique") ? 0 : (inst === "Stratocaster" ? pickRandom(new Array(3,5,7,8)) : pickRandom(new Array(7,9,10,12)));
  var f2 = f + 2, f3 = f + 3, f4 = f + 5, tapF = f + 12;
  var shifts = new Array(0, 2, 3, 0), eL="e|", bL="B|", gL="G|", dL="D|", aL="A|", EL="E|", tip = "", fing = "";
  for (var m = 0; m < 4; m++) {
    var sh = shifts.slice(m).shift();
    if (th === "Fingerpicking") { fing = "Main droite : P (basses E/A/D), i (G), m (B), a (e)"; tip = "Basse alternée régulière au pouce en Palm Mute léger sur les 4 mesures."; eL+="-------"+(f+sh)+"---------|"; bL+="---"+(f+sh)+"---------"+(f2+sh)+"---|"; gL+="-----"+(f+sh)+"-------"+(f+sh)+"---|"; dL+="---"+(f+sh)+"-----"+(f2+sh)+"-----|"; aL+="-"+(f+sh)+"---------"+(f+sh)+"-----|"; EL+="-------"+(f+sh)+"---------|"; }
    else if (th === "Hybrid Picking") { fing = "Médiator (basses) + Majeur (m) / Annulaire (a) sur cordes aiguës"; tip = "Pincez vers le haut avec l'annulaire pour faire claquer la note aiguë."; eL+="---"+(f4+sh)+"-----"+(f3+sh)+"---|"; bL+="-------"+(f2+sh)+"-----"+(f+sh)+"-|"; gL+="-----"+(f2+sh)+"---------|"; dL+="-"+(f+sh)+"-----"+(f2+sh)+"-----|"; aL+="---------"+(f+sh)+"-----|"; EL+="-----------------|"; }
    else if (th === "Bends & Vibrato") { fing = "Main gauche : Doigts 1-2-3 réunis pour pousser la corde G"; tip = "Visez la justesse du ton entier (+2 cases) puis stabilisez le vibrato."; eL+="---------"+(f+sh)+"-----|"; bL+="---"+(f+sh)+"-"+(f3+sh)+"-----"+(f3+sh)+"~-|"; gL+="-"+(f2+sh)+"b"+(f4+sh)+"r"+(f2+sh)+"---------|"; dL+="-----------------|"; aL+="-----------------|"; EL+="-----------------|"; }
    else if (th === "Double-Stops") { fing = "Main gauche : Index (1) et Majeur/Annulaire (2-3) en tierces/sixtes"; tip = "Gardez une pression constante pendant le glissé (/) et le retour (-)."; eL+="-----------------|"; bL+="-"+(f+sh)+"/"+(f2+sh)+"---"+(f3+sh)+"-"+(f2+sh)+"---|"; gL+="-"+(f+sh)+"/"+(f2+sh)+"---"+(f3+sh)+"-"+(f2+sh)+"---|"; dL+="-----"+(f2+sh)+"-----"+(f+sh)+"-|"; aL+="-----------------|"; EL+="-----------------|"; }
    else if (th === "Harmoniques") { fing = "Main gauche : Effleurement léger exactement au-dessus de la frette"; tip = "Relâchez le doigt gauche dès que la corde est pincée pour laisser résonner."; eL+="-----<12>----<7>-|"; bL+="---<12>----<7>---|"; gL+="-<12>----<5>-----|"; dL+="-----------------|"; aL+="-----------------|"; EL+="-----------------|"; }
    else if (th === "Legato & Tapping") { fing = "Main gauche : 1-3-4 | Main droite : Index (t) sur la case +12"; tip = "Tapez perpendiculairement à la touche et tirez légèrement au relâcher (p)."; eL+="-"+(f+sh)+"h"+(f3+sh)+"t"+(tapF+sh)+"p"+(f3+sh)+"p"+(f+sh)+"--|"; bL+="-------"+(f+sh)+"h"+(f3+sh)+"t"+(tapF+sh)+"p"+(f+sh)+"|"; gL+="-----------------|"; dL+="-----------------|"; aL+="-----------------|"; EL+="-----------------|"; }
    else if (th === "Sweep & Arpèges") { fing = "Main gauche : 3-2-1-4 | Main droite : Un seul balayage fluide bas/haut"; tip = "Soulevez chaque doigt gauche immédiatement après la note pour éviter le brouillard."; eL+="-----"+(f+sh)+"h"+(f4+sh)+"p"+(f+sh)+"-----|"; bL+="---"+(f2+sh)+"-------"+(f2+sh)+"---|"; gL+="-"+(f3+sh)+"-----------"+(f3+sh)+"-|"; dL+="-----------------|"; aL+="-----------------|"; EL+="-----------------|"; }
    else if (th === "Cocottes & Funk 16e") { fing = "Main droite : Pendule continu 16e | Main gauche : Relâchement sur (x)"; tip = "Ne bloquez jamais le mouvement du poignet droit, même sur les notes étouffées."; eL+="-"+(f2+sh)+"-x-"+(f2+sh)+"-x-"+(f4+sh)+"-x-|"; bL+="-"+(f2+sh)+"-x-"+(f2+sh)+"-x-"+(f3+sh)+"-x-|"; gL+="-"+(f+sh)+"-x-"+(f+sh)+"-x-"+(f2+sh)+"-x-|"; dL+="-----------------|"; aL+="-----------------|"; EL+="-----------------|"; }
    else if (th === "Octaves & Jazz") { fing = "Main gauche : Index (1) sur D et Auriculaire (4) sur B (G étouffée)"; tip = "La pulpe de l'index doit muter la corde de Sol (x) entre les deux notes."; eL+="-----------------|"; bL+="-"+(f2+sh)+"---"+(f4+sh)+"---"+(f2+sh)+"---|"; gL+="-x---x---x-------|"; dL+="-"+(f+sh)+"---"+(f2+sh)+"---"+(f+sh)+"---|"; aL+="-----------------|"; EL+="-----------------|"; }
    else if (th === "Aller-Retour (Alternate)") { fing = "Main gauche : 1-2-3 strict (1 doigt par case) | Médiator : Bas-Haut strict"; tip = "Commencez lentement au métronome en veillant à l'égalité sonore des coups vers le haut."; eL+="-------"+(f+sh)+"-"+(f2+sh)+"-"+(f3+sh)+"---|"; bL+="---"+(f+sh)+"-"+(f2+sh)+"-"+(f3+sh)+"-----"+(f+sh)+"-|"; gL+="-"+(f+sh)+"-"+(f2+sh)+"-------------|"; dL+="-----------------|"; aL+="-----------------|"; EL+="-----------------|"; }
    else if (th === "Slide & Open Tuning") { fing = "Main gauche : Bottleneck sur annulaire/auriculaire, index étouffe derrière"; tip = "Placez le tube pile au-dessus de la frette métallique (pas au milieu de la case)."; eL+="-----------------|"; bL+="-"+(f+sh)+"/"+(f3+sh)+"~--"+(f4+sh)+"-"+(f2+sh)+"~-|"; gL+="-"+(f+sh)+"/"+(f3+sh)+"---"+(f4+sh)+"-"+(f2+sh)+"--|"; dL+="-----------------|"; aL+="-----------------|"; EL+="-----------------|"; }
    else { fing = "Pouce droit (slap temps 2 & 4) + Doigts i-m-a sur accords enrichis"; tip = "Frappez sèchement les cordes avec la tranche du pouce droit sur les temps 2 et 4."; eL+="---"+(f2+sh)+"--x--"+(f4+sh)+"--x-|"; bL+="---"+(f2+sh)+"--x--"+(f3+sh)+"--x-|"; gL+="---"+(f+sh)+"---x--"+(f2+sh)+"--x-|"; dL+="-----------------|"; aL+="-"+(f+sh)+"-------"+(f+sh)+"-----|"; EL+="-----------------|"; }
  }
  exoBpm = (lvl === "Débutant") ? 70 : (lvl === "Intermédiaire" ? 90 : 115);
  if (!aMode) { bpm = exoBpm; document.getElementById("bpm-lbl").textContent = bpm + " BPM"; }
  var rootNote = NOTES.slice((4 + f) % 12).shift(), fifthNote = NOTES.slice((4 + f + 7) % 12).shift();
  var qualExo = (lvl === "Débutant") ? "m" : ((th === "Bends & Vibrato" || th === "Double-Stops" || th === "Slide & Open Tuning") ? "9" : "m11");
  var qualFifth = (lvl === "Débutant") ? "7" : "13b9";
  var c1F = getVariedChordShape(rootNote, qualExo, 0), c2F = getVariedChordShape(fifthNote, qualFifth, 1);
  var an1 = anatomy(rootNote + qualExo), an2 = anatomy(fifthNote + qualFifth);
  curProgRoots = new Array(norm(rootNote), norm(fifthNote));
  curProgChords = new Array({f: c1F}, {f: c2F});
  var chordCards =
    '<div class="chord-box"><small>Accord Tonique</small>' + buildChordDiagram(rootNote + qualExo, c1F) + '<div style="font-size:11px;color:#94a3b8;">' + c1F + '</div><span class="deg d-R">R:' + an1.R + '</span><span class="deg d-3">3:' + an1.T + '</span><span class="deg d-5">5:' + an1.Q + '</span></div>' +
    '<div class="chord-box"><small>Accord Relance</small>' + buildChordDiagram(fifthNote + qualFifth, c2F) + '<div style="font-size:11px;color:#94a3b8;">' + c2F + '</div><span class="deg d-R">R:' + an2.R + '</span><span class="deg d-3">3:' + an2.T + '</span><span class="deg d-5">5:' + an2.Q + '</span></div>';
  var rIdxEx = NOTES.indexOf(norm(rootNote)), ivsEx = (qualExo === "9") ? new Array(0,2,4,7,9,10) : new Array(0,2,3,5,7,9,10);
  var exoNotes = new Array();
  for (var nEx = 0; nEx < ivsEx.length; nEx++) exoNotes.push(NOTES.slice((rIdxEx + ivsEx[nEx]) % 12).shift());
  var rawArr = new Array(eL, bL, gL, dL, aL, EL), barsSplit = rawArr.map(function(ln) { return ln.split("|"); }), aligned = new Array("", "", "", "", "", "");
  for (var col = 0; col < 5; col++) {
    var maxLen = 0;
    for (var r = 0; r < 6; r++) { var seg = barsSplit.slice(r).shift().slice(col).shift() || ""; if (seg.length > maxLen) maxLen = seg.length; }
    for (var r2 = 0; r2 < 6; r2++) { var s2 = barsSplit.slice(r2).shift().slice(col).shift() || ""; while (s2.length < maxLen) s2 += "-"; var prev = aligned.slice(r2).shift(); aligned.splice(r2, 1, prev + s2 + (col < 4 ? "|" : "")); }
  }
  var tab = "Mes. 1           | Mes. 2 (+2)      | Mes. 3 (+3)      | Mes. 4 (Résol.)\n" + aligned.join("\n");
  curItem = {title: th + " en Pos. " + f + " (" + exoBpm + " BPM)", meta: inst + " • " + lvl + " • " + exoBpm + " BPM", tab: tab, tip: tip};
  document.getElementById("exo-res").innerHTML =
    '<div class="card"><span class="badge">' + th + '</span><span class="badge">' + inst + '</span><span class="badge">' + lvl + '</span><span class="badge">' + exoBpm + ' BPM</span>' +
    '<h2>' + th + ' — Étude Complète 4 Mesures (Pos. ' + f + ')</h2>' +
    '<h3>1. Diagrammes & Accords de l\'Étude (Tonalité de ' + rootNote + ')</h3><div>' + chordCards + '</div>' +
    '<p style="font-size:12px;color:#0284c7;font-weight:bold;margin:8px 0;">🖐️ ' + fing + '</p>' +
    '<h3>2. Tablature de l\'Étude</h3><div class="tab">' + tab + '</div>' +
    buildFretboard('3. Manche des Notes à Jouer — ' + rootNote + ' (R, 3, 5, 7, 9, 11, 13)', exoNotes, rootNote) +
    '<div class="tone-tip">💡 ' + tip + '</div></div>';
}
var aCtx = null, aMode = null, aInt = null, bpm = 90, step = 0, sInt = null, refOsc = null, tunAnim = null;
function initACtx() { if (!aCtx) aCtx = new (window.AudioContext || window.webkitAudioContext)(); if (aCtx.state === 'suspended') aCtx.resume(); }
function chgBpm(d) { bpm = Math.max(40, Math.min(200, bpm + d)); document.getElementById("bpm-lbl").textContent = bpm + " BPM"; if (aMode) { var m = aMode; stopAudio(); toggleAudio(m); } }
function stopAudio() { clearInterval(aInt); aInt = null; aMode = null; document.getElementById("btn-play").textContent = "▶ Basse+Batterie"; document.getElementById("btn-drum").textContent = "🥁 Batterie"; document.getElementById("btn-met").textContent = "⏱ Métro"; }
function playNoise(t, dur, freq, type, vol) {
  var bufSize = Math.floor(aCtx.sampleRate * dur), buf = aCtx.createBuffer(1, bufSize, aCtx.sampleRate), data = buf.getChannelData(0);
  for (var i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
  var src = aCtx.createBufferSource(), flt = aCtx.createBiquadFilter(), g = aCtx.createGain();
  src.buffer = buf; flt.type = type; flt.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(flt); flt.connect(g); g.connect(aCtx.destination); src.start(t); src.stop(t + dur);
}
function playElectricBass(t, freq, dur) {
  var sub = aCtx.createOscillator(), body = aCtx.createOscillator(), flt = aCtx.createBiquadFilter(), g = aCtx.createGain();
  sub.type = 'sine'; sub.frequency.value = freq; body.type = 'triangle'; body.frequency.value = freq; flt.type = 'lowpass';
  flt.frequency.setValueAtTime(480, t); flt.frequency.exponentialRampToValueAtTime(140, t + 0.14);
  g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(0.38, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  sub.connect(flt); body.connect(flt); flt.connect(g); g.connect(aCtx.destination); sub.start(t); body.start(t); sub.stop(t + dur); body.stop(t + dur);
}
function playGuitarChord(t, shape, dur, groove) {
  if (!shape) return;
  var p = shape.split("-"), notes = new Array();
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
  var BMULT= { rock:new Array(1,1), blues:new Array(1,1.25,1.5), funk:new Array(1,2,1.5), bossa:new Array(1,1.5,1,0.75), reggae:new Array(1,1.5), jazz:new Array(1,1.25,1.5,1.75) };
  aInt = setInterval(function() {
    var t = aCtx.currentTime, s8 = step % 8, barIdx = Math.floor(step / 8);
    if (mode === 'met') {
      if (s8 % 2 === 0) { var o = aCtx.createOscillator(), g = aCtx.createGain(); o.frequency.value = (s8 === 0) ? 880 : 440; g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05); o.connect(g); g.connect(aCtx.destination); o.start(t); o.stop(t + 0.05); }
    } else {
      if (HAT[grv].charAt(s8) === '1') playNoise(t, grv === 'jazz' ? 0.08 : 0.03, grv === 'jazz' ? 4500 : 7500, 'highpass', (s8 % 2 === 0) ? 0.06 : 0.03);
      if (KICK[grv].charAt(s8) === '1') { var k = aCtx.createOscillator(), kg = aCtx.createGain(); k.frequency.setValueAtTime(grv === 'reggae' ? 105 : 130, t); k.frequency.exponentialRampToValueAtTime(38, t + 0.14); kg.gain.setValueAtTime(0.42, t); kg.gain.exponentialRampToValueAtTime(0.001, t + 0.15); k.connect(kg); kg.connect(aCtx.destination); k.start(t); k.stop(t + 0.15); }
      if (SNARE[grv].charAt(s8) === '1') playNoise(t, grv === 'bossa' ? 0.04 : 0.11, grv === 'bossa' ? 2000 : 1100, 'bandpass', grv === 'bossa' ? 0.14 : 0.20);
      if (mode === 'band') {
        if (BASS[grv].charAt(s8) === '1') { var rn = curProgRoots.slice(barIdx % curProgRoots.length).shift() || "C"; var mults = BMULT[grv], f = (BASS_FREQ[rn] || 65.41) * mults.slice(step % mults.length).shift(); playElectricBass(t, f, (60 / bpm) * 0.85); }
        if (GTR[grv].charAt(s8) === '1' && curProgChords.length > 0) { var ch = curProgChords.slice(barIdx % curProgChords.length).shift(); var gDur = (grv === 'funk' || grv === 'reggae') ? (60 / bpm) * 0.35 : (60 / bpm) * 1.1; playGuitarChord(t, ch.f, gDur, grv); }
      }
    }
    step++;
  }, (60 / bpm) * 250);
}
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
    var ks = new Array('C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'), kOpt = '';
    for (var i = 0; i < ks.length; i++) kOpt += '<option value="'+ks[i]+'">'+ks[i]+'</option>';
    var qs = new Array('','m','5','6','m6','6/9','m6/9','maj7','m7','7','mMaj7','maj9','m9','9','7#9','7b9','7#11','maj7#11','11','m11','13','13b9','m13','sus2','sus4','7sus4','add9','m7b5','dim7','aug','maj7#5'), qOpt = '';
    for (var j = 0; j < qs.length; j++) qOpt += '<option value="'+qs[j]+'">'+(qs[j] || 'Majeur (Triade)')+'</option>';
    var mKeys = Object.keys(MODES), mOpt = '';
    for (var m = 0; m < mKeys.length; m++) mOpt += '<option value="'+mKeys[m]+'">'+MODES[mKeys[m]].label+'</option>';
    sec.innerHTML = '<div class="card"><h2>📖 Encyclopédie Exhaustive Accords & Gammes</h2><div class="ctrl-row"><select id="enc-root" onchange="renderEnc()">'+kOpt+'</select><select id="enc-qual" onchange="renderEnc()">'+qOpt+'</select><select id="enc-mode" onchange="renderEnc()">'+mOpt+'</select></div><div id="enc-out"></div></div>';
    main.appendChild(sec);
  }
  renderEnc();
}
function renderEnc() {
  var r = document.getElementById("enc-root").value, q = document.getElementById("enc-qual").value, m = document.getElementById("enc-mode").value;
  var f0 = getVariedChordShape(r, q, 0), f1 = getVariedChordShape(r, q, 1), f2 = getVariedChordShape(r, q, 2);
  var an = anatomy(r + q), kd = buildDynamicKey(r, m, 'adv');
  var h = '<div style="margin:10px 0;"><button type="button" class="btn" onclick="initACtx();playGuitarChord(aCtx.currentTime,\''+f0+'\',1.4,\'bossa\')">🔊 Écouter l\'Arpège ('+r+q+')</button></div>';
  h += '<h3>Positions CAGED sur le Manche ('+r+q+')</h3><div>';
  h += '<div class="chord-box"><small>Forme A</small>'+buildChordDiagram(r+q, f0)+'<div style="font-size:11px;">'+f0+'</div></div>';
  h += '<div class="chord-box"><small>Forme E</small>'+buildChordDiagram(r+q, f1)+'<div style="font-size:11px;">'+f1+'</div></div>';
  h += '<div class="chord-box"><small>Forme D</small>'+buildChordDiagram(r+q, f2)+'<div style="font-size:11px;">'+f2+'</div></div></div>';
  h += '<p style="font-size:13px;"><strong>Notes de l\'accord :</strong> R: '+an.R+' | 3: '+an.T+' | 5: '+an.Q+' | 7: '+an.S+'</p>';
  h += buildFretboard('Gamme Complète : ' + r + ' ' + kd.modeLabel, kd.scaleNotes, r);
  document.getElementById("enc-out").innerHTML = h;
}
function toggleScroll() { var btn = document.getElementById("btn-scr"); if (sInt) { clearInterval(sInt); sInt = null; btn.textContent = "⬇ Défil."; return; } btn.textContent = "⏸ Stop"; sInt = setInterval(function() { window.scrollBy(0, 1); }, 45); }
function playRef(freq) { initACtx(); stopRef(); refOsc = aCtx.createOscillator(); var g = aCtx.createGain(); refOsc.frequency.value = freq; g.gain.value = 0.15; refOsc.connect(g); g.connect(aCtx.destination); refOsc.start(); }
function stopRef() { if (refOsc) { try { refOsc.stop(); } catch(e) {} refOsc = null; } }
function initTunerUI() {
  var ns = new Array({n:"E2 (6e)",f:82.41},{n:"A2 (5e)",f:110},{n:"D3 (4e)",f:146.83},{n:"G3 (3e)",f:196},{n:"B3 (2e)",f:246.94},{n:"E4 (1re)",f:329.63},{n:"La 440 Hz",f:440});
  var h = '<div style="text-align:center;padding:12px;background:#0f172a;border-radius:10px;border:1px solid #334155;margin-bottom:12px;"><button type="button" class="btn" onclick="startMicTuner()">🎙 Activer Accordeur Micro</button><div id="tun-note" style="font-size:36px;font-weight:bold;color:#38bdf8;margin:8px 0;">--</div><div style="position:relative;height:18px;background:#1e293b;border-radius:9px;border:1px solid #475569;margin:8px auto;max-width:320px;"><div style="position:absolute;left:50%;top:0;bottom:0;width:2px;background:#10b981;"></div><div id="tun-pin" style="position:absolute;left:50%;top:2px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#f59e0b;transition:left 0.08s;"></div></div><div id="tun-cents" style="font-size:12px;color:#94a3b8;">Jouez une corde à vide près du micro</div></div>';
  for (var i = 0; i < ns.length; i++) h += '<button type="button" class="btn btn-sec" style="margin:3px;" onclick="playRef('+ns.slice(i).shift().f+')">'+ns.slice(i).shift().n+'</button>';
  h += '<button type="button" class="btn btn-del" style="margin:3px;" onclick="stopRef()">⏹ Stop</button>';
  document.getElementById("tun-ui").innerHTML = h;
}
function startMicTuner() {
  initACtx(); if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { alert("Micro non supporté sur ce navigateur."); return; }
  navigator.mediaDevices.getUserMedia({ audio: true }).then(function(stream) {
    var src = aCtx.createMediaStreamSource(stream), an = aCtx.createAnalyser(); an.fftSize = 2048; src.connect(an); var buf = new Float32Array(an.fftSize);
    function loop() {
      an.getFloatTimeDomainData(buf); var rms = 0; for (var i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
      if (Math.sqrt(rms / buf.length) > 0.015) {
        var bestO = -1, bestC = 0;
        for (var o = 60; o < 600; o++) { var corr = 0; for (var j = 0; j < 700; j++) corr += buf[j] * buf[j + o]; if (corr > bestC) { bestC = corr; bestO = o; } }
        if (bestO > 0) {
          var freq = aCtx.sampleRate / bestO, midi = Math.round(12 * (Math.log(freq / 440) / Math.LN2)) + 69, exact = 440 * Math.pow(2, (midi - 69) / 12), cents = Math.round(1200 * Math.log(freq / exact) / Math.LN2);
          var nName = NOTES.slice(((midi % 12) + 12) % 12).shift(), pin = document.getElementById("tun-pin"), nEl = document.getElementById("tun-note");
          nEl.textContent = nName; pin.style.left = Math.max(5, Math.min(95, 50 + cents)) + "%"; var ok = Math.abs(cents) <= 5;
          pin.style.background = ok ? "#10b981" : "#f59e0b"; nEl.style.color = ok ? "#10b981" : "#38bdf8";
          document.getElementById("tun-cents").textContent = (ok ? "✓ Accordé ! (" : (cents > 0 ? "Trop haut +" : "Trop bas ")) + cents + " cents)";
        }
      }
      tunAnim = requestAnimationFrame(loop);
    }
    loop();
  }).catch(function() { alert("Autorisez l'accès au micro dans Safari."); });
}
function saveFav() { if (!curItem) return; favs.unshift(curItem); try { localStorage.setItem("glab_f", JSON.stringify(favs)); } catch(e) {} renderFavs(); alert("Sauvegardé !"); }
function delFav(i) { favs.splice(i,1); try { localStorage.setItem("glab_f", JSON.stringify(favs)); } catch(e) {} renderFavs(); }
function renderFavs() {
  document.getElementById("fav-n").textContent = favs.length; var h = "";
  for (var i = 0; i < favs.length; i++) { var f = favs.slice(i).shift(); h += '<div class="card"><span class="badge">'+f.meta+'</span><h2>'+f.title+'</h2><div class="tab">'+f.tab+'</div><p style="font-size:13px;">'+f.tip+'</p><button type="button" class="btn btn-del no-print" onclick="delFav('+i+')">🗑️ Supprimer</button></div>'; }
  document.getElementById("fav-list").innerHTML = h || '<div class="card"><p>Aucun favori enregistré.</p></div>';
}
function buildAllUI() {
  var pBox = document.getElementById('prog-controls');
  if (pBox) {
    var ks = new Array('C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'), kOpt = '';
    for (var i = 0; i < ks.length; i++) kOpt += '<option value="' + ks.slice(i).shift() + '">' + ks.slice(i).shift() + '</option>';
    pBox.innerHTML = '<label>Guitare</label><div class="ctrl-row"><select id="instSelect" onchange="updateGuitarTip()"><option value="strat">Fender Stratocaster</option><option value="lespaul">Gibson Les Paul</option><option value="acoustic">Acoustique Folk</option><option value="nylon">Guitare Nylon</option></select><button type="button" class="lock-btn" id="lock-inst" onclick="toggleLock(this.id.slice(5))">🔓</button></div><label>Niveau</label><div class="ctrl-row"><select id="lvlSelect"><option value="deb">Débutant</option><option value="int">Intermédiaire</option><option value="adv">Avancé</option></select><button type="button" class="lock-btn" id="lock-lvl" onclick="toggleLock(this.id.slice(5))">🔓</button></div><label>Tonalité & Mode</label><div class="ctrl-row"><select id="keySelect">' + kOpt + '</select><select id="modeSelect"><option value="auto">Mode du Style (Auto)</option><option value="major">Majeur</option><option value="minor">Mineur</option><option value="blues">Blues</option><option value="modal">Modal</option></select><button type="button" class="lock-btn" id="lock-key" onclick="toggleLock(this.id.slice(5))">🔓</button></div><label>Style & Artiste (32 réf.)</label><div class="ctrl-row"><select id="styleSelect"></select><button type="button" class="lock-btn" id="lock-style" onclick="toggleLock(this.id.slice(5))">🔓</button></div><div id="guitarTipBox" class="tone-tip"></div><label>Mesures</label><select id="pg-bars"><option value="4">4 mesures</option><option value="8" selected>8 mesures</option><option value="12">12 mesures</option><option value="16">16 mesures</option></select><div style="margin-top:12px;"><button type="button" class="btn" onclick="genProg(false)">✨ Générer</button> <button type="button" class="btn btn-rand" onclick="genProg(true)">🎲 Aléatoire</button> <button type="button" class="btn btn-sec" onclick="saveFav()">⭐ Sauvegarder</button> <button type="button" class="btn btn-sec" onclick="window.print()">🖨 Imprimer</button></div>';
  }
  var eBox = document.getElementById('exo-controls');
  if (eBox) {
    var ths = new Array("Fingerpicking","Hybrid Picking","Bends & Vibrato","Double-Stops","Harmoniques","Voicings & Slap","Legato & Tapping","Sweep & Arpèges","Cocottes & Funk 16e","Octaves & Jazz","Aller-Retour (Alternate)","Slide & Open Tuning"), tOpt = '';
    for (var j = 0; j < ths.length; j++) tOpt += '<option value="' + ths.slice(j).shift() + '">' + ths.slice(j).shift() + '</option>';
    eBox.innerHTML = '<label>Instrument</label><select id="ex-inst"><option value="Stratocaster">Fender Stratocaster</option><option value="Les Paul">Gibson Les Paul</option><option value="Acoustique">Acoustique Folk</option></select><label>Niveau</label><select id="ex-lvl"><option value="Débutant">Débutant</option><option value="Intermédiaire">Intermédiaire</option><option value="Avancé">Avancé</option></select><label>Thème Technique (12 études)</label><select id="ex-theme">' + tOpt + '</select><div style="margin-top:12px;"><button type="button" class="btn" onclick="genExo(false)">✨ Générer</button> <button type="button" class="btn btn-rand" onclick="genExo(true)">🎲 Aléatoire</button> <button type="button" class="btn btn-sec" onclick="saveFav()">⭐ Sauvegarder</button> <button type="button" class="btn btn-sec" onclick="window.print()">🖨 Imprimer</button></div>';
  }
  var sel = document.getElementById('styleSelect');
  if (sel) { var keys = Object.keys(PATS); for (var k = 0; k < keys.length; k++) { var key = keys.slice(k).shift(), opt = document.createElement('option'); opt.value = key; opt.textContent = (k + 1) + '. ' + PATS[key].name; sel.appendChild(opt); } updateGuitarTip(); }
}
var lastW = window.innerWidth;
window.onresize = function() { if (window.innerWidth === lastW) return; lastW = window.innerWidth; if (lastProgState && document.getElementById("p-prog").className.indexOf("active") !== -1) { var tabEl = document.querySelector("#prog-res .tab"); if (tabEl) tabEl.textContent = buildFullWidthTab(lastProgState.chObjs, lastProgState.lvlLabel, lastProgState.groove); } };
buildAllUI(); initEncyclopedia(); initTunerUI(); renderFavs(); genProg(false); genExo(false);


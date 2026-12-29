// Dessins SVG : diagrammes d'accords et manche complet.
import { TUNING, mod12, intervalLabel, intervalRole, noteName } from './theory.js';
import { fingering } from './voicings.js';

const ROLE_COL = { R:'#ef4444', '3':'#3b82f6', '5':'#10b981', '7':'#f59e0b', x:'#a855f7' };
// Couleur de chaque degré de gamme (par intervalle en demi-tons depuis la tonique)
export const DEG_COL = { 0:'#ef4444', 1:'#14b8a6', 2:'#14b8a6', 3:'#3b82f6', 4:'#3b82f6', 5:'#ec4899', 6:'#ec4899', 7:'#10b981', 8:'#a855f7', 9:'#a855f7', 10:'#f59e0b', 11:'#f59e0b' };
const SC_LAB = ['R','b2','2','b3','3','4','#4','5','b6','6','b7','7'];
export const DEG_LEGEND = [['R','#ef4444','tonique'],['2','#14b8a6','seconde'],['3','#3b82f6','tierce'],['4','#ec4899','quarte'],['5','#10b981','quinte'],['6','#a855f7','sixte'],['7','#f59e0b','septième']];
export const roleColor = r => ROLE_COL[r] || '#64748b';

export function chordDiagram(frets, rootPc, q, opts = {}) {
  const played = frets.filter(f => f > 0);
  const minF = played.length ? Math.min(...played) : 1;
  const maxF = played.length ? Math.max(...played) : 1;
  const base = maxF <= 4 ? 1 : minF;
  const nF = Math.max(4, maxF - base + 1);
  const W = 124, H = 30 + nF * 24 + 14, sx = 24, sw = 17, top = 26;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="cd" role="img" aria-label="Diagramme">`;
  // sillet ou numéro de case
  if (base === 1) s += `<rect x="${sx - 1}" y="${top - 4}" width="${sw * 5 + 2}" height="4" fill="#e2e8f0"/>`;
  else s += `<text x="${sx - 10}" y="${top + 16}" class="cd-fr" text-anchor="end">${base}</text>`;
  for (let i = 0; i <= nF; i++) s += `<line x1="${sx}" y1="${top + i * 24}" x2="${sx + sw * 5}" y2="${top + i * 24}" stroke="#475569" stroke-width="1"/>`;
  for (let st = 0; st < 6; st++) s += `<line x1="${sx + st * sw}" y1="${top}" x2="${sx + st * sw}" y2="${top + nF * 24}" stroke="#94a3b8" stroke-width="${1.6 - st * 0.15}"/>`;
  // barrés et pouce : uniquement ceux que le doigté utilise vraiment
  const fg = fingering(frets);
  for (const b of fg ? fg.barres : []) {
    const y = top + (b.fret - base) * 24 + 12;
    s += `<rect x="${sx + b.from * sw - 7}" y="${y - 7}" width="${(b.to - b.from) * sw + 14}" height="14" rx="7" fill="#334155" opacity=".85"/>`;
  }
  if (fg && fg.thumb) s += `<text x="${sx}" y="${top - 8}" class="cd-p" text-anchor="middle">P</text>`;
  frets.forEach((f, st) => {
    const x = sx + st * sw;
    if (f < 0) { s += `<text x="${x}" y="${top - 9}" class="cd-x" text-anchor="middle">×</text>`; return; }
    const pc = mod12(TUNING[st] + f);
    const iv = mod12(pc - rootPc);
    const role = intervalRole(iv);
    const lab = intervalLabel(iv, q);
    if (f === 0) { s += `<circle cx="${x}" cy="${top - 12}" r="5" fill="none" stroke="${roleColor(role)}" stroke-width="2"/>`; return; }
    const y = top + (f - base) * 24 + 12;
    s += `<circle cx="${x}" cy="${y}" r="8" fill="${roleColor(role)}"/><text x="${x}" y="${y + 3.5}" class="cd-l" text-anchor="middle">${lab}</text>`;
  });
  // noms des notes sous le diagramme
  s += frets.map((f, st) => f < 0 ? '' : `<text x="${sx + st * sw}" y="${H - 3}" class="cd-n" text-anchor="middle">${noteName(TUNING[st] + f, opts.flat)}</text>`).join('');
  return s + '</svg>';
}

// Manche horizontal avec les notes d'une gamme (et en surbrillance les notes d'un accord)
export function fretboard(tonicPc, scaleIv, opts = {}) {
  const frets = opts.frets || 15;
  const lo = opts.lo || 0; // première case affichée (0 = depuis le sillet)
  const flat = opts.flat;
  const chordPcs = opts.chordPcs || null;
  const chordRoot = opts.chordRoot ?? tonicPc;
  const hl = opts.highlight || []; // notes cibles (anneau jaune)
  const W = 40 + frets * 46, H = 6 * 22 + 30;
  const cx = f => f === 0 ? 16 : 30 + (f - lo - 0.5) * 46;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="fb ${opts.cls || ''}" role="img" aria-label="Manche">`;
  s += `<rect x="30" y="8" width="${frets * 46}" height="${5 * 22 + 12}" fill="#1e1b16" rx="3"/>`;
  for (const m of [3, 5, 7, 9, 15, 17]) if (m > lo && m <= lo + frets) s += `<circle cx="${cx(m)}" cy="${8 + 61}" r="4" fill="#5b5346"/>`;
  if (12 > lo && 12 <= lo + frets) { s += `<circle cx="${cx(12)}" cy="${8 + 39}" r="4" fill="#5b5346"/><circle cx="${cx(12)}" cy="${8 + 83}" r="4" fill="#5b5346"/>`; }
  for (let k = 0; k <= frets; k++) s += `<line x1="${30 + k * 46}" y1="8" x2="${30 + k * 46}" y2="${8 + 5 * 22 + 12}" stroke="${k === 0 && lo === 0 ? '#e5e7eb' : '#8b8577'}" stroke-width="${k === 0 && lo === 0 ? 4 : 1.5}"/>`;
  for (let line = 0; line < 6; line++) {
    const y = 14 + line * 22;
    s += `<line x1="30" y1="${y}" x2="${30 + frets * 46}" y2="${y}" stroke="#cbd5e1" stroke-width="${0.8 + line * 0.25}"/>`;
  }
  const scalePcs = scaleIv.map(i => mod12(tonicPc + i));
  for (let line = 0; line < 6; line++) {
    const st = 5 - line, y = 14 + line * 22;
    for (let f = lo === 0 ? 0 : lo + 1; f <= lo + frets; f++) {
      const pc = mod12(TUNING[st] + f);
      const inScale = scalePcs.includes(pc);
      const inChord = chordPcs && chordPcs.includes(pc);
      if (!inScale && !inChord) continue;
      const x = cx(f);
      const ivT = mod12(pc - tonicPc);
      // notes de l'accord : couleur pleine + anneau blanc ; autres notes de gamme : couleur du degré, atténuée
      const fill = inChord ? roleColor(intervalRole(mod12(pc - chordRoot))) : DEG_COL[ivT];
      const lab = opts.labels === 'notes' ? noteName(pc, flat) : inChord ? intervalLabel(mod12(pc - chordRoot), opts.q) : SC_LAB[ivT];
      const dim = chordPcs && !inChord;
      const tgt = hl.includes(pc);
      if (tgt) s += `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#facc15" stroke-width="2.5"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${dim ? 8.5 : 9.5}" fill="${fill}" ${dim ? 'opacity=".45"' : ''} ${inChord ? 'stroke="#fff" stroke-width="1.6"' : ''}/><text x="${x}" y="${y + 3.5}" class="fb-l" fill="#fff" text-anchor="middle" ${dim ? 'opacity=".8"' : ''}>${lab}</text>`;
    }
  }
  for (let f = lo + 1; f <= lo + frets; f++) s += `<text x="${cx(f)}" y="${H - 4}" class="fb-n" text-anchor="middle">${f}</text>`;
  return s + '</svg>';
}

// Manche d'impro hiérarchisé :
//  1. notes de l'accord en cours : pastilles pleines, couleur du rôle (R, 3, 5, 7), contour blanc ;
//  2. notes de la gamme active : pastilles teintées de la couleur de la gamme ;
//  3. notes ajoutées par les autres gammes possibles : simple contour pointillé (option) ;
//  + anneau jaune = note à viser, anneau vert pointillé = note de l'accord suivant (visible juste avant le changement),
//  + point blanc = note nouvelle par rapport à l'accord précédent, petit rond barré = note qui disparaît.
export function improBoard(tonicPc, scaleIv, o = {}) {
  const frets = o.frets || 7, lo = o.lo || 0, flat = o.flat;
  const chord = o.chordPcs || [], root = o.chordRoot ?? tonicPc;
  const hl = o.highlight || [], ant = o.nextPcs || [], fresh = o.newPcs || [], gone = o.gonePcs || [];
  const others = o.others || []; // [{ pcs:[...], color }]
  const scCol = o.scaleColor || '#38bdf8';
  const W = 40 + frets * 46, H = 6 * 22 + 30;
  const cx = f => f === 0 ? 16 : 30 + (f - lo - 0.5) * 46;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="fb fbz ib" role="img" aria-label="Manche">`;
  s += `<rect x="30" y="8" width="${frets * 46}" height="${5 * 22 + 12}" fill="#1e1b16" rx="3"/>`;
  for (const m of [3, 5, 7, 9, 15, 17]) if (m > lo && m <= lo + frets) s += `<circle cx="${cx(m)}" cy="69" r="4" fill="#5b5346"/>`;
  if (12 > lo && 12 <= lo + frets) s += `<circle cx="${cx(12)}" cy="47" r="4" fill="#5b5346"/><circle cx="${cx(12)}" cy="91" r="4" fill="#5b5346"/>`;
  for (let k = 0; k <= frets; k++) s += `<line x1="${30 + k * 46}" y1="8" x2="${30 + k * 46}" y2="130" stroke="${k === 0 && lo === 0 ? '#e5e7eb' : '#8b8577'}" stroke-width="${k === 0 && lo === 0 ? 4 : 1.5}"/>`;
  for (let line = 0; line < 6; line++) s += `<line x1="30" y1="${14 + line * 22}" x2="${30 + frets * 46}" y2="${14 + line * 22}" stroke="#cbd5e1" stroke-width="${0.8 + line * 0.25}"/>`;
  const scale = scaleIv.map(i => mod12(tonicPc + i));
  for (let line = 0; line < 6; line++) {
    const st = 5 - line, y = 14 + line * 22;
    for (let f = lo === 0 ? 0 : lo + 1; f <= lo + frets; f++) {
      const pc = mod12(TUNING[st] + f), x = cx(f);
      const inC = chord.includes(pc), inS = scale.includes(pc);
      let g = '';
      if (inC) {
        const iv = mod12(pc - root);
        g += `<circle cx="${x}" cy="${y}" r="10.5" fill="${roleColor(intervalRole(iv))}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 3.6}" class="fb-l" fill="#fff" text-anchor="middle">${o.labels === 'notes' ? noteName(pc, flat) : intervalLabel(iv, o.q)}</text>`;
      } else if (inS) {
        const lab = o.labels === 'notes' ? noteName(pc, flat) : SC_LAB[mod12(pc - tonicPc)];
        const fill = o.degColors ? DEG_COL[mod12(pc - tonicPc)] : scCol;
        g += `<circle cx="${x}" cy="${y}" r="8.5" fill="${fill}" fill-opacity="${o.degColors ? .55 : .32}" stroke="${fill}" stroke-width="1.6"/><text x="${x}" y="${y + 3.4}" class="fb-l" fill="#fff" text-anchor="middle">${lab}</text>`;
      } else {
        const oth = others.find(t => t.pcs.includes(pc));
        if (oth) g += `<circle cx="${x}" cy="${y}" r="7.5" fill="none" stroke="${oth.color}" stroke-width="1.6" stroke-dasharray="3 2.2" opacity=".85"/><text x="${x}" y="${y + 3}" class="fb-o" fill="${oth.color}" text-anchor="middle">${noteName(pc, flat)}</text>`;
        else if (gone.includes(pc)) g += `<g class="gone"><circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#64748b" stroke-width="1.4"/><line x1="${x - 4}" y1="${y + 4}" x2="${x + 4}" y2="${y - 4}" stroke="#64748b" stroke-width="1.4"/></g>`;
        else continue;
      }
      if (hl.includes(pc)) g += `<circle cx="${x}" cy="${y}" r="14" fill="none" stroke="#facc15" stroke-width="2.6"/>`;
      if (ant.includes(pc)) g += `<circle class="antr" cx="${x}" cy="${y}" r="16.5" fill="none" stroke="#a3e635" stroke-width="2.2" stroke-dasharray="4 3"/>`;
      if ((inC || inS) && fresh.includes(pc)) g += `<circle cx="${x + 8}" cy="${y - 8}" r="3.6" fill="#fff" stroke="#0b1020" stroke-width="1"/>`;
      s += `<g class="${(inC || inS) && fresh.includes(pc) ? 'nw' : ''}">${g}</g>`;
    }
  }
  for (let f = lo + 1; f <= lo + frets; f++) s += `<text x="${cx(f)}" y="${H - 4}" class="fb-n" text-anchor="middle">${f}</text>`;
  return s + '</svg>';
}

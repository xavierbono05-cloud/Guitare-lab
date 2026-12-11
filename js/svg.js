// Dessins SVG : diagrammes d'accords et manche complet.
import { TUNING, mod12, intervalLabel, intervalRole, noteName } from './theory.js';

const ROLE_COL = { R:'#ef4444', '3':'#3b82f6', '5':'#10b981', '7':'#f59e0b', x:'#a855f7' };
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
  // barré
  const fretted = frets.map((f, i) => [f, i]).filter(([f]) => f > 0);
  const atMin = fretted.filter(([f]) => f === minF);
  if (atMin.length >= 2 && fretted.length >= 4) {
    const a = atMin[0][1], b = atMin[atMin.length - 1][1];
    const y = top + (minF - base) * 24 + 12;
    s += `<rect x="${sx + a * sw - 7}" y="${y - 7}" width="${(b - a) * sw + 14}" height="14" rx="7" fill="#334155" opacity=".85"/>`;
  }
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
  const flat = opts.flat;
  const chordPcs = opts.chordPcs || null;
  const chordRoot = opts.chordRoot ?? tonicPc;
  const W = 40 + frets * 46, H = 6 * 22 + 30;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="fb" role="img" aria-label="Manche">`;
  s += `<rect x="30" y="8" width="${frets * 46}" height="${5 * 22 + 12}" fill="#1e1b16" rx="3"/>`;
  for (const m of [3, 5, 7, 9, 15]) if (m <= frets) s += `<circle cx="${30 + (m - 0.5) * 46}" cy="${8 + 61}" r="4" fill="#5b5346"/>`;
  if (frets >= 12) { s += `<circle cx="${30 + 11.5 * 46}" cy="${8 + 39}" r="4" fill="#5b5346"/><circle cx="${30 + 11.5 * 46}" cy="${8 + 83}" r="4" fill="#5b5346"/>`; }
  for (let f = 0; f <= frets; f++) s += `<line x1="${30 + f * 46}" y1="8" x2="${30 + f * 46}" y2="${8 + 5 * 22 + 12}" stroke="${f === 0 ? '#e5e7eb' : '#8b8577'}" stroke-width="${f === 0 ? 4 : 1.5}"/>`;
  for (let line = 0; line < 6; line++) {
    const y = 14 + line * 22;
    s += `<line x1="30" y1="${y}" x2="${30 + frets * 46}" y2="${y}" stroke="#cbd5e1" stroke-width="${0.8 + line * 0.25}"/>`;
  }
  const scalePcs = scaleIv.map(i => mod12(tonicPc + i));
  for (let line = 0; line < 6; line++) {
    const st = 5 - line, y = 14 + line * 22;
    for (let f = 0; f <= frets; f++) {
      const pc = mod12(TUNING[st] + f);
      const inScale = scalePcs.includes(pc);
      const inChord = chordPcs && chordPcs.includes(pc);
      if (!inScale && !inChord) continue;
      const x = f === 0 ? 16 : 30 + (f - 0.5) * 46;
      const role = inChord ? intervalRole(mod12(pc - chordRoot)) : null;
      const isTonic = pc === mod12(tonicPc);
      const fill = inChord ? roleColor(role) : isTonic ? '#e2e8f0' : '#334155';
      const tc = inChord ? '#fff' : isTonic ? '#0f172a' : '#e2e8f0';
      const lab = opts.labels === 'notes' ? noteName(pc, flat) : intervalLabel(mod12(pc - (inChord ? chordRoot : tonicPc)), opts.q);
      s += `<circle cx="${x}" cy="${y}" r="9.5" fill="${fill}" ${chordPcs && !inChord ? 'opacity=".55"' : ''}/><text x="${x}" y="${y + 3.5}" class="fb-l" fill="${tc}" text-anchor="middle">${lab}</text>`;
    }
  }
  for (let f = 1; f <= frets; f++) s += `<text x="${30 + (f - 0.5) * 46}" y="${H - 4}" class="fb-n" text-anchor="middle">${f}</text>`;
  return s + '</svg>';
}

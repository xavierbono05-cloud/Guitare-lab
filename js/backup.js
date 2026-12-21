// Sauvegarde et restauration : tout ce que l'app garde sur le téléphone (réglages, favoris, parcours…) dans un fichier.
const PREFIX = 'glab2_';
const FORMAT = 'guitare-lab-sauvegarde';

export function exportData() {
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith(PREFIX)) data[k] = localStorage.getItem(k);
  }
  return JSON.stringify({ format: FORMAT, version: 1, date: new Date().toISOString(), data }, null, 1);
}

// Vérifie un fichier de sauvegarde. Renvoie { date, data, favs, days } ou lance une erreur lisible.
export function readBackup(text) {
  let b;
  try { b = JSON.parse(text); } catch { throw new Error('Ce fichier n\'est pas une sauvegarde Guitare Lab.'); }
  if (!b || b.format !== FORMAT || !b.data || typeof b.data !== 'object') throw new Error('Ce fichier n\'est pas une sauvegarde Guitare Lab.');
  const data = {};
  for (const [k, v] of Object.entries(b.data)) {
    if (!k.startsWith(PREFIX) || typeof v !== 'string') continue;
    try { JSON.parse(v); data[k] = v; } catch {} // une entrée abîmée est ignorée, le reste est gardé
  }
  if (!Object.keys(data).length) throw new Error('Cette sauvegarde est vide.');
  const get = (k, d) => data[PREFIX + k] ? JSON.parse(data[PREFIX + k]) ?? d : d;
  const favs = get('favs', []);
  return { date: new Date(b.date), data, favs: Array.isArray(favs) ? favs.length : 0, days: Object.keys(get('journal', {}).days || {}).length };
}

// Remplace les données de l'app par celles de la sauvegarde ; en cas d'échec, l'état précédent est remis.
export function restore(backup) {
  const before = JSON.parse(exportData()).data;
  const put = data => {
    Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).forEach(k => localStorage.removeItem(k));
    Object.entries(data).forEach(([k, v]) => localStorage.setItem(k, v));
  };
  try { put(backup.data); } catch (e) { put(before); throw e; }
}

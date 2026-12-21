// Accordeur chromatique par micro (autocorrélation).
import { getCtx, audioSession } from './audio.js';
import { SHARP } from './theory.js';

let stream = null, raf = null, analyser = null;

export async function startTuner(onPitch) {
  const ctx = getCtx();
  audioSession('play-and-record');
  stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  const src = ctx.createMediaStreamSource(stream);
  analyser = ctx.createAnalyser(); analyser.fftSize = 4096;
  src.connect(analyser);
  const buf = new Float32Array(analyser.fftSize);
  let smooth = null;
  const loop = () => {
    analyser.getFloatTimeDomainData(buf);
    const f = autoCorrelate(buf, ctx.sampleRate);
    if (f > 0) {
      smooth = smooth ? smooth * 0.7 + f * 0.3 : f;
      const midi = 69 + 12 * Math.log2(smooth / 440);
      const n = Math.round(midi);
      onPitch({ freq: smooth, note: SHARP[((n % 12) + 12) % 12], octave: Math.floor(n / 12) - 1, cents: Math.round((midi - n) * 100) });
    }
    raf = requestAnimationFrame(loop);
  };
  loop();
}
export function stopTuner() {
  if (raf) cancelAnimationFrame(raf);
  if (stream) stream.getTracks().forEach(t => t.stop());
  if (stream) audioSession('playback');
  stream = null; raf = null;
}
function autoCorrelate(b, sr) {
  const n = b.length;
  let rms = 0; for (let i = 0; i < n; i++) rms += b[i] * b[i];
  if (Math.sqrt(rms / n) < 0.01) return -1;
  // ne garder que la zone utile du signal
  let r1 = 0, r2 = n - 1; const th = 0.2;
  for (let i = 0; i < n / 2; i++) if (Math.abs(b[i]) < th) { r1 = i; break; }
  for (let i = 1; i < n / 2; i++) if (Math.abs(b[n - i]) < th) { r2 = n - i; break; }
  const x = b.slice(r1, r2), m = x.length;
  const c = new Float32Array(m);
  for (let i = 0; i < m; i++) for (let j = 0; j < m - i; j++) c[i] += x[j] * x[j + i];
  let d = 0; while (d < m - 1 && c[d] > c[d + 1]) d++;
  let maxv = -1, maxp = -1;
  for (let i = d; i < m; i++) if (c[i] > maxv) { maxv = c[i]; maxp = i; }
  if (maxp <= 0) return -1;
  const x1 = c[maxp - 1], x2 = c[maxp], x3 = c[maxp + 1] ?? x2;
  const a = (x1 + x3 - 2 * x2) / 2, bb = (x3 - x1) / 2;
  const T0 = a ? maxp - bb / (2 * a) : maxp;
  const f = sr / T0;
  return f > 60 && f < 1400 ? f : -1;
}

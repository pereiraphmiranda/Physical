'use client';
// Descanso com som, vibração e aviso
import { useSyncExternalStore } from 'react';
import { cfg } from './store';
let r = null, ctx, tm; const subs = new Set();
const load = () => { if (r === null && typeof window !== 'undefined') { try { r = JSON.parse(localStorage.getItem('phys_rest')) || false; if (r && r.end < Date.now()) r = false; if (r) arm(); } catch { r = false; } } return r || null; };
const set = (v) => { r = v || false; try { v ? localStorage.setItem('phys_rest', JSON.stringify(v)) : localStorage.removeItem('phys_rest'); } catch {} arm(); subs.forEach((f) => f()); };
function arm() { clearTimeout(tm); if (r) tm = setTimeout(done, Math.max(0, r.end - Date.now())); }
export const useRest = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), load, () => null);
export const startRest = (sec) => { unlock(); sec > 0 ? set({ end: Date.now() + sec * 1000, total: sec }) : set(null); };
export const addRest = (s) => { load(); if (r) { const end = r.end + s * 1000; end <= Date.now() ? set(null) : set({ end, total: Math.max(r.total + s, 1) }); } };
export const stopRest = () => set(null);
export const unlock = () => { try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch {} };
export function beep(notes = [880, 880, 1320], vol = cfg().vol) {
  if (!vol) return; unlock(); if (!ctx) return;
  notes.forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.2; o.frequency.value = f; g.gain.setValueAtTime(vol * 0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.2); });
}
export const buzz = (p) => cfg().vibrate && navigator.vibrate?.(p);
function done() {
  const late = r && Date.now() - r.end > 4000; set(null); if (late) return;
  beep(); buzz([200, 100, 200, 100, 400]);
  if (cfg().notify && document.hidden && typeof Notification !== 'undefined' && Notification.permission === 'granted') navigator.serviceWorker?.ready.then((s) => s.showNotification('Descanso terminou', { body: 'Hora da próxima série.', icon: '/icon-braco-192.png', tag: 'rest', vibrate: [200, 100, 200] }));
}

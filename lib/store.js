'use client';
// Dados primeiro no aparelho (IndexedDB), depois na nuvem. Sem internet, tudo fica na fila "outbox".
import { useSyncExternalStore } from 'react';
import { supabase } from './supabase';
import { fem } from './user';

let db = null, uid = null, ver = 0, syncing = false, again = false;
const mem = new Map(); // kind -> Map(id -> data)
const subs = new Set();
export const status = { sync: 'ok', pending: 0 };
const bump = () => { ver++; subs.forEach((f) => f()); };
export const useStore = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => ver, () => 0);

const p = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const st = (name, mode = 'readonly') => db.transaction(name, mode).objectStore(name);
const bucket = (k) => mem.get(k) || mem.set(k, new Map()).get(k);

export async function open(userId) {
  if (uid === userId && db) return;
  uid = userId; mem.clear(); act = undefined;
  const r = indexedDB.open('physical-' + uid, 1);
  r.onupgradeneeded = () => { for (const n of ['items', 'outbox', 'blobs', 'kv']) r.result.createObjectStore(n); };
  db = await p(r);
  for (const it of await p(st('items').getAll())) if (!it.deleted) bucket(it.kind).set(it.id, it.data);
  status.pending = await p(st('outbox').count());
  bump();
  sync();
}
export const all = (kind) => [...bucket(kind).values()];
export const get = (kind, id) => bucket(kind).get(id);
export const myId = () => uid;
const SHARED = new Set(['post', 'react', 'comment', 'duo']); // visíveis para a dupla
export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export async function put(kind, data, id = data.id) {
  const d = { ...data, id, ...(SHARED.has(kind) ? { by: uid } : {}) };
  bucket(kind).set(id, d); bump();
  await write({ kind, id, data: d, deleted: false });
  return d;
}
export async function del(kind, id, keep = {}) {
  bucket(kind).delete(id); bump();
  if (kind === 'photo') await p(st('blobs', 'readwrite').delete(id));
  await write({ kind, id, data: keep, deleted: true });
}
async function write(it) {
  const t = db.transaction(['items', 'outbox'], 'readwrite'), key = it.kind + ':' + it.id;
  t.objectStore('items').put(it, key);
  t.objectStore('outbox').put({ ...it, v: Math.random() }, key);
  await new Promise((ok, no) => { t.oncomplete = ok; t.onerror = () => no(t.error); });
  status.pending = await p(st('outbox').count());
  sync();
}

export async function sync() {
  if (!db || !navigator.onLine) return;
  if (syncing) { again = true; return; }
  syncing = true;
  try {
    const { data: s } = await supabase.auth.getSession();
    if (!s.session) return;
    // envia
    const keys = await p(st('outbox').getAllKeys()), vals = await p(st('outbox').getAll());
    for (let i = 0; i < vals.length; i += 100) {
      const part = vals.slice(i, i + 100);
      for (const it of part) if (it.kind === 'photo') {
        const path = `${uid}/${it.id}.jpg`;
        if (it.deleted) await supabase.storage.from('physical-photos').remove([path]);
        else {
          const b = await p(st('blobs').get(it.id));
          if (b) { const { error } = await supabase.storage.from('physical-photos').upload(path, b, { upsert: true, contentType: 'image/jpeg' }); if (error) throw error; }
        }
      }
      for (const it of part) if (it.kind === 'post') for (const ph of it.data.photos || []) { // cópia da foto visível para a dupla
        const path = `duo/${uid}/${ph}.jpg`;
        if (it.deleted) { await supabase.storage.from('physical-photos').remove([path]); continue; }
        const b = (await p(st('blobs').get(ph))) || (await supabase.storage.from('physical-photos').download(`${uid}/${ph}.jpg`)).data;
        if (b) { const { error } = await supabase.storage.from('physical-photos').upload(path, b, { upsert: true, contentType: 'image/jpeg' }); if (error) throw error; }
      }
      const { error } = await supabase.from('physical_items').upsert(part.map(({ kind, id, data, deleted }) => ({ user_id: uid, kind, id, data, deleted })), { onConflict: 'user_id,kind,id' });
      if (error) throw error;
      for (let j = 0; j < part.length; j++) {
        const o = st('outbox', 'readwrite'), k = keys[i + j], now = await p(o.get(k));
        if (now && now.v === part[j].v) await p(o.delete(k));
      }
    }
    // recebe
    let last = (await p(st('kv').get('last'))) || '1970-01-01', changed = false;
    // volta 30 s para não perder algo que o outro gravou no mesmo instante
    if (last > '1971') last = new Date(new Date(last).getTime() - 30000).toISOString();
    for (;;) {
      const { data, error } = await supabase.from('physical_items').select('user_id,kind,id,data,deleted,updated_at').gt('updated_at', last).order('updated_at').limit(500);
      if (error) throw error;
      const wait = new Set(await p(st('outbox').getAllKeys()));
      for (const r of data) {
        last = r.updated_at;
        const key = r.kind + ':' + r.id;
        if (wait.has(key)) continue;
        if (SHARED.has(r.kind)) r.data = { ...r.data, by: r.user_id };
        const cur = bucket(r.kind).get(r.id); if (r.deleted ? !cur : cur && JSON.stringify(cur) === JSON.stringify(r.data)) continue;
        await p(st('items', 'readwrite').put({ kind: r.kind, id: r.id, data: r.data, deleted: r.deleted }, key));
        r.deleted ? bucket(r.kind).delete(r.id) : bucket(r.kind).set(r.id, r.data);
        changed = true;
      }
      await p(st('kv', 'readwrite').put(last, 'last'));
      if (data.length < 500) break;
    }
    status.sync = 'ok';
    status.pending = await p(st('outbox').count());
    if (changed) bump();
  } catch (e) { status.sync = 'erro'; console.warn('sync', e); }
  finally { syncing = false; bump(); if (again) { again = false; sync(); } }
}
if (typeof window !== 'undefined') {
  window.addEventListener('online', sync);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && sync());
}

// Fotos: reduzidas no aparelho antes de subir
export async function addPhoto(file, extra) {
  const img = await createImageBitmap(file), k = Math.min(1, 1280 / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.82)), id = newId();
  await p(st('blobs', 'readwrite').put(blob, id));
  return put('photo', { id, ...extra });
}
const urls = new Map();
export async function photoUrl(id, by) {
  if (urls.has(id)) return urls.get(id);
  let b = await p(st('blobs').get(id));
  if (!b) {
    const { data } = await supabase.storage.from('physical-photos').download(by && by !== uid ? `duo/${by}/${id}.jpg` : `${uid}/${id}.jpg`);
    if (!data) return null;
    b = data; await p(st('blobs', 'readwrite').put(b, id));
  }
  const u = URL.createObjectURL(b); urls.set(id, u); return u;
}

// Configurações
export const DEF = { id: 'main', unit: 'kg', rest: 90, vol: 0.6, vibrate: true, notify: false, prev: 'any', warm: [[40, 10], [60, 6], [80, 3]], warmCount: false, awake: true, bar: 20, plates: [25, 20, 15, 10, 5, 2.5, 1.25], rpe: false, superScroll: true, inline: true, livePR: true, weekGoal: 3 };
export const cfg = () => ({ ...DEF, ...(get('settings', 'main') || {}) });
export const setCfg = (x) => put('settings', { ...cfg(), ...x });

// Treino em andamento: salvo a cada toque, sobrevive a fechar o app
let act;
const AK = () => (fem() ? 'phys_active_s' : 'phys_active');
export const active = () => {
  if (act === undefined && typeof window !== 'undefined') { try { act = JSON.parse(localStorage.getItem(AK())) || null; } catch { act = null; } }
  return act || null;
};
export function setActive(w) {
  act = w; try { w ? localStorage.setItem(AK(), JSON.stringify(w)) : localStorage.removeItem(AK()); } catch {}
  bump();
}
export const edit = (fn) => { const w = structuredClone(active()); fn(w); setActive(w); };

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

const bucket = (k) => mem.get(k) || mem.set(k, new Map()).get(k);

// ---- Memória do aparelho. O Android pode derrubar a conexão com o app parado: aqui ela é refeita sozinha.
const limit = (pr, ms, n) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('tempo esgotado: ' + n)), ms); pr.then((v) => { clearTimeout(t); ok(v); }, (e) => { clearTimeout(t); no(e); }); });
let opening = null;
function conn() {
  if (db) return Promise.resolve(db);
  return (opening ||= limit(new Promise((ok, no) => {
    const r = indexedDB.open('physical-' + uid, 1);
    r.onupgradeneeded = () => { for (const n of ['items', 'outbox', 'blobs', 'kv']) r.result.createObjectStore(n); };
    r.onsuccess = () => { const d = r.result; d.onclose = () => { if (db === d) db = null; }; d.onversionchange = () => { d.close(); if (db === d) db = null; }; ok(d); };
    r.onerror = () => no(r.error);
  }), 6000, 'abrir').then((d) => (db = d)).finally(() => { opening = null; }));
}
async function tx(stores, mode, fn) { // tenta de novo com conexão nova antes de desistir
  let err;
  for (let i = 0; i < 3; i++) {
    try {
      const d = await conn();
      return await limit(new Promise((ok, no) => {
        const t = d.transaction(stores, mode); let req;
        t.oncomplete = () => ok(req?.result); t.onerror = t.onabort = () => no(t.error || new Error('gravação cancelada'));
        req = fn(t);
      }), 6000, 'gravar');
    } catch (e) { err = e; const old = db; db = null; try { old?.close(); } catch {} await new Promise((r) => setTimeout(r, 150 * (i + 1))); }
  }
  throw err;
}
const idb = {
  get: (s, k) => tx(s, 'readonly', (t) => t.objectStore(s).get(k)),
  all: (s) => tx(s, 'readonly', (t) => t.objectStore(s).getAll()),
  keys: (s) => tx(s, 'readonly', (t) => t.objectStore(s).getAllKeys()),
  put: (s, v, k) => tx(s, 'readwrite', (t) => { t.objectStore(s).put(v, k); }),
  del: (s, k) => tx(s, 'readwrite', (t) => { t.objectStore(s).delete(k); }),
};
// ---- Segunda via: se a memória principal falhar, a fila vai para o localStorage
const FK = () => 'phys_fila_' + uid;
const spare = () => { try { return JSON.parse(localStorage.getItem(FK())) || {}; } catch { return {}; } };
const setSpare = (o) => (Object.keys(o).length ? localStorage.setItem(FK(), JSON.stringify(o)) : localStorage.removeItem(FK()));
const photos = new Map(); // fotos ainda não gravadas no aparelho
const blobOf = async (id) => photos.get(id) || idb.get('blobs', id).catch(() => null);
const count = async () => { status.pending = Object.keys(spare()).length + (await idb.keys('outbox').then((k) => k.length, () => 0)); };

export async function open(userId) {
  if (uid === userId) return;
  try { db?.close(); } catch {}
  db = null; uid = userId; mem.clear(); act = undefined;
  try { for (const it of await idb.all('items')) if (!it.deleted) bucket(it.kind).set(it.id, it.data); } catch (e) { console.warn('memória do aparelho', e); }
  for (const it of Object.values(spare())) it.deleted ? bucket(it.kind).delete(it.id) : bucket(it.kind).set(it.id, it.data);
  await count();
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
  if (kind === 'photo') { photos.delete(id); await idb.del('blobs', id).catch(() => {}); }
  await write({ kind, id, data: keep, deleted: true });
}
async function write(it) {
  const key = it.kind + ':' + it.id, q = { ...it, v: Math.random() };
  try {
    await tx(['items', 'outbox'], 'readwrite', (t) => { t.objectStore('items').put(it, key); t.objectStore('outbox').put(q, key); });
    const o = spare(); if (o[key]) { delete o[key]; setSpare(o); }
  } catch (e) { console.warn('usando a segunda via', e); setSpare({ ...spare(), [key]: q }); }
  await count();
  sync();
}
const BK = 'physical-photos';
async function sendPhoto(it) {
  const files = supabase.storage.from(BK), chk = ({ error }) => { if (error) throw error; };
  if (it.kind === 'photo') {
    const path = `${uid}/${it.id}.jpg`;
    if (it.deleted) return void (await files.remove([path]));
    const b = await blobOf(it.id);
    if (b) chk(await files.upload(path, b, { upsert: true, contentType: 'image/jpeg' }));
  } else for (const ph of it.data.photos || []) { // cópia da foto visível para a dupla
    const path = `duo/${uid}/${ph}.jpg`;
    if (it.deleted) { await files.remove([path]); continue; }
    const b = (await blobOf(ph)) || (await files.download(`${uid}/${ph}.jpg`)).data;
    if (b) chk(await files.upload(path, b, { upsert: true, contentType: 'image/jpeg' }));
  }
}
export async function sync() {
  if (!uid || !navigator.onLine) return;
  if (syncing) { again = true; return; }
  syncing = true;
  const me = uid;
  try {
    const { data: s } = await supabase.auth.getSession();
    if (s.session?.user.id !== me) return;
    // envia: o texto primeiro, para uma foto com problema nunca segurar um treino
    const q = Object.values({ ...Object.fromEntries((await idb.all('outbox').catch(() => [])).map((x) => [x.kind + ':' + x.id, x])), ...spare() });
    for (let i = 0; i < q.length; i += 100) {
      const { error } = await supabase.from('physical_items').upsert(q.slice(i, i + 100).map(({ kind, id, data, deleted }) => ({ user_id: me, kind, id, data, deleted })), { onConflict: 'user_id,kind,id' });
      if (error) throw error;
    }
    let bad = null;
    for (const it of q) {
      const key = it.kind + ':' + it.id;
      if (it.kind === 'photo' || it.kind === 'post') { try { await sendPhoto(it); } catch (e) { bad = e; console.warn('foto', e); continue; } }
      const o = spare(); if (o[key]?.v === it.v) { delete o[key]; setSpare(o); }
      await tx('outbox', 'readwrite', (t) => { const st = t.objectStore('outbox'), r = st.get(key); r.onsuccess = () => { if (r.result?.v === it.v) st.delete(key); }; }).catch(() => {});
    }
    // recebe
    let last = (await idb.get('kv', 'last').catch(() => null)) || '1970-01-01', changed = false;
    // volta 30 s para não perder algo que o outro gravou no mesmo instante
    if (last > '1971') last = new Date(new Date(last).getTime() - 30000).toISOString();
    for (;;) {
      const { data, error } = await supabase.from('physical_items').select('user_id,kind,id,data,deleted,updated_at').gt('updated_at', last).order('updated_at').limit(500);
      if (error) throw error;
      if (uid !== me) return;
      const wait = new Set([...(await idb.keys('outbox').catch(() => [])), ...Object.keys(spare())]), save = [];
      for (const r of data) {
        last = r.updated_at;
        const key = r.kind + ':' + r.id;
        if (wait.has(key)) continue;
        if (SHARED.has(r.kind)) r.data = { ...r.data, by: r.user_id };
        const cur = bucket(r.kind).get(r.id);
        save.push([{ kind: r.kind, id: r.id, data: r.data, deleted: r.deleted }, key]);
        if (r.deleted ? !cur : cur && JSON.stringify(cur) === JSON.stringify(r.data)) continue;
        r.deleted ? bucket(r.kind).delete(r.id) : bucket(r.kind).set(r.id, r.data);
        changed = true;
      }
      const upto = last;
      await tx(['items', 'kv'], 'readwrite', (t) => { save.forEach(([v, k]) => t.objectStore('items').put(v, k)); if (data.length) t.objectStore('kv').put(upto, 'last'); }).catch(() => {});
      if (data.length < 500) break;
    }
    status.sync = bad ? 'erro' : 'ok';
    if (changed) bump();
  } catch (e) { status.sync = 'erro'; console.warn('sync', e); }
  finally { await count().catch(() => {}); syncing = false; bump(); if (again) { again = false; sync(); } }
}
if (typeof window !== 'undefined') {
  window.addEventListener('online', sync);
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && sync());
}

// Fotos: lidas e reduzidas na hora em que são escolhidas (depois o Android pode negar o acesso ao arquivo)
const viaImg = (blob) => new Promise((ok, no) => { const u = URL.createObjectURL(blob), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('formato não aceito')); }; i.src = u; });
const draw = async (blob) => { try { return await createImageBitmap(blob); } catch { return viaImg(blob); } };
export async function prepPhoto(file) {
  let buf;
  try { buf = await file.arrayBuffer(); } catch { await new Promise((r) => setTimeout(r, 400)); buf = await file.arrayBuffer(); }
  if (!buf.byteLength) throw new Error('arquivo vazio');
  const tag = String.fromCharCode(...new Uint8Array(buf.slice(4, 12))), heic = /^ftyp(hei|hev|mif1|msf1)/.test(tag);
  const raw = new Blob([buf], { type: heic ? 'image/heic' : file.type || 'image/jpeg' });
  let img;
  try { img = await draw(raw); }
  catch (e) { // foto HEIC (padrão em muitos celulares): converte no próprio aparelho
    if (!heic) throw e;
    const { heicTo } = await import('heic-to');
    img = await draw(await heicTo({ blob: raw, type: 'image/jpeg', quality: 0.9 }));
  }
  const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, k = Math.min(1, 1280 / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); img.close?.();
  const out = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.82));
  if (out) return out;
  if (raw.size < 5e6 && /jpeg|png|webp/.test(raw.type)) return raw;
  throw new Error('não deu para reduzir');
}
export async function addPhoto(blob, extra) { // recebe a foto já preparada
  const id = newId();
  photos.set(id, blob); await idb.put('blobs', blob, id).catch((e) => console.warn('foto', e));
  return put('photo', { id, ...extra });
}
const urls = new Map();
export async function photoUrl(id, by) {
  if (urls.has(id)) return urls.get(id);
  let b = await blobOf(id);
  if (!b) {
    const { data } = await supabase.storage.from('physical-photos').download(by && by !== uid ? `duo/${by}/${id}.jpg` : `${uid}/${id}.jpg`);
    if (!data) return null;
    b = data; await idb.put('blobs', b, id).catch(() => {});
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
export const edit = (fn) => { const w = structuredClone(active()); fn(w); w.last = Date.now(); setActive(w); };

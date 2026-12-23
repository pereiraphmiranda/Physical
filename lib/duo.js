// Dupla: publicações e foguinho. O foguinho conta semanas seguidas em que os dois bateram a meta de dias publicados.
import { all, get, put, del, myId } from './store';
import { user, other } from './user';
import { ex, totals, muscles, setText, weekStart, iso, W, unit, workouts, e1rm } from './calc';

export const mine = (x) => x.by === myId();
export const who = (x) => (mine(x) ? user() : other());
export const posts = () => all('post').sort((a, b) => b.at - a.at);
const nextWeek = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + 7 * n); return d.getTime(); };
export function goalOf(week) { // a meta nova vale a partir da semana marcada, sem mexer nas anteriores
  const k = iso(week), l = all('duo').filter((d) => d.week <= k).sort((a, b) => b.week.localeCompare(a.week) || b.at - a.at);
  return l[0]?.g || 3;
}
export function setGoal(g) {
  const antes = all('post').some((p) => p.day < iso(weekStart())), week = iso(antes ? nextWeek(weekStart(), 1) : weekStart());
  put('duo', { id: `meta_${week}_${myId()}`, week, g, at: Date.now() });
  return antes;
}
export function days(week) { // dias publicados na semana, por pessoa
  const a = iso(week), b = iso(nextWeek(week, 1)), o = { me: new Set(), you: new Set() };
  for (const p of all('post')) if (p.type !== 'semana' && p.day >= a && p.day < b) o[mine(p) ? 'me' : 'you'].add(p.day);
  return o;
}
const hit = (w) => { const d = days(w), g = goalOf(w); return d.me.size >= g && d.you.size >= g; };
export function flame() {
  const w = weekStart(), now = hit(w); let n = now ? 1 : 0, t = nextWeek(w, -1);
  while (hit(t)) { n++; t = nextWeek(t, -1); }
  return { n, now, goal: goalOf(w), next: goalOf(nextWeek(w, 1)), ...days(w) };
}
export function snapshot(w, cap = w.note) {
  const t = totals(w);
  return {
    id: 'p_' + w.id, wid: w.id, type: 'treino', n: w.n, day: w.day, cap: cap || '', dur: t.dur, vol: W(t.vol), un: unit(), sets: t.sets, prs: t.prs, mus: muscles([w]), photos: w.photos || [],
    ex: w.ex.map((e) => { const x = ex(e.id), s = e.sets.filter((k) => k.k !== 'w'), b = [...(s.length ? s : e.sets)].sort((p, q) => e1rm(q.kg, q.reps) - e1rm(p.kg, p.reps) || (q.reps || 0) - (p.reps || 0) || (q.sec || 0) - (p.sec || 0))[0]; return { n: x.n, s: s.length || e.sets.length, b: setText(x, b) }; }),
  };
}
export const publish = (w, cap) => { const old = get('post', 'p_' + w.id); return put('post', { ...snapshot(w, cap ?? old?.cap), at: old?.at || Date.now() }); };
export const unpublish = (p) => { all('comment').filter((c) => c.post === p.id && mine(c)).forEach((c) => del('comment', c.id)); if (p.type === 'checkin') (p.photos || []).forEach((id) => del('photo', id)); return del('post', p.id, { photos: p.photos }); };
export function weekPost(cap) {
  const w = weekStart(), l = workouts().filter((k) => k.start >= w), t = l.map(totals), s = (k) => t.reduce((a, b) => a + b[k], 0);
  return put('post', { id: `s_${iso(w)}_${myId()}`, type: 'semana', n: 'Minha semana', day: iso(), cap, dur: s('dur'), vol: W(s('vol')), un: unit(), sets: s('sets'), prs: s('prs'), qt: l.length, mus: muscles(l), photos: [], ex: [], at: Date.now() });
}
const SK = () => 'phys_seen_' + myId();
export const seen = () => { try { localStorage.setItem(SK(), String(Date.now())); } catch {} };
export function news() { let s = 0; try { s = +localStorage.getItem(SK()) || 0; } catch {} return ['post', 'react', 'comment'].flatMap(all).filter((x) => !mine(x) && x.at > s).length; }
export const weekDays = () => Array.from({ length: 7 }, (_, i) => { const d = new Date(weekStart()); d.setDate(d.getDate() + i); return iso(d); });
export const left = () => 7 - ((new Date().getDay() + 6) % 7);

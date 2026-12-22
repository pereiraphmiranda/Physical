'use client';
import { useEffect, useState } from 'react';
import { MoreVertical, Trash2, Pencil, Repeat, ListPlus, Trophy, Flame } from 'lucide-react';
import { ex, totals, fvol, fdur, fdate, setText, muscles, fpr, PRN, workouts, iso, nf, KIND } from '../lib/calc';
import { get, put, del, newId, useStore, photoUrl } from '../lib/store';
import { back, push, toast } from '../lib/nav';
import { publish, unpublish } from '../lib/duo';
import { Page, Stats, Body, Thumb, menu, ask } from './ui';
import { Detail } from './Exercicios';

export function Photo({ id, by, ...p }) { const [u, setU] = useState(null); useEffect(() => { let on = true; photoUrl(id, by).then((x) => on && setU(x)).catch(() => {}); return () => { on = false; }; }, [id]); return u ? <img src={u} alt="" {...p} /> : <span style={{ ...p.style, background: 'var(--line)' }} />; }
export const WCard = ({ w }) => { const t = totals(w); return <button className="card" onClick={() => push(WorkoutView, { id: w.id })}><div className="row sp"><h3 className="el">{w.n}</h3><span className="sm mut mono" style={{ flex: 'none' }}>{fdate(w.start)}</span></div><p className="sm mut el">{w.ex.map((e) => ex(e.id).n).join(', ')}</p><div className="row sm mono" style={{ gap: 18 }}><span>{fdur(t.dur)}</span><span>{fvol(t.vol)}</span><span>{t.sets} séries</span>{!!t.prs && <span className="g row" style={{ gap: 5 }}><Trophy size={14} />{t.prs}</span>}</div></button>; };
export function WorkoutView({ id }) {
  useStore();
  const w = get('workout', id);
  if (!w) return <Page title="Treino"><p className="mut">Este treino foi apagado.</p></Page>;
  const t = totals(w);
  const opts = () => menu(w.n, [
    [Repeat, 'Fazer de novo', () => import('./Live').then((m) => m.begin(m.fromWorkout(w)))],
    [ListPlus, 'Salvar como rotina', () => { put('routine', { id: newId(), n: w.n, folder: null, days: [], ex: w.ex.map((e) => ({ id: e.id, rest: e.rest, ss: e.ss, sets: e.sets.map((s) => ({ k: s.k, kg: s.kg, sec: s.sec, rmin: s.reps, rmax: s.reps })) })) }); toast('Rotina criada'); }],
    !get('post', 'p_' + id) && w.start > Date.now() - 7 * 864e5 && [Flame, 'Publicar na Dupla', () => { publish(w); toast('Publicado na Dupla'); }],
    [Pencil, 'Editar', () => push(Edit, { id })],
    [Trash2, 'Apagar treino', () => ask({ title: 'Apagar treino?', text: 'As séries e recordes deste dia somem do histórico.', yes: 'Apagar', danger: true, onYes: () => back(() => { const q = get('post', 'p_' + id); if (q) unpublish(q); (w.photos || []).forEach((p) => del('photo', p)); del('workout', id); }) }), true],
  ]);
  return <Page title={fdate(w.start, { weekday: 'long', day: '2-digit', month: 'long' })} right={<button className="ib" aria-label="Opções do treino" onClick={opts}><MoreVertical size={20} /></button>}>
    <h1>{w.n}</h1>{w.note && <p className="mut" style={{ whiteSpace: 'pre-wrap' }}>{w.note}</p>}
    <Stats items={[['Duração', fdur(t.dur)], ['Volume', fvol(t.vol)], ['Séries', t.sets], ['Início', new Date(w.start).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })]]} />
    {!!w.photos?.length && <div className="ph">{w.photos.map((p) => <Photo key={p} id={p} style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', borderRadius: 9 }} />)}</div>}
    {w.musc && <Body data={muscles([w])} />}
    {!!w.prs?.length && <div className="card"><h2>Recordes</h2>{w.prs.map((p, i) => <div className="row sp" key={i}><span className="col f1"><span>{ex(p.ex).n}</span><span className="xs mut">{PRN[p.t]}</span></span><span className="mono g">{fpr(p.t, p.v)}</span></div>)}</div>}
    {w.ex.map((e, i) => { const x = ex(e.id); let n = 0; return <div className={'card' + (e.ss ? ' ss' : '')} key={i}><button className="row" onClick={() => push(Detail, { id: e.id })}><Thumb x={x} /><h3 className="f1">{x.n}</h3></button>{e.note && <p className="sm mut">{e.note}</p>}<div>{e.sets.map((s, k) => <div className="row sp sm" style={{ minHeight: 30 }} key={k}><span className="mut">{s.k === 'w' ? 'Aquecimento' : `Série ${++n}${s.k !== 'n' ? ', ' + KIND[s.k].toLowerCase() : ''}`}</span><span className="mono">{setText(x, s)}{s.rpe ? ' @' + nf(s.rpe) : ''}</span></div>)}</div></div>; })}
  </Page>;
}
function Edit({ id }) {
  const o = get('workout', id), [w, setW] = useState(() => structuredClone(o)), [v, setV] = useState({ n: o.n, start: o.start, min: String(Math.round(o.dur / 60)), note: o.note || '' }), [M, setM] = useState(null);
  useEffect(() => { Promise.all([import('./Editor'), import('./Live')]).then(([a, b]) => setM({ Editor: a.default, SaveForm: b.SaveForm, prsOf: b.prsOf })); }, []);
  if (!M) return null;
  const save = () => {
    const exs = w.ex.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done && (s.reps || s.sec || s.km)) })).filter((e) => e.sets.length);
    if (!exs.length) return toast('Deixe pelo menos uma série preenchida');
    const n = { ...o, ...v, dur: (+v.min || 1) * 60, day: iso(v.start), ex: exs, musc: exs.some((e) => ex(e.id).m !== 'cardio') };
    delete n.min; n.prs = M.prsOf(n, workouts().filter((k) => k.id !== id && k.start < n.start));
    put('workout', n); if (get('post', 'p_' + id)) publish(n); back();
  };
  return <Page title="Editar treino" right={<button className="btn p s" style={{ width: 'auto' }} onClick={save}>Salvar</button>}><M.SaveForm v={v} set={setV} /><M.Editor w={w} mode="edit" set={(f) => setW((d) => { const n = structuredClone(d); f(n); return n; })} /></Page>;
}

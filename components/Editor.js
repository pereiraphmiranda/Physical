'use client';
// Cartões de exercício usados no treino ao vivo, na edição de treino e na criação de rotina
import { useEffect, useState } from 'react';
import { Check, MoreVertical, Plus, Trash2, Replace, Link2, Unlink, ArrowUpDown, Flame, StickyNote, Pin, Timer, Play, Pause, ChevronUp, ChevronDown, Calculator, TriangleAlert, X } from 'lucide-react';
import { ex, KIND, W, toKg, unit, clock, setText, lastFull, records, sess, prOf, fw, nf, platesFor } from '../lib/calc';
import { cfg, get, put, setCfg, useStore } from '../lib/store';
import { back, push, sheet, toast } from '../lib/nav';
import { startRest, beep, buzz } from '../lib/rest';
import { Num, Time, Thumb, menu, useTick } from './ui';
import { Picker, Detail } from './Exercicios';

const L = { n: null, w: 'A', d: 'D', f: 'F' };
export const blank = (x, last) => (last?.length ? last.filter((s) => s.k !== 'w').map((s) => ({ k: s.k })) : Array.from({ length: x.m === 'cardio' ? 1 : 3 }, () => ({ k: 'n' })));
export const addEx = (w, ids, mode) => ids.forEach((id) => { const x = ex(id); let sets = blank(x, lastFull(id)); if (!sets.length) sets = [{ k: 'n' }]; if (mode === 'edit') sets = sets.map((s) => ({ ...s, done: true })); w.ex.push({ id, rest: x.m === 'cardio' ? 0 : cfg().rest, sets }); });

export default function Editor({ w, set, mode, onPR }) {
  useStore();
  const add = () => push(Picker, { onPick: (ids) => set((d) => addEx(d, ids, mode)) });
  return <>
    {w.ex.map((e, i) => <Card key={(e.key || e.id) + i} {...{ w, e, i, set, mode, onPR }} />)}
    <button className="btn" onClick={add}><Plus size={19} strokeWidth={1.7} />Adicionar exercício</button>
  </>;
}
function Card({ w, e, i, set, mode, onPR }) {
  const x = ex(e.id), c = cfg(), routine = mode === 'routine', meta = get('exmeta', e.id);
  const prev = lastFull(e.id, c.prev === 'routine' ? w.rid : null);
  const up = (f) => set((d) => f(d.ex[i], d));
  const rpe = c.rpe && !routine && x.t !== 'dist' && x.t !== 'time';
  const cols = routine ? { wr: '44px 1fr 1.3fr 40px', bw: '44px 1fr 1.3fr 40px', time: '44px 1fr 40px', dist: '44px 1fr 1fr 40px' }[x.t] : { wr: `36px 1.25fr 1fr 1fr ${rpe ? '46px ' : ''}44px`, bw: `36px 1.25fr 1fr 1fr ${rpe ? '46px ' : ''}44px`, time: '36px 1.1fr 1fr 40px 44px', dist: '36px 1.3fr 1fr 1fr 44px' }[x.t];
  const heads = routine ? { wr: [unit(), 'Repetições'], bw: ['+ ' + unit(), 'Repetições'], time: ['Tempo'], dist: ['km', 'Tempo'] }[x.t] : ['Anterior', ...{ wr: [unit(), 'Reps'], bw: ['+ ' + unit(), 'Reps'], time: ['Tempo', ''], dist: ['km', 'Tempo'] }[x.t], ...(rpe ? ['RPE'] : [])];
  let num = 0;
  const plate = c.bar != null && ['barra', 'barraw'].includes(x.eq) && x.t === 'wr';
  const warm = () => up((d) => {
    const top = d.sets.find((s) => s.k !== 'w'), kg = top?.kg ?? prev?.find((s) => s.k !== 'w')?.kg;
    if (!kg) return toast('Preencha a carga da primeira série');
    const st = x.eq === 'halter' ? 1 : 2.5, min = x.eq === 'barra' ? c.bar : 0;
    d.sets = [...c.warm.map(([p, r]) => ({ k: 'w', kg: Math.max(min, Math.round((kg * p) / 100 / st) * st), reps: routine ? null : r, ...(routine ? { rmin: r, rmax: r } : {}) })), ...d.sets.filter((s) => s.k !== 'w')];
  });
  const opts = () => menu(x.n, [
    [ArrowUpDown, 'Reordenar exercícios', () => sheet(Order, { w, set })],
    [Replace, 'Trocar exercício', () => push(Picker, { single: true, m: x.m, onPick: ([id]) => up((d) => { d.id = id; delete d.key; d.sets = d.sets.map((s) => ({ k: s.k, tr: s.tr?.lo ? s.tr : undefined, rmin: s.rmin, rmax: s.rmax, done: mode === 'edit' })); }) })],
    e.ss ? [Unlink, 'Tirar do superset', () => set((d) => { const g = d.ex[i].ss; d.ex[i].ss = null; const r = d.ex.filter((k) => k.ss === g); if (r.length < 2) r.forEach((k) => (k.ss = null)); })] : w.ex.length > 1 && [Link2, 'Juntar em superset', () => sheet(Super, { w, i, set })],
    x.t === 'wr' && [Flame, 'Adicionar aquecimento', warm],
    [Pin, meta?.note ? 'Editar nota fixa' : 'Criar nota fixa', () => sheet(Pinned, { x })],
    [Trash2, 'Remover', () => set((d) => { d.ex.splice(i, 1); }), true],
  ]);
  return <section className={'card' + (e.ss ? ' ss' : '')} id={'ex' + i}>
    <div className="row"><button className="row f1" onClick={() => push(Detail, { id: e.id })}><Thumb x={x} /><span className="col f1"><span style={{ fontWeight: 500 }}>{x.n}</span>{e.ss && <span className="xs b">Superset {String.fromCharCode(64 + e.ss)}</span>}</span></button><button className="ib" aria-label={'Opções de ' + x.n} onClick={opts}><MoreVertical size={20} /></button></div>
    {!!e.care?.length && <p className="row sm" style={{ color: '#e3b55b', alignItems: 'flex-start', gap: 8 }}><TriangleAlert size={17} style={{ flex: 'none', marginTop: 2 }} />Vá leve e pare se sentir dor ({e.care.join(', ')}).</p>}
    {meta?.note && <button className="row sm mut" onClick={() => sheet(Pinned, { x })}><Pin size={15} />{meta.note}</button>}
    <div className="row"><StickyNote size={16} className="mut" style={{ flex: 'none' }} /><input className="sm" aria-label={'Nota de ' + x.n} style={{ height: 36 }} placeholder={routine ? 'Nota desta rotina' : 'Nota de hoje'} value={e.note || ''} onChange={(v) => up((d) => { d.note = v.target.value; })} /></div>
    {e.rnote && <p className="sm mut">Rotina: {e.rnote}</p>}
    {mode !== 'edit' && <div className="row sp"><button className="row sm b" style={{ minHeight: 40, gap: 7 }} onClick={() => sheet(RestPick, { v: e.rest ?? c.rest, on: (v) => up((d) => { d.rest = v; }) })}><Timer size={17} strokeWidth={1.6} />Descanso: {e.rest === 0 ? 'desligado' : clock(e.rest ?? c.rest)}</button>
      {plate && <button className="row sm mut" style={{ minHeight: 40, gap: 7 }} onClick={() => sheet(Plates, { kg: e.sets.find((s) => !s.done && s.kg)?.kg ?? e.sets.at(-1)?.kg ?? prev?.at(-1)?.kg })}><Calculator size={16} strokeWidth={1.6} />Anilhas</button>}</div>}
    <div className="sets">
      <div className="set h" style={{ gridTemplateColumns: cols }}><span>Série</span>{heads.map((h, k) => <span key={k}>{h}</span>)}<span /></div>
      {e.sets.map((s, j) => {
        if (s.k !== 'w') num++;
        const work = e.sets.slice(0, j).filter((k) => (k.k === 'w') === (s.k === 'w')).length;
        const pv = prev?.filter((k) => (k.k === 'w') === (s.k === 'w'))[work];
        return <Row key={j} {...{ s, j, x, e, i, w, pv, num, cols, routine, rpe, up, set, mode, onPR, c }} />;
      })}
    </div>
    <button className="btn s" onClick={() => up((d) => { const l = d.sets.at(-1); d.sets.push({ k: l?.k === 'w' ? 'n' : l?.k || 'n', kg: l?.kg ?? null, tr: l?.tr, ...(routine ? { rmin: l?.rmin, rmax: l?.rmax, sec: l?.sec, km: l?.km } : {}), done: mode === 'edit' }); })}><Plus size={17} />Adicionar série</button>
  </section>;
}
function Row({ s, j, x, e, i, w, pv, num, cols, routine, rpe, up, set, mode, onPR, c }) {
  const mod = (o) => up((d) => Object.assign(d.sets[j], o));
  const kind = () => menu(`Série ${num}`, [...Object.entries(KIND).map(([k, n]) => [k === 'w' ? Flame : k === s.k ? Check : Plus, n, () => mod({ k })]), [Trash2, 'Apagar série', () => up((d) => { d.sets.splice(j, 1); }), true]].map((a, q) => (q < 4 ? [a[1] === KIND[s.k] ? Check : { w: Flame, n: Plus, d: ChevronDown, f: X }[Object.keys(KIND)[q]], a[1], a[2]] : a)));
  const t = s.tr || (s.rmin ? { lo: s.rmin, hi: s.rmax } : {}), rph = t.lo ? (t.lo === t.hi ? t.lo : `${t.lo}-${t.hi}`) : pv?.reps;
  const fill = () => ({ kg: s.kg ?? pv?.kg ?? null, reps: s.reps ?? (pv?.reps && (!t.lo || pv.reps <= t.hi) ? Math.max(pv.reps, 0) : t.lo) ?? null, sec: s.sec ?? t.sec ?? pv?.sec ?? null, km: s.km ?? pv?.km ?? null });
  const check = () => {
    if (s.done) return mod({ done: false, pr: null });
    const f = fill();
    if ((x.t === 'wr' || x.t === 'bw') && !f.reps) return toast('Preencha as repetições');
    if (x.t === 'wr' && f.kg == null) return toast('Preencha a carga');
    if (x.t === 'time' && !f.sec) return toast('Preencha o tempo');
    if (x.t === 'dist' && !f.sec && !f.km) return toast('Preencha distância ou tempo');
    const n = { ...s, ...f, done: true, t0: null, pr: null };
    if (mode === 'live') {
      buzz(30); if (c.vol) beep([660], c.vol * 0.35);
      const rec = records(e.id); // recordes antigos + séries já feitas hoje
      if (rec.n) { const d = sess(w.ex.filter((k) => k.id === e.id).flatMap((k) => k.sets).filter((k) => k.done && k.k !== 'w')); for (const k of ['kg', 'rm', 'reps', 'sec', 'km']) rec[k] = Math.max(rec[k], d[k]); }
      const pr = prOf(x, n, rec); n.pr = pr.length ? pr.map((p) => p[0]) : null;
      if (pr.length && c.livePR) onPR?.(x, pr);
      const g = e.ss ? w.ex.map((k, q) => [k, q]).filter(([k]) => k.ss === e.ss) : null, at = g ? g.findIndex(([, q]) => q === i) : 0;
      const go = (q) => c.superScroll && setTimeout(() => document.getElementById('ex' + q)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 250);
      const next = g?.slice(at + 1).find(([k]) => k.sets.some((z) => !z.done));
      if (next) go(next[1]);
      else { const sec = e.rest ?? c.rest; if (sec) startRest(sec); const first = g?.find(([k, q]) => q !== i && k.sets.some((z) => !z.done)); if (first) go(first[1]); }
    }
    set((d) => { d.ex[i].sets[j] = n; });
  };
  const run = !!s.t0;
  useTick(run, 250);
  const live = run ? (s.base || 0) + (Date.now() - s.t0) / 1000 : 0, goal = t.sec;
  useEffect(() => { if (run && goal && live >= goal && !s.rang) { beep([1320]); buzz(300); mod({ rang: true }); } });
  const kg = <Num v={W(s.kg)} ph={W(pv?.kg) ?? (x.t === 'bw' ? '–' : 0)} label={`Carga da série ${num}`} on={(v) => mod({ kg: toKg(v) })} />;
  return <div className={'set' + (s.done && mode !== 'routine' ? ' ok' : '')} style={{ gridTemplateColumns: cols }}>
    <button className={'k ' + s.k} aria-label={`Tipo da série: ${KIND[s.k]}`} onClick={kind}>{L[s.k] || num}</button>
    {!routine && <button className="pv" onClick={() => pv && mod({ kg: pv.kg ?? null, reps: pv.reps ?? null, sec: pv.sec ?? null, km: pv.km ?? null })}>{pv ? setText(x, pv).replace(' em ', ' ').replace(/ (kg|lb)/, '') : '–'}</button>}
    {(x.t === 'wr' || x.t === 'bw') && kg}
    {x.t === 'dist' && <Num v={s.km} ph={pv?.km ?? 0} label="Distância" on={(km) => mod({ km })} />}
    {(x.t === 'wr' || x.t === 'bw') && (routine ? <div className="row" style={{ gap: 5 }}><Num int v={s.rmin} ph="mín" label="Mínimo de repetições" on={(rmin) => mod({ rmin })} /><span className="mut">a</span><Num int v={s.rmax} ph="máx" label="Máximo de repetições" on={(rmax) => mod({ rmax })} /></div> : <Num int v={s.reps} ph={rph ?? 0} label={`Repetições da série ${num}`} on={(reps) => mod({ reps })} />)}
    {(x.t === 'time' || x.t === 'dist') && (run ? <span className="mono g" style={{ textAlign: 'center' }}>{clock(live)}</span> : <Time v={s.sec} ph={t.sec ?? pv?.sec} label="Tempo" on={(sec) => mod({ sec })} />)}
    {x.t === 'time' && !routine && (c.inline && !s.done ? <button className="ib" style={{ width: 40 }} aria-label={run ? 'Parar cronômetro' : 'Iniciar cronômetro'} onClick={() => (run ? mod({ t0: null, sec: Math.round(live) }) : (beep([660]), mod({ t0: Date.now(), base: 0, rang: false })))}>{run ? <Pause size={19} /> : <Play size={19} />}</button> : <span />)}
    {rpe && <select aria-label="RPE" value={s.rpe || ''} onChange={(v) => mod({ rpe: +v.target.value || null })}><option value="">–</option>{[6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10].map((r) => <option key={r} value={r}>{nf(r)}</option>)}</select>}
    {routine ? <button className="ib" style={{ width: 40 }} aria-label="Apagar série" onClick={() => up((d) => { d.sets.splice(j, 1); })}><X size={17} /></button> : <button className="ck" aria-label={s.done ? 'Desmarcar série' : 'Concluir série'} aria-pressed={!!s.done} onClick={check}><Check size={20} strokeWidth={2.2} /></button>}
  </div>;
}
function Order({ w, set }) {
  const [l, setL] = useState(w.ex);
  const mv = (i, d) => { const n = [...l], j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; setL(n); };
  return <><h2>Reordenar</h2><div>{l.map((e, i) => <div className="li" key={i + e.id}><span className="f1 el">{ex(e.id).n}</span><button className="ib" aria-label="Subir" onClick={() => mv(i, -1)}><ChevronUp size={20} /></button><button className="ib" aria-label="Descer" onClick={() => mv(i, 1)}><ChevronDown size={20} /></button></div>)}</div><button className="btn p" onClick={() => { set((d) => { d.ex = l; }); back(); }}>Salvar ordem</button></>;
}
function Super({ w, i, set }) {
  const [v, setV] = useState([]);
  return <><h2>Superset</h2><p className="mut">Escolha com quais exercícios juntar. O descanso começa só depois do último.</p><div>{w.ex.map((e, k) => k !== i && <button key={k} className="li" aria-pressed={v.includes(k)} onClick={() => setV(v.includes(k) ? v.filter((q) => q !== k) : [...v, k])}><span className={'f1 ' + (v.includes(k) ? 'g' : '')}>{ex(e.id).n}</span>{v.includes(k) && <Check className="g" size={20} />}</button>)}</div>
    <button className="btn p" disabled={!v.length} onClick={() => { set((d) => { const g = Math.max(0, ...d.ex.map((e) => e.ss || 0)) + 1, all = [i, ...v].sort((a, b) => a - b), m = all.map((k) => ({ ...d.ex[k], ss: g })); const rest = d.ex.filter((_, k) => !all.includes(k)); rest.splice(all[0], 0, ...m); d.ex = rest; }); back(); }}>Juntar</button></>;
}
function Pinned({ x }) {
  const [t, setT] = useState(get('exmeta', x.id)?.note || '');
  return <><h2>Nota fixa</h2><p className="mut">Aparece toda vez que você fizer {x.n}. Boa para regulagem de banco e pegada.</p><textarea className="field" autoFocus value={t} onChange={(e) => setT(e.target.value)} placeholder="Ex.: banco no furo 4" /><button className="btn p" onClick={() => { put('exmeta', { id: x.id, note: t.trim() }); back(); }}>Salvar</button></>;
}
export function RestPick({ v, on }) {
  return <><h2>Descanso</h2><div className="chips w">{[0, 30, 45, 60, 75, 90, 120, 150, 180, 240, 300].map((s) => <button key={s} className="chip mono" aria-pressed={v === s} onClick={() => { on(s); back(); }}>{s ? clock(s) : 'Desligado'}</button>)}</div><label className="lb">Outro tempo<span className="field"><Time v={v} label="Outro tempo" on={(s) => s != null && on(s)} /></span></label><button className="btn" onClick={() => back()}>Pronto</button></>;
}
export function Plates({ kg: k0 }) {
  useStore();
  const c = cfg(), [kg, setKg] = useState(k0 || 60), p = platesFor(kg, c.bar, c.plates);
  return <><h2>Anilhas</h2><div className="row"><label className="lb f1">Carga total ({unit()})<span className="field mono"><Num v={W(kg)} label="Carga total" on={(v) => setKg(toKg(v) || 0)} /></span></label><label className="lb f1">Barra<select className="field" value={c.bar} onChange={(e) => setCfg({ bar: +e.target.value })}>{[0, 5, 8, 10, 12, 15, 20, 25].map((b) => <option key={b} value={b}>{b ? fw(b) : 'Sem barra'}</option>)}</select></label></div>
    <div className="plate" aria-hidden><span style={{ width: 60, height: 6, background: 'var(--line2)', borderRadius: 3 }} />{p.out.map((v, i) => <i key={i} style={{ height: 34 + Math.sqrt(v) * 16 }}>{nf(W(v), 2)}</i>)}<span style={{ width: 24, height: 10, background: 'var(--line2)', borderRadius: 3 }} /></div>
    <p style={{ textAlign: 'center' }}>{kg < c.bar ? 'A carga é menor que a barra.' : p.out.length ? <>De cada lado: <b className="mono g">{p.out.map((v) => nf(W(v), 2)).join(' + ')}</b></> : 'Só a barra.'}{p.rest > 0 && kg >= c.bar && <span className="mut"><br />Faltam {fw(p.rest, 2)} por lado com as suas anilhas.</span>}</p>
    <div><p className="sm mut" style={{ marginBottom: 8 }}>Anilhas que a academia tem</p><div className="chips w">{[25, 20, 15, 10, 5, 2.5, 2, 1.25, 1, 0.5].map((v) => <button key={v} className="chip mono" aria-pressed={c.plates.includes(v)} onClick={() => setCfg({ plates: c.plates.includes(v) ? c.plates.filter((q) => q !== v) : [...c.plates, v] })}>{nf(W(v), 2)}</button>)}</div></div><button className="btn" onClick={() => back()}>Fechar</button></>;
}

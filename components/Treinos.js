'use client';
import { useState } from 'react';
import { Plus, FolderPlus, Folder, MoreVertical, Play, Trash2, Pencil, Copy, ChevronDown, ChevronRight, FolderInput, Settings2, Replace, Ban, Undo2 } from 'lucide-react';
import { ex, clock, fw, MUS, fdate, workouts, muscles, weekStart, totals, fvol, fdur, iso, nf, history, sess } from '../lib/calc';
import { all, get, put, del, newId, useStore } from '../lib/store';
import { back, push, sheet, toast } from '../lib/nav';
import { PROGRAMS } from '../lib/programs';
import { GOALS, LEVELS, GEAR, FOCUS, LIMITS, VARIETY, build, target, toWorkout, options, week, isDeload, RANGE } from '../lib/trainer';
import { Page, Seg, Chips, Toggle, Thumb, Empty, Stats, menu, ask } from './ui';
import { Detail, Picker } from './Exercicios';
import { begin, fromRoutine } from './Live';
import Editor, { RestPick } from './Editor';

export const DN = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const byOrd = (a, b) => (a.ord || 0) - (b.ord || 0) || a.n.localeCompare(b.n, 'pt', { numeric: true });
export default function Treinos() {
  useStore();
  const [t, setT] = useState(get('program', 'main') ? 't' : 'r');
  return <div className="tab"><h1>Treinos</h1><button className="btn p" onClick={() => begin({ n: 'Treino livre' })}><Plus size={19} />Começar treino vazio</button>
    <Seg v={t} on={setT} opts={[['r', 'Rotinas'], ['p', 'Prontos'], ['t', 'Treinador']]} />{t === 'r' ? <Rotinas ir={() => setT('p')} /> : t === 'p' ? <Prontos /> : <Treinador />}</div>;
}
function Rotinas({ ir }) {
  const rs = all('routine').sort(byOrd), fs = all('folder').sort(byOrd), [shut, setShut] = useState({});
  const novaPasta = () => sheet(Nome, { title: 'Nova pasta', onOk: (n) => put('folder', { id: newId(), n, ord: fs.length }) });
  return <><div className="row"><button className="btn s" onClick={() => push(RoutineEdit)}><Plus size={18} />Nova rotina</button><button className="btn s" onClick={novaPasta}><FolderPlus size={18} strokeWidth={1.6} />Nova pasta</button></div>
    {!rs.length && !fs.length && <Empty t="Nenhuma rotina" d="Crie a sua ou comece com um dos programas prontos."><button className="btn s" onClick={ir}>Ver programas prontos</button></Empty>}
    {fs.map((f) => { const l = rs.filter((r) => r.folder === f.id); return <div className="gap" key={f.id}><div className="row"><button className="row f1" style={{ minHeight: 44 }} aria-expanded={!shut[f.id]} onClick={() => setShut({ ...shut, [f.id]: !shut[f.id] })}>{shut[f.id] ? <ChevronRight size={18} /> : <ChevronDown size={18} />}<Folder size={18} strokeWidth={1.5} className="mut" /><span className="f1 el">{f.n}</span><span className="mono sm mut">{l.length}</span></button>
      <button className="ib" aria-label={'Opções da pasta ' + f.n} onClick={() => menu(f.n, [[Plus, 'Nova rotina aqui', () => push(RoutineEdit, { folder: f.id })], [Pencil, 'Renomear', () => sheet(Nome, { title: 'Renomear pasta', v: f.n, onOk: (n) => put('folder', { ...f, n }) })], [Trash2, 'Apagar pasta', () => ask({ title: 'Apagar pasta?', text: l.length ? `As ${l.length} rotinas dela também serão apagadas.` : '', yes: 'Apagar', danger: true, onYes: () => { l.forEach((r) => del('routine', r.id)); del('folder', f.id); } }), true]])}><MoreVertical size={19} /></button></div>{!shut[f.id] && l.map((r) => <RCard key={r.id} r={r} />)}</div>; })}
    {rs.filter((r) => !fs.some((f) => f.id === r.folder)).map((r) => <RCard key={r.id} r={r} />)}</>;
}
function RCard({ r }) {
  const fs = all('folder');
  const opts = () => menu(r.n, [[Pencil, 'Editar', () => push(RoutineEdit, { id: r.id })], [Copy, 'Duplicar', () => put('routine', { ...r, id: newId(), n: r.n + ' (cópia)' })], fs.length > 0 && [FolderInput, 'Mover para pasta', () => menu('Mover para', [...fs.map((f) => [Folder, f.n, () => put('routine', { ...r, folder: f.id })]), [Undo2, 'Sem pasta', () => put('routine', { ...r, folder: null })]])], [Trash2, 'Apagar', () => ask({ title: 'Apagar rotina?', text: 'Os treinos já feitos continuam no histórico.', yes: 'Apagar', danger: true, onYes: () => del('routine', r.id) }), true]]);
  return <div className="card"><div className="row"><button className="f1 col" onClick={() => push(RoutineEdit, { id: r.id })}><h3 className="el">{r.n}</h3><span className="sm mut el">{r.ex.map((e) => ex(e.id).n).join(', ') || 'Sem exercícios'}</span></button><button className="ib" aria-label={'Opções de ' + r.n} onClick={opts}><MoreVertical size={19} /></button></div>{!!r.days?.length && <p className="sm b">{[...r.days].sort().map((d) => DN[d]).join(', ')}</p>}<button className="btn s" onClick={() => begin(fromRoutine(r))}><Play size={16} />Começar</button></div>;
}
export function Nome({ title, v = '', onOk }) { const [t, setT] = useState(v); return <><h2>{title}</h2><div className="field"><input autoFocus aria-label={title} value={t} onChange={(e) => setT(e.target.value)} /></div><button className="btn p" disabled={!t.trim()} onClick={() => { onOk(t.trim()); back(); }}>Salvar</button></>; }
export function RoutineEdit({ id, folder }) {
  const o = id && get('routine', id), [r, setR] = useState(() => structuredClone(o) || { id: newId(), n: '', folder: folder || null, days: [], ex: [], ord: all('routine').length });
  const save = () => { if (!r.n.trim()) return toast('Dê um nome para a rotina'); put('routine', r); back(); };
  return <Page title={id ? 'Editar rotina' : 'Nova rotina'} right={<button className="btn p s" style={{ width: 'auto' }} onClick={save}>Salvar</button>}>
    <input aria-label="Nome da rotina" placeholder="Nome da rotina" style={{ fontFamily: 'Vellane', fontSize: 32, height: 46 }} value={r.n} onChange={(e) => setR({ ...r, n: e.target.value })} />
    <div className="lb"><span className="sm mut" style={{ display: 'block', marginBottom: 8 }}>Dias da semana (opcional, aparece em Hoje)</span><Chips multi v={r.days || []} on={(days) => setR({ ...r, days })} opts={[1, 2, 3, 4, 5, 6, 0].map((d) => [d, DN[d]])} /></div>
    <Editor w={r} mode="routine" set={(f) => setR((d) => { const n = structuredClone(d); f(n); return n; })} /></Page>;
}
function Prontos() {
  const [g, setG] = useState('');
  return <><Chips v={g} on={(v) => setG(v === g ? '' : v)} opts={['Academia', 'Barra', 'Halteres', 'Peso do corpo', 'Kettlebell'].map((k) => [k, k])} />{PROGRAMS.filter((p) => !g || p.gear === g).map((p) => <button className="card" key={p.n} onClick={() => push(Programa, { p })}><h3>{p.n}</h3><p className="sm mut">{p.d}</p><p className="sm mono">{p.days}x por semana, {p.lv.toLowerCase()}, {p.gear.toLowerCase()}</p></button>)}</>;
}
const faixa = (s) => (s.sec ? clock(s.sec) : s.rmin === s.rmax ? s.rmin + ' reps' : `${s.rmin} a ${s.rmax} reps`);
function Programa({ p }) {
  const add = () => { const f = newId(); put('folder', { id: f, n: p.n, ord: all('folder').length }); p.routines.forEach((r, i) => put('routine', { id: newId(), n: r.n, folder: f, days: [], ord: i, ex: structuredClone(r.ex) })); back(); toast('Programa salvo em Rotinas'); };
  return <Page title="Programa"><h1>{p.n}</h1><p className="mut">{p.d}</p>{p.routines.map((r) => <div className="card" key={r.n}><div className="row sp"><h2>{r.n}</h2><button className="ib g" aria-label={'Começar ' + r.n} onClick={() => begin(fromRoutine({ ...r, id: undefined }))}><Play size={20} /></button></div><div>{r.ex.map((e, i) => <button className="li" key={i} onClick={() => push(Detail, { id: e.id })}><Thumb x={ex(e.id)} /><span className="f1 col"><span>{ex(e.id).n}</span><span className="sm mut mono">{e.sets.length} × {faixa(e.sets[0])}{e.ss ? ', superset' : ''}</span></span></button>)}</div></div>)}<div style={{ position: 'sticky', bottom: 20 }}><button className="btn p" onClick={add}>Salvar nas minhas rotinas</button></div></Page>;
}

// ---------- Treinador automático
export const nextDay = () => { const p = get('program', 'main'); if (!p) return null; const days = build(p), i = (p.next || 0) % days.length; return { p, days, i, day: days[i] }; };
function Treinador() {
  const n = nextDay(), [open, setOpen] = useState(null);
  if (!n) return <Empty t="Um programa feito para você" d="Responda algumas perguntas. O treinador monta seus treinos, sugere a carga e sobe o peso quando você atinge a meta em todas as séries. Tudo por regras fixas, sem IA."><button className="btn p" onClick={() => push(Config)}>Montar meu programa</button></Empty>;
  const { p, days, i } = n, w = week(p), show = open ?? i, day = days[show], ws = workouts().filter((k) => k.start >= weekStart()), m = muscles(ws), R = RANGE(p.cfg.level), trs = workouts().filter((k) => k.tr != null), t = ws.reduce((a, k) => { const z = totals(k); return { v: a.v + z.vol, s: a.s + z.sets, d: a.d + z.dur }; }, { v: 0, s: 0, d: 0 });
  const plan = muscles(days.map((d) => ({ ex: d.list.map((k) => ({ id: k.x.id, sets: Array(k.n).fill({ done: true, k: 'n' }) })) })));
  const swap = (it) => sheet(Swap, { it, day, p });
  return <><div className="row sp"><div className="col"><span className="mono sm g">Semana {w + 1}{isDeload(p) ? ', leve' : ''}</span><span className="sm mut">{GOALS[p.cfg.goal]}, {p.cfg.days}x por semana</span></div><button className="ib" aria-label="Configurar programa" onClick={() => push(Config, { p })}><Settings2 size={21} strokeWidth={1.6} /></button></div>
    <Chips v={show} on={setOpen} opts={days.map((d, k) => [k, d.name + (k === i ? ' (próximo)' : '')])} />
    <div className="card"><h2>{day.name}</h2><div>{day.list.map((it) => { const g = target(p, it); return <div className="li" key={it.key}><button className="row f1" onClick={() => push(Detail, { id: it.x.id })}><Thumb x={it.x} /><span className="f1 col"><span>{it.x.n}</span><span className="sm mut mono">{it.n} × {g.sec ? clock(g.sec) : `${g.lo} a ${g.hi}`}{g.kg ? `, ${fw(g.kg)}` : ''}</span>{!!it.care.length && <span className="xs" style={{ color: '#e3b55b' }}>Cuidado: {it.care.map((c) => LIMITS[c].toLowerCase()).join(', ')}</span>}</span></button><button className="ib" aria-label={'Trocar ' + it.x.n} onClick={() => swap(it)}><Replace size={18} strokeWidth={1.6} /></button></div>; })}{!day.list.length && <p className="mut">Nenhum exercício cabe nessas opções. Libere mais equipamentos.</p>}{!!p.cfg.cardio && <p className="sm mut" style={{ paddingTop: 10 }}>{p.cfg.cardioFirst ? 'Antes' : 'Depois'}: {p.cfg.cardio} min de cardio.</p>}</div><button className="btn p" disabled={!day.list.length} onClick={() => begin(toWorkout(p, day, show))}><Play size={17} />Começar</button></div>
    <div className="card"><h2>Esta semana</h2><Stats items={[['Treinos', `${ws.length}/${p.cfg.days}`], ['Tempo', fdur(t.d)], ['Volume', fvol(t.v)], ['Séries', t.s]]} /></div>
    <div className="card"><h2>Séries por músculo</h2><p className="sm mut">Feitas na semana e faixa sugerida. Trabalho auxiliar conta meia série.</p>{Object.keys(MUS).filter((k) => plan[k] >= 2 || m[k]).map((k) => <div key={k}><div className="row sp sm"><span>{MUS[k]}</span><span className="mono mut"><span className="g">{nf(m[k] || 0)}</span> de {R[0]} a {R[1]}</span></div><div className="mbar" style={{ marginTop: 6 }}><i style={{ width: Math.min(100, ((m[k] || 0) / R[1]) * 100) + '%' }} /></div></div>)}</div>
    {trs.length > 1 && <div className="card"><h2>Evolução das cargas</h2>{[...new Set(days.flatMap((d) => d.list.map((k) => k.x.id)))].map((id) => { const h = history(id).filter((k) => sess(k.work).rm); if (h.length < 2) return null; const a = sess(h.at(-1).work).rm, b = sess(h[0].work).rm; return <div className="row sp sm" key={id}><span className="f1 el">{ex(id).n}</span><span className={'mono ' + (b >= a ? 'g' : 'mut')}>{b >= a ? '+' : ''}{nf(((b - a) / a) * 100)}%</span></div>; })}</div>}
    <p className="sm mut">As sugestões são gerais e não substituem um profissional de educação física. Começou em {fdate(p.start + 'T12:00')}.</p></>;
}
function Swap({ it, day, p }) {
  const [once, setOnce] = useState(false), op = options(p, it, day);
  const use = (id) => { once ? (put('program', { ...p, once: { ...(p.once || {}), [it.key]: id } })) : put('program', { ...p, swaps: { ...(p.swaps || {}), [it.key]: id } }); back(); toast(once ? 'Troca só para o próximo treino' : 'Exercício trocado'); };
  return <><h2>Trocar</h2><p className="mut">{it.x.n}</p><Seg v={once} on={setOnce} opts={[[false, 'Sempre'], [true, 'Só no próximo']]} />
    <div>{op.map((x) => <button className="li" key={x.id} onClick={() => use(x.id)}><Thumb x={x} /><span className="f1">{x.n}</span></button>)}<button className="li" onClick={() => back(() => push(Picker, { single: true, m: it.x.m, onPick: ([id]) => { const q = get('program', 'main'); put('program', { ...q, [once ? 'once' : 'swaps']: { ...(q[once ? 'once' : 'swaps'] || {}), [it.key]: id } }); } }))}><Plus size={20} />Escolher outro na biblioteca</button>
      <button className="li r" onClick={() => { put('program', { ...p, cfg: { ...p.cfg, excl: [...(p.cfg.excl || []), it.x.id] } }); back(); }}><Ban size={20} strokeWidth={1.6} />Não sugerir mais este</button></div></>;
}
const D0 = { goal: 'massa', level: 0, gear: ['maquina', 'cabo', 'barra', 'halter', 'fixa'], days: 4, min: 60, focus: [], lim: [], variety: 'blocos', deload: false, cardio: 0, cardioFirst: false, rest: 0, excl: [] };
function Config({ p }) {
  const [c, setC] = useState(p?.cfg || D0), s = (o) => setC({ ...c, ...o });
  const B = ({ t, d, children }) => <div className="gap"><div className="col"><h2 style={{ fontSize: 23 }}>{t}</h2>{d && <span className="sm mut">{d}</span>}</div>{children}</div>;
  const save = () => { const same = p && p.cfg.days === c.days && p.cfg.level === c.level && p.cfg.min === c.min; put('program', { ...(p || { prog: {}, count: 0, start: iso() }), id: 'main', cfg: c, swaps: same ? p.swaps : {}, once: {}, next: same ? p.next : 0 }); back(); };
  return <Page title={p ? 'Ajustar programa' : 'Montar programa'}>
    {B({ t: 'Qual é o objetivo?', children: <Chips wrap v={c.goal} on={(goal) => s({ goal })} opts={Object.entries(GOALS)} /> })}
    {B({ t: 'Quanta experiência você tem?', d: 'Iniciante: menos de 6 meses de treino seguido.', children: <Chips wrap v={c.level} on={(level) => s({ level })} opts={LEVELS.map((n, i) => [i, n])} /> })}
    {B({ t: 'O que você tem para usar?', d: 'Exercícios com peso do corpo sempre entram.', children: <Chips wrap multi v={c.gear} on={(gear) => s({ gear })} opts={Object.entries(GEAR)} /> })}
    {B({ t: 'Quantos dias por semana?', children: <Chips wrap v={c.days} on={(days) => s({ days })} opts={[2, 3, 4, 5, 6].map((n) => [n, String(n)])} /> })}
    {B({ t: 'Quanto tempo por treino?', children: <Chips wrap v={c.min} on={(min) => s({ min })} opts={[30, 45, 60, 75, 90].map((n) => [n, n + ' min'])} /> })}
    {B({ t: 'Quer dar ênfase a algum músculo?', d: 'Opcional. Escolha até dois.', children: <Chips wrap multi v={c.focus} on={(f) => s({ focus: f.slice(-2) })} opts={FOCUS.map((k) => [k, MUS[k]])} /> })}
    {B({ t: 'Tem dor ou lesão em algum lugar?', d: 'Tiro os exercícios de maior risco e aviso nos demais. Isso não é orientação médica: com dor, procure um profissional.', children: <Chips wrap multi v={c.lim} on={(lim) => s({ lim })} opts={Object.entries(LIMITS)} /> })}
    {B({ t: 'Quer incluir cardio?', children: <><Chips wrap v={c.cardio} on={(cardio) => s({ cardio })} opts={[[0, 'Não'], [10, '10 min'], [15, '15 min'], [20, '20 min'], [30, '30 min']]} />{!!c.cardio && <Seg v={c.cardioFirst} on={(cardioFirst) => s({ cardioFirst })} opts={[[false, 'Depois do treino'], [true, 'Antes do treino']]} />}</> })}
    {B({ t: 'Variedade', d: VARIETY[c.variety][1] + '.', children: <Chips wrap v={c.variety} on={(variety) => s({ variety })} opts={Object.entries(VARIETY).map(([k, v]) => [k, v[0]])} /> })}
    <div className="card" style={{ padding: '4px 16px' }}><Toggle n="Semana leve" d="A cada 6 semanas de treino, uma com 40% menos carga" v={c.deload} on={(deload) => s({ deload })} /><button className="li" onClick={() => sheet(RestPick, { v: c.rest, on: (rest) => s({ rest }) })}><span className="f1">Descanso entre séries</span><span className="mono b">{c.rest ? clock(c.rest) : 'automático'}</span></button></div>
    {!!c.excl?.length && <div className="card"><h2 style={{ fontSize: 23 }}>Não sugerir</h2>{c.excl.map((id) => <div className="row sp" key={id}><span className="f1">{ex(id).n}</span><button className="btn s" style={{ width: 'auto' }} onClick={() => s({ excl: c.excl.filter((k) => k !== id) })}>Liberar</button></div>)}</div>}
    <button className="btn p" onClick={save}>{p ? 'Salvar' : 'Criar programa'}</button>
    {p && <button className="btn d" onClick={() => ask({ title: 'Recomeçar do zero?', text: 'O programa atual e as cargas sugeridas serão apagados. O histórico fica.', yes: 'Recomeçar', danger: true, onYes: () => back(() => del('program', 'main')) })}>Recomeçar programa</button>}
  </Page>;
}

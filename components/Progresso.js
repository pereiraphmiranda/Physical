'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2, Camera, CalendarDays, FileText, Sparkles, History, Trophy } from 'lucide-react';
import { workouts, since, totals, muscles, MUS, PER, fvol, fdur, nf, fdate, weekStart, ex, iso, fromIso, streak, history, sess, fw, W, toKg, unit, fpr, PRN, DAY } from '../lib/calc';
import { all, put, del, useStore, addPhoto, prepPhoto, newId } from '../lib/store';
import { back, push, sheet, toast } from '../lib/nav';
import { Page, Seg, Chips, Chart, Stats, Body, Num, ask } from './ui';
import { WCard, Photo } from './Historico';
import { Detail } from './Exercicios';

const METR = { n: ['Treinos', (v) => nf(v, 0)], vol: ['Volume', fvol], dur: ['Tempo', fdur], sets: ['Séries', (v) => nf(v, 0)], reps: ['Repetições', (v) => nf(v, 0)] };
export default function Progresso() {
  const [t, setT] = useState('g');
  return <div className="tab"><h1>Progresso</h1><Seg v={t} on={setT} opts={[['g', 'Geral'], ['m', 'Músculos'], ['c', 'Medidas'], ['f', 'Fotos']]} />{{ g: <Geral />, m: <Musculos />, c: <Medidas />, f: <Fotos /> }[t]}</div>;
}
const Per = ({ v, on }) => <Seg v={v} on={on} opts={[30, 90, 365, 0].map((k) => [k, PER[k]])} />;
function buckets(list, per) { // por semana até 3 meses, por mês depois
  if (!list.length) return [];
  const month = per === 365 || per === 0, out = [];
  let t = new Date(per ? Math.max(Date.now() - per * DAY, list.at(-1).start) : list.at(-1).start);
  t = month ? new Date(t.getFullYear(), t.getMonth(), 1) : new Date(weekStart(t));
  while (t <= Date.now()) { const a = t.getTime(), b = new Date(a); month ? b.setMonth(b.getMonth() + 1) : b.setDate(b.getDate() + 7); out.push([a, list.filter((w) => w.start >= a && w.start < b.getTime()), month ? fdate(a, { month: 'short', year: '2-digit' }) : 'sem. ' + fdate(a)]); t = b; }
  return out;
}
function Geral() {
  useStore();
  const [m, setM] = useState('n'), [per, setPer] = useState(90), ws = workouts(), l = since(per, ws), val = (w) => (m === 'n' ? 1 : totals(w)[m]);
  const cnt = {}; l.forEach((w) => new Set(w.ex.map((e) => e.id)).forEach((id) => { cnt[id] = (cnt[id] || 0) + 1; }));
  const main = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5), Lk = [[History, 'Todos os treinos', () => push(Lista)], [CalendarDays, 'Calendário', () => push(Calendario)], [FileText, 'Relatório do mês', () => push(Mes)], [Sparkles, 'Retrospectiva do ano', () => push(Ano)]];
  return <><Chips v={m} on={setM} opts={Object.entries(METR).map(([k, v]) => [k, v[0]])} /><div className="card"><Chart bars f={METR[m][1]} pts={buckets(l, per).map(([t, a, n]) => [t, a.reduce((x, w) => x + val(w), 0), n])} /></div><Per v={per} on={setPer} />
    {l.length > 0 && <div className="card"><Stats items={[['Treinos', l.length], ['Tempo médio', fdur(l.reduce((a, w) => a + w.dur, 0) / l.length)], ['Recordes', l.reduce((a, w) => a + (w.prs?.length || 0), 0)], ['Semanas seguidas', streak(ws)]]} /></div>}
    <div className="card" style={{ padding: '4px 16px' }}>{Lk.map(([I, n, f]) => <button className="li" key={n} onClick={f}><I size={20} strokeWidth={1.5} className="mut" /><span className="f1">{n}</span><ChevronRight size={18} className="mut" /></button>)}</div>
    {main.length > 0 && <div className="card"><h2>Exercícios principais</h2><div>{main.map(([id, n]) => { const h = history(id, l).filter((k) => k.work.length), s = h.length && sess(h[0].work); return <button className="li" key={id} onClick={() => push(Detail, { id })}><span className="f1 col"><span>{ex(id).n}</span><span className="sm mut">{n} {n > 1 ? 'treinos' : 'treino'}</span></span><span className="mono sm">{s?.rm ? '1RM ' + fw(s.rm) : ''}</span></button>; })}</div></div>}</>;
}
function Musculos() {
  useStore();
  const [per, setPer] = useState(30), ws = workouts(), l = since(per, ws), m = muscles(l), old = per ? muscles(ws.filter((w) => w.start <= Date.now() - per * DAY && w.start > Date.now() - 2 * per * DAY)) : {};
  const weeks = Math.max(1, (per || Math.max(7, (Date.now() - (ws.at(-1)?.start || Date.now())) / DAY)) / 7), list = Object.entries(m).sort((a, b) => b[1] - a[1]), sum = list.reduce((a, b) => a + b[1], 0), [sel, setSel] = useState('');
  return <><Per v={per} on={setPer} /><div className="card"><Body data={m} h={280} /></div>
    {!list.length ? <p className="mut">Ainda não há séries neste período.</p> : <div className="card"><h2>Séries por músculo</h2><p className="sm mut">Total, média por semana e parte do treino. Músculo auxiliar conta meia série.</p>{list.map(([k, v]) => <button key={k} onClick={() => setSel(sel === k ? '' : k)} style={{ minHeight: 44 }} aria-expanded={sel === k}><div className="row sp sm"><span>{MUS[k]}</span><span className="mono"><span className="g">{nf(v)}</span><span className="mut"> | {nf(v / weeks)}/sem | {nf((v / sum) * 100, 0)}%</span></span></div><div className="mbar" style={{ marginTop: 6 }}><i style={{ width: (v / list[0][1]) * 100 + '%' }} /></div>{sel === k && <div style={{ paddingTop: 12 }}>{old[k] != null && <p className="sm mut" style={{ marginBottom: 8 }}>No período anterior: {nf(old[k])} séries</p>}<Chart h={110} bars f={(z) => nf(z) + ' séries'} pts={buckets(l, per).map(([t, a, n]) => [t, muscles(a)[k] || 0, n])} /></div>}</button>)}</div>}</>;
}
const MED = { peso: ['Peso', 'w'], gord: ['Gordura corporal', '%'], pescoco: ['Pescoço'], ombros: ['Ombros'], peito: ['Peito'], bracoE: ['Braço esquerdo'], bracoD: ['Braço direito'], anteE: ['Antebraço esquerdo'], anteD: ['Antebraço direito'], cintura: ['Cintura'], abdomen: ['Abdômen'], quadril: ['Quadril'], coxaE: ['Coxa esquerda'], coxaD: ['Coxa direita'], pantE: ['Panturrilha esquerda'], pantD: ['Panturrilha direita'] };
const fm = (k, v) => (MED[k][1] === 'w' ? fw(v) : nf(v) + (MED[k][1] || ' cm'));
function Medidas() {
  useStore();
  const [k, setK] = useState('peso'), [per, setPer] = useState(90), l = all('measure').sort((a, b) => b.day.localeCompare(a.day)), min = per ? iso(Date.now() - per * DAY) : '';
  const pts = l.filter((m) => m[k] && m.day >= min).reverse().map((m) => [fromIso(m.day).getTime(), m[k]]);
  return <><button className="btn p" onClick={() => push(MedForm)}><Plus size={18} />Registrar medidas</button><Chips v={k} on={setK} opts={Object.entries(MED).filter(([q]) => q === 'peso' || l.some((m) => m[q])).map(([q, v]) => [q, v[0]])} />
    <div className="card"><Chart pts={pts.map((p) => [p[0], p[1]])} f={(v) => fm(k, v)} />{pts.length > 1 && <p className="sm mut">Variação no período: <span className="mono">{pts.at(-1)[1] > pts[0][1] ? '+' : ''}{k === 'peso' ? nf(W(pts.at(-1)[1] - pts[0][1])) + ' ' + unit() : fm(k, pts.at(-1)[1] - pts[0][1])}</span></p>}</div><Per v={per} on={setPer} />
    {l.length > 0 && <div className="card"><h2>Registros</h2><div>{l.slice(0, 30).map((m) => <button className="li" key={m.id} onClick={() => push(MedForm, { m })}><span className="f1">{fdate(fromIso(m.day), { day: '2-digit', month: 'short', year: 'numeric' })}</span><span className="mono sm mut">{m.peso ? fw(m.peso) : Object.keys(MED).filter((q) => m[q]).length + ' medidas'}</span></button>)}</div></div>}</>;
}
function MedForm({ m }) {
  const [v, setV] = useState(m || { day: iso() });
  const save = () => { if (!Object.keys(MED).some((k) => v[k])) return toast('Preencha pelo menos uma medida'); const same = all('measure').find((q) => q.day === v.day && q.id !== v.id); put('measure', same ? { ...same, ...Object.fromEntries(Object.entries(v).filter(([, z]) => z != null)), id: same.id } : { ...v, id: v.id || newId() }); if (same && m) del('measure', m.id); back(); };
  return <Page title={m ? 'Editar medidas' : 'Registrar medidas'} right={<>{m && <button className="ib" aria-label="Apagar registro" onClick={() => ask({ title: 'Apagar registro?', yes: 'Apagar', danger: true, onYes: () => back(() => del('measure', m.id)) })}><Trash2 size={19} /></button>}<button className="btn p s" style={{ width: 'auto' }} onClick={save}>Salvar</button></>}>
    <label className="lb">Dia<span className="field"><input type="date" max={iso()} value={v.day} onChange={(e) => e.target.value && setV({ ...v, day: e.target.value })} /></span></label>
    <p className="sm mut">Preencha só o que quiser.</p><div>{Object.entries(MED).map(([k, [n, u]]) => <label className="li" key={k}><span className="f1">{n}</span><span className="field mono" style={{ width: 128, minHeight: 46 }}><Num v={u === 'w' ? W(v[k]) : v[k]} label={n} ph="–" on={(z) => setV({ ...v, [k]: u === 'w' ? toKg(z) : z })} style={{ textAlign: 'right' }} /><span className="mut sm">{u === 'w' ? unit() : u || 'cm'}</span></span></label>)}</div></Page>;
}
function Fotos() {
  useStore();
  const [sel, setSel] = useState([]), l = all('photo').filter((p) => !p.wid).sort((a, b) => b.day.localeCompare(a.day) || b.id.localeCompare(a.id));
  const add = async (e) => { try { for (const f of e.target.files) await addPhoto(await prepPhoto(f), { day: iso(f.lastModified || Date.now()) }); } catch (x) { toast(`Esta foto não abriu (${x?.name}: ${x?.message})`); } };
  const pick = (id) => setSel(sel.includes(id) ? sel.filter((s) => s !== id) : [...sel, id].slice(-2));
  const kg = (day) => all('measure').filter((m) => m.peso && m.day <= day).sort((a, b) => b.day.localeCompare(a.day))[0]?.peso;
  return <><label className="btn p"><Camera size={18} />Adicionar foto<input type="file" accept="image/*" multiple hidden onChange={add} /></label><p className="sm mut">{l.length > 1 ? 'Toque em duas fotos para comparar.' : 'As fotos são privadas. Só você consegue abrir, com o seu login.'}</p>
    {sel.length > 0 && <div className="row">{sel.length === 2 ? <button className="btn p s" onClick={() => push(Comparar, { ids: [...sel].sort((a, b) => l.find((p) => p.id === a).day.localeCompare(l.find((p) => p.id === b).day)), kg })}>Comparar</button> : <button className="btn s" onClick={() => push(Comparar, { ids: sel, kg })}>Abrir</button>}<button className="btn d s" onClick={() => ask({ title: sel.length > 1 ? 'Apagar 2 fotos?' : 'Apagar foto?', text: 'Não dá para desfazer.', yes: 'Apagar', danger: true, onYes: () => { sel.forEach((id) => del('photo', id)); setSel([]); } })}>Apagar</button></div>}
    <div className="ph">{l.map((p) => <button key={p.id} aria-label={'Foto de ' + fdate(fromIso(p.day))} aria-pressed={sel.includes(p.id)} onClick={() => pick(p.id)}><Photo id={p.id} /><span className="xs mono" style={{ position: 'absolute', left: 6, bottom: 5, background: '#101010c0', borderRadius: 5, padding: '1px 5px' }}>{fdate(fromIso(p.day))}</span></button>)}</div></>;
}
function Comparar({ ids, kg }) { useStore(); return <Page title={ids.length > 1 ? 'Comparar' : 'Foto'}><div className="row" style={{ alignItems: 'flex-start', gap: 8 }}>{ids.map((id) => { const p = all('photo').find((q) => q.id === id); if (!p) return null; return <div className="f1 col" key={id}><Photo id={id} style={{ width: '100%', borderRadius: 10 }} /><label className="sm mono"><input type="date" value={p.day} aria-label="Data da foto" onChange={(e) => e.target.value && put('photo', { ...p, day: e.target.value })} /></label><span className="sm mut mono">{kg(p.day) ? fw(kg(p.day)) : ''}</span></div>; })}</div></Page>; }
function Lista() { useStore(); const [max, setMax] = useState(30), ws = workouts(); let last = ''; return <Page title="Todos os treinos">{!ws.length && <p className="mut">Nenhum treino ainda.</p>}{ws.slice(0, max).map((w) => { const m = fdate(w.start, { month: 'long', year: 'numeric' }), show = m !== last; last = m; return <div className="gap" key={w.id}>{show && <h2>{m[0].toUpperCase() + m.slice(1)}</h2>}<WCard w={w} /></div>; })}{ws.length > max && <button className="btn" onClick={() => setMax(max + 30)}>Mostrar mais</button>}</Page>; }
const Passo = ({ n, on, next }) => <div className="row sp"><button className="ib" aria-label="Anterior" onClick={() => on(-1)}><ChevronLeft /></button><h2>{n}</h2><button className="ib" aria-label="Próximo" disabled={!next} style={{ opacity: next ? 1 : 0.3 }} onClick={() => on(1)}><ChevronRight /></button></div>;
const mesN = (d) => { const s = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); return s[0].toUpperCase() + s.slice(1); };
function Calendario() {
  useStore();
  const [t, setT] = useState('m'), [d, setD] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1)), ws = workouts(), by = {}; ws.forEach((w) => (by[w.day] = [...(by[w.day] || []), w]));
  const y = d.getFullYear(), m = d.getMonth(), now = new Date(), pad = (d.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), l = ws.filter((w) => w.day.startsWith(iso(d).slice(0, 7)));
  const years = [...new Set([now.getFullYear(), ...ws.map((w) => new Date(w.start).getFullYear())])].sort((a, b) => b - a);
  const open = (a) => a.length === 1 ? import('./Historico').then((h) => push(h.WorkoutView, { id: a[0].id })) : sheet(Dia, { a });
  return <Page title="Calendário"><Seg v={t} on={setT} opts={[['m', 'Mês'], ['a', 'Anos']]} />{t === 'm' ? <><Passo n={mesN(d)} next={new Date(y, m + 1, 1) <= now} on={(k) => setD(new Date(y, m + k, 1))} /><div className="cal">{['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((k, i) => <span className="h" key={i}>{k}</span>)}{Array.from({ length: pad }, (_, i) => <span key={'p' + i} />)}{Array.from({ length: n }, (_, i) => { const k = iso(new Date(y, m, i + 1)), a = by[k]; return <button key={k} disabled={!a} className={(a ? 'on ' : '') + (k === iso() ? 'now' : '')} onClick={() => open(a)}>{i + 1}</button>; })}</div><p className="sm mut">{l.length} {l.length === 1 ? 'treino' : 'treinos'} no mês</p>{l.map((w) => <WCard key={w.id} w={w} />)}</>
    : years.map((yy) => { const s = new Date(yy, 0, 1), p = (s.getDay() + 6) % 7, len = Math.round((new Date(yy + 1, 0, 1) - s) / DAY); return <div className="card" key={yy}><div className="row sp"><h2>{yy}</h2><span className="mono sm mut">{ws.filter((w) => new Date(w.start).getFullYear() === yy).length} treinos</span></div><div className="yr">{Array.from({ length: p }, (_, i) => <i key={'x' + i} style={{ background: 'none' }} />)}{Array.from({ length: len }, (_, i) => <i key={i} className={by[iso(new Date(yy, 0, i + 1))] ? 'on' : ''} />)}</div></div>; })}</Page>;
}
const Dia = ({ a }) => <><h2>{fdate(a[0].start)}</h2>{a.map((w) => <WCard key={w.id} w={w} />)}</>;
function Resumo({ l, prev, nome }) {
  if (!l.length) return <p className="mut">Nenhum treino em {nome}.</p>;
  const S = (a) => a.reduce((o, w) => { const t = totals(w); return { n: o.n + 1, vol: o.vol + t.vol, dur: o.dur + t.dur, sets: o.sets + t.sets, prs: o.prs + t.prs }; }, { n: 0, vol: 0, dur: 0, sets: 0, prs: 0 }), s = S(l), o = S(prev), D = (a, b) => (b ? <span className="mono xs mut" style={{ display: 'block' }}>{a >= b ? '+' : ''}{nf(((a - b) / b) * 100, 0)}% vs anterior</span> : null);
  const c = {}; l.forEach((w) => new Set(w.ex.map((e) => e.id)).forEach((id) => { c[id] = (c[id] || 0) + 1; })); const prs = l.flatMap((w) => w.prs || []);
  return <><div className="card"><Stats items={[['Treinos', <>{s.n}{D(s.n, o.n)}</>], ['Dias ativos', new Set(l.map((w) => w.day)).size], ['Tempo', <>{fdur(s.dur)}{D(s.dur, o.dur)}</>], ['Volume', <>{fvol(s.vol)}{D(s.vol, o.vol)}</>], ['Séries', <>{s.sets}{D(s.sets, o.sets)}</>], ['Recordes', s.prs]]} /></div>
    <div className="card"><h2>Músculos</h2><Body data={muscles(l)} h={260} /></div>
    <div className="card"><h2>Mais feitos</h2>{Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => <div className="row sp" key={id}><span className="f1">{ex(id).n}</span><span className="mono mut">{n}x</span></div>)}</div>
    {prs.length > 0 && <div className="card"><h2>Recordes</h2>{prs.slice(0, 12).map((p, i) => <div className="row sp" key={i}><span className="row f1"><Trophy size={17} className="g" strokeWidth={1.6} style={{ flex: 'none' }} /><span className="col"><span>{ex(p.ex).n}</span><span className="xs mut">{PRN[p.t]}</span></span></span><span className="mono">{fpr(p.t, p.v)}</span></div>)}</div>}</>;
}
function Mes() { useStore(); const [d, setD] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1)), mv = (k) => new Date(d.getFullYear(), d.getMonth() + k, 1), f = (x) => workouts().filter((w) => w.day.startsWith(iso(x).slice(0, 7))); return <Page title="Relatório do mês"><Passo n={mesN(d)} next={mv(1) <= new Date()} on={(k) => setD(mv(k))} /><Resumo l={f(d)} prev={f(mv(-1))} nome={mesN(d).toLowerCase()} /></Page>; }
function Ano() {
  useStore();
  const [y, setY] = useState(new Date().getFullYear()), f = (k) => workouts().filter((w) => w.day.startsWith(k + '-')), l = f(y), ms = Array.from({ length: 12 }, (_, i) => l.filter((w) => new Date(w.start).getMonth() === i).length), b = ms.indexOf(Math.max(...ms));
  return <Page title="Retrospectiva"><Passo n={String(y)} next={y < new Date().getFullYear()} on={(k) => setY(y + k)} />{l.length > 0 && <><h1><span className="mono" style={{ fontSize: 34 }}>{l.length}</span> {l.length > 1 ? 'treinos' : 'treino'} em {y}</h1><p className="mut">Seu melhor mês foi {new Date(y, b, 1).toLocaleDateString('pt-BR', { month: 'long' })}, com {ms[b]}.</p><div className="card"><Chart bars f={(v) => v + (v === 1 ? ' treino' : ' treinos')} pts={ms.map((n, i) => [new Date(y, i, 1).getTime(), n, fdate(new Date(y, i, 1), { month: 'short' })])} /></div></>}<Resumo l={l} prev={f(y - 1)} nome={y} /></Page>;
}

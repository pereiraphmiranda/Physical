'use client';
import { useMemo, useState } from 'react';
import { Search, Plus, Check, Trash2, Pencil, Pin } from 'lucide-react';
import { allEx, ex, MUS, EQP, TYPES, HOW, img, history, records, sess, fw, fvol, clock, nf, fdate, setText, level, PER, since, workouts } from '../lib/calc';
import { useStore, put, del, newId, get } from '../lib/store';
import { back, push } from '../lib/nav';
import { Page, Thumb, Chips, Seg, Chart, Stats, Body, ask } from './ui';
import { WorkoutView } from './Historico';

const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function useList(m0) {
  const ver = useStore(), [q, setQ] = useState(''), [m, setM] = useState(m0 || ''), [eq, setEq] = useState(''), [max, setMax] = useState(40);
  const list = useMemo(() => {
    const used = {}; workouts().forEach((w) => w.ex.forEach((e) => { used[e.id] = (used[e.id] || 0) + 1; }));
    const t = norm(q).split(' ').filter(Boolean);
    return allEx().filter((x) => (!m || x.m === m) && (!eq || x.eq === eq) && t.every((k) => norm(x.n + ' ' + MUS[x.m] + ' ' + EQP[x.eq]).includes(k))).map((x) => ({ ...x, used: used[x.id] || 0 })).sort((a, b) => b.used - a.used);
  }, [q, m, eq, ver]);
  const ui = <><div className="field"><Search size={18} className="mut" style={{ flex: 'none' }} /><input aria-label="Buscar exercício" placeholder="Buscar exercício" value={q} onChange={(e) => { setQ(e.target.value); setMax(40); }} /></div>
    <Chips v={m} on={(v) => setM(v === m ? '' : v)} opts={[['', 'Todos'], ...Object.entries(MUS)]} /><Chips v={eq} on={(v) => setEq(v === eq ? '' : v)} opts={[['', 'Qualquer equipamento'], ...Object.entries(EQP)]} /></>;
  return { list, ui, max, more: list.length > max && <button className="btn" onClick={() => setMax(max + 60)}>Mostrar mais ({list.length - max})</button> };
}
const Item = ({ x, on, sel }) => <button className="li" onClick={on} aria-pressed={sel}><Thumb x={x} /><span className="f1 col"><span className={sel ? 'g' : ''}>{x.n}</span><span className="sm mut">{MUS[x.m]}, {EQP[x.eq].toLowerCase()}{x.used ? `, ${x.used}x` : ''}</span></span>{sel && <Check className="g" size={20} />}</button>;
export default function Exercicios() {
  const { list, ui, max, more } = useList();
  return <div className="tab"><div className="row sp"><h1>Exercícios</h1><button className="ib" aria-label="Criar exercício" onClick={() => push(Form)}><Plus size={24} strokeWidth={1.6} /></button></div>{ui}
    {list.length ? <div>{list.slice(0, max).map((x) => <Item key={x.id} x={x} on={() => push(Detail, { id: x.id })} />)}</div> : <p className="mut">Nada encontrado. Você pode criar o seu no botão +.</p>}{more}</div>;
}
export function Picker({ onPick, single, m }) {
  const { list, ui, max, more } = useList(m), [sel, setSel] = useState([]);
  const pick = (id) => { if (single) { back(() => onPick([id])); } else setSel(sel.includes(id) ? sel.filter((s) => s !== id) : [...sel, id]); };
  return <Page title={single ? 'Trocar exercício' : 'Adicionar exercícios'} right={<button className="ib" aria-label="Criar exercício" onClick={() => push(Form)}><Plus size={22} /></button>}>{ui}<div>{list.slice(0, max).map((x) => <Item key={x.id} x={x} sel={sel.includes(x.id)} on={() => pick(x.id)} />)}</div>{more}
    {!!sel.length && <div style={{ position: 'sticky', bottom: 20 }}><button className="btn p" onClick={() => back(() => onPick(sel))}>Adicionar {sel.length}</button></div>}</Page>;
}
export function Form({ id }) {
  const o = id && get('exercise', id), [v, setV] = useState(o || { n: '', m: 'pei', s: [], eq: 'maquina', t: 'wr', how: '' });
  const save = () => { put('exercise', { ...v, n: v.n.trim(), id: v.id || 'c_' + newId(), p: '', c: 0, im: 0, custom: true }); back(); };
  return <Page title={id ? 'Editar exercício' : 'Criar exercício'}>
    <label className="lb">Nome<span className="field"><input value={v.n} onChange={(e) => setV({ ...v, n: e.target.value })} placeholder="Ex.: supino na máquina nova" /></span></label>
    <label className="lb">Como registrar<select className="field" disabled={!!id} value={v.t} onChange={(e) => setV({ ...v, t: e.target.value })}>{Object.entries(TYPES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
    <label className="lb">Equipamento<select className="field" value={v.eq} onChange={(e) => setV({ ...v, eq: e.target.value })}>{Object.entries(EQP).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
    <label className="lb">Músculo principal<select className="field" value={v.m} onChange={(e) => setV({ ...v, m: e.target.value, s: v.s.filter((k) => k !== e.target.value) })}>{Object.entries(MUS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
    <div className="lb"><span className="sm mut">Músculos auxiliares</span><Chips wrap multi v={v.s} on={(s) => setV({ ...v, s })} opts={Object.entries(MUS).filter(([k]) => k !== v.m && k !== 'cardio')} /></div>
    <label className="lb">Como fazer<textarea className="field" value={v.how || ''} onChange={(e) => setV({ ...v, how: e.target.value })} placeholder="Opcional" /></label>
    <button className="btn p" disabled={!v.n.trim()} onClick={save}>Salvar exercício</button></Page>;
}
const MET = { wr: [['kg', 'Maior carga'], ['rm', '1RM estimado'], ['sv', 'Melhor série'], ['vol', 'Volume'], ['tot', 'Repetições']], bw: [['reps', 'Mais repetições'], ['tot', 'Total de repetições'], ['kg', 'Carga extra']], time: [['sec', 'Maior tempo']], dist: [['km', 'Distância'], ['sec', 'Tempo']] };
export function Detail({ id }) {
  useStore();
  const x = ex(id), [t, setT] = useState('r'), [met, setMet] = useState(MET[x.t][0][0]), [per, setPer] = useState(90);
  const h = history(id), r = records(id), lv = level(id, r.rm), note = get('exmeta', id)?.note;
  const fm = (v) => (met === 'sec' ? clock(v) : met === 'km' ? nf(v, 2) + ' km' : ['reps', 'tot'].includes(met) ? nf(v, 0) : met === 'vol' ? fvol(v) : fw(v));
  const pts = history(id, since(per)).filter((k) => k.work.length).reverse().map((k) => [k.w.start, sess(k.work)[met]]);
  const how = x.how ? x.how.split('\n').filter(Boolean) : HOW[x.p];
  return <Page title={x.n} right={x.custom && <><button className="ib" aria-label="Editar" onClick={() => push(Form, { id })}><Pencil size={19} /></button><button className="ib" aria-label="Apagar" onClick={() => ask({ title: 'Apagar exercício?', text: 'O histórico continua salvo, mas sem o nome dele.', yes: 'Apagar', danger: true, onYes: () => back(() => del('exercise', id)) })}><Trash2 size={19} /></button></>}>
    <Seg v={t} on={setT} opts={[['r', 'Resumo'], ['h', 'Histórico'], ['c', 'Como fazer']]} />
    {t === 'r' && <>{note && <p className="row sm mut"><Pin size={15} />{note}</p>}
      {h.length ? <><Chips v={met} on={setMet} opts={MET[x.t]} /><div className="card"><Chart pts={pts} f={fm} /></div><Seg v={per} on={setPer} opts={[30, 90, 365, 0].map((k) => [k, PER[k]])} />
        <div className="card"><h2>Recordes</h2><Stats items={x.t === 'time' ? [['Maior tempo', clock(r.sec)]] : x.t === 'dist' ? [['Maior distância', nf(r.km, 2) + ' km'], ['Maior tempo', clock(r.sec)]] : x.t === 'bw' && !r.kg ? [['Mais repetições', r.reps], ['Treinos', r.n]] : [['Maior carga', fw(r.kg)], ['1RM estimado', fw(r.rm)], ['Melhor série', fw(r.sv)], ['Volume no treino', fvol(r.vol)]]} /></div>
        {lv && <div className="card"><h2>Nível de força</h2>{lv.need ? <p className="mut">Registre seu peso em Progresso, Medidas, para ver seu nível.</p> : <><div className="row sp"><span className="g" style={{ fontWeight: 500 }}>{lv.name}</span><span className="mono sm mut">{nf(lv.r, 2)}x o peso corporal</span></div><div className="mbar"><i style={{ width: (lv.i + 1) * 20 + '%' }} /></div><p className="sm mut">{lv.next ? `Próximo nível com 1RM de ${fw(lv.next)}. ` : ''}Faixas aproximadas, só como referência.</p></>}</div>}
        {!!Object.keys(r.by).length && <div className="card"><h2>Recorde por repetições</h2><div>{Object.entries(r.by).map(([n, kg]) => <div className="row sp" style={{ minHeight: 36 }} key={n}><span className="mut">{n} {n === '1' ? 'repetição' : 'repetições'}</span><span className="mono">{fw(kg)}</span></div>)}</div></div>}</>
        : <div className="card"><h2>Nenhum registro ainda</h2><p className="mut">Os gráficos e recordes aparecem depois do primeiro treino com este exercício.</p></div>}</>}
    {t === 'h' && (h.length ? h.map(({ w, sets }) => <button className="card" key={w.id} onClick={() => push(WorkoutView, { id: w.id })}><div className="row sp"><span style={{ fontWeight: 500 }} className="el">{w.n}</span><span className="sm mut mono">{fdate(w.start, { day: '2-digit', month: 'short', year: '2-digit' })}</span></div><div>{sets.map((s, i) => <div className="row sp sm" style={{ minHeight: 28 }} key={i}><span className="mut">{s.k === 'w' ? 'Aquecimento' : 'Série ' + (sets.slice(0, i + 1).filter((k) => k.k !== 'w').length)}</span><span className="mono">{setText(x, s)}{s.rpe ? ' @' + nf(s.rpe) : ''}</span></div>)}</div></button>) : <p className="mut">Você ainda não fez este exercício.</p>)}
    {t === 'c' && <>{x.im > 0 && <div className="anim"><img src={img(x, 1)} alt="" /><img src={img(x, 0)} alt={'Demonstração de ' + x.n} /></div>}
      {how && <ol className="how">{how.map((k, i) => <li key={i}>{k}</li>)}</ol>}
      {x.m !== 'cardio' && <div className="card"><Body data={{ [x.m]: 1, ...Object.fromEntries((x.s || []).map((k) => [k, 0.3])) }} h={210} /><p className="sm"><span className="g">{MUS[x.m]}</span>{!!x.s?.length && <span className="mut">, com ajuda de {x.s.map((k) => MUS[k].toLowerCase()).join(', ')}</span>}</p></div>}
      <p className="sm mut">Equipamento: {EQP[x.eq].toLowerCase()}. Pare se sentir dor.</p></>}
  </Page>;
}

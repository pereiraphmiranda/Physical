'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Dumbbell, HeartPulse } from 'lucide-react';
import CORPO from '../data/corpo.json';
import CORPO_F from '../data/corpo-f.json';
import { fem } from '../lib/user';
import { back, sheet } from '../lib/nav';
import { img, fdate, nf } from '../lib/calc';

export function Page({ title, right, children, onBack }) {
  return <div className="in"><header className="bar"><button className="ib" aria-label="Voltar" onClick={() => (onBack ? onBack() : back())}><ArrowLeft size={22} strokeWidth={1.6} /></button><div className="t">{title}</div>{right}</header>{children}</div>;
}
export const Seg = ({ v, on, opts }) => <div className="seg">{opts.map(([k, n]) => <button key={k} aria-pressed={v === k} onClick={() => on(k)}>{n}</button>)}</div>;
export const Chips = ({ v, on, opts, wrap, multi }) => <div className={'chips' + (wrap ? ' w' : '')}>{opts.map(([k, n]) => { const p = multi ? v.includes(k) : v === k; return <button key={k} className="chip" aria-pressed={p} onClick={() => on(multi ? (p ? v.filter((x) => x !== k) : [...v, k]) : k)}>{n}</button>; })}</div>;
export const Toggle = ({ n, d, v, on }) => <button className="li" role="switch" aria-checked={!!v} onClick={() => on(!v)}><span className="f1 col"><span>{n}</span>{d && <span className="sm mut">{d}</span>}</span><span className="tg" /></button>;
export function Thumb({ x }) {
  const [bad, setBad] = useState(false), u = img(x);
  if (!u || bad) return <span className="thumb no">{x.m === 'cardio' ? <HeartPulse size={20} strokeWidth={1.5} /> : <Dumbbell size={20} strokeWidth={1.5} />}</span>;
  return <img className="thumb" src={u} alt="" loading="lazy" onError={() => setBad(true)} />;
}
export function Num({ v, on, ph, int, label, ...p }) { // aceita vírgula ou ponto
  const [t, setT] = useState(null);
  const show = t ?? (v == null ? '' : String(v).replace('.', ','));
  return <input {...p} aria-label={label} inputMode={int ? 'numeric' : 'decimal'} value={show} placeholder={ph == null ? '' : String(ph).replace('.', ',')} onFocus={(e) => e.target.select()} onBlur={() => setT(null)}
    onChange={(e) => { const s = e.target.value.replace(int ? /[^\d]/g : /[^\d.,]/g, ''); setT(s); const n = parseFloat(s.replace(',', '.')); on(Number.isFinite(n) ? (int ? Math.round(n) : n) : null); }} />;
}
export function Time({ v, on, ph, label }) { // digita 130 e vira 1:30
  const [t, setT] = useState(null);
  const f = (s) => (s == null ? '' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`);
  return <input aria-label={label} inputMode="numeric" value={t ?? f(v)} placeholder={ph ? f(ph) : '0:00'} onFocus={(e) => e.target.select()} onBlur={() => setT(null)}
    onChange={(e) => { const d = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 5); setT(d.length > 2 ? d.slice(0, -2) + ':' + d.slice(-2) : d); on(d ? (parseInt(d.slice(0, -2)) || 0) * 60 + parseInt(d.slice(-2)) : null); }} />;
}
function Ask({ title, text, yes, danger, onYes }) {
  return <><h2>{title}</h2>{text && <p className="mut">{text}</p>}<button className={'btn ' + (danger ? 'd' : 'p')} onClick={() => back(onYes)}>{yes}</button><button className="btn" onClick={() => back()}>Cancelar</button></>;
}
export const ask = (p) => sheet(Ask, p);
function Menu({ title, items }) {
  return <><h2>{title}</h2><div>{items.filter(Boolean).map(([Ic, n, f, d]) => <button key={n} className={'li' + (d ? ' r' : '')} onClick={() => back(f)}><Ic size={20} strokeWidth={1.5} />{n}</button>)}</div></>;
}
export const menu = (title, items) => sheet(Menu, { title, items });

const PART = { CHEST: ['pei'], OBLIQUES: ['abd'], ABS: ['abd'], BICEPS: ['bi'], TRICEPS: ['tri'], FRONT_DELTOIDS: ['omb'], ABDUCTORS: ['adut'], ABDUCTOR: ['adut'], QUADRICEPS: ['quad'], CALVES: ['pant'], FOREARM: ['anteb'], TRAPEZIUS: ['trap'], BACK_DELTOIDS: ['dpost', 'omb'], UPPER_BACK: ['dors', 'costas'], LOWER_BACK: ['lomb'], GLUTEAL: ['glut', 'abdut'], HAMSTRING: ['post'], LEFT_SOLEUS: ['pant'], RIGHT_SOLEUS: ['pant'] };
export function Body({ data = {}, h = 230, f = fem() }) { // corpo em linhas que acende os músculos treinados
  const top = Math.max(1, ...Object.values(data));
  const fig = (ps, x) => <g transform={`translate(${x} 0)`}>{ps.map(([m, pts], i) => {
    const v = Math.max(0, ...(PART[m] || []).map((k, j) => (data[k] || 0) * (m === 'BACK_DELTOIDS' && j ? 0.4 : 1))), a = v ? 0.22 + 0.68 * (v / top) : 0;
    return pts.map((p, j) => <polygon key={i + '-' + j} points={p} className={v ? 'on' : ''} style={v ? { fill: `rgb(var(--gc) / ${a})`, stroke: 'var(--g)', animationDelay: i * 45 + 'ms' } : null} />);
  })}</g>;
  if (f) return <svg className="body" viewBox="-10 -14 1490 1470" height={h} width="100%" role="img" aria-label="Músculos treinados, frente e costas">{[...CORPO_F.f, ...CORPO_F.b].map(([ks, ds], i) => {
    const v = Math.max(0, ...ks.map((k, j) => (data[k] || 0) * (ks[0] === 'dpost' && j ? 0.4 : 1)));
    return ds.map((d, j) => <path key={i + '-' + j} d={d} className={v ? 'on' : ''} style={v ? { fill: `rgb(var(--gc) / ${0.22 + 0.68 * (v / top)})`, stroke: 'var(--g)', animationDelay: (i % 18) * 45 + 'ms' } : null} />);
  })}</svg>;
  return <svg className="body" viewBox="0 0 220 204" height={h} width="100%" role="img" aria-label="Músculos treinados, frente e costas">{fig(CORPO.f, 0)}{fig(CORPO.b, 120)}</svg>;
}
export function Chart({ pts, f = (v) => nf(v), bars, h = 150 }) { // pts: [tempo, valor]
  const [sel, setSel] = useState(null), ref = useRef();
  if (!pts.length) return <p className="mut sm">Ainda não há dados neste período.</p>;
  const w = 340, vs = pts.map((p) => p[1]), hi = Math.max(...vs), lo0 = bars ? 0 : Math.min(...vs), lo = hi === lo0 ? Math.min(0, lo0) : bars ? 0 : lo0 - (hi - lo0) * 0.15;
  const X = (i) => (bars ? ((i + 0.5) * w) / pts.length : pts.length === 1 ? w / 2 : 6 + (i * (w - 12)) / (pts.length - 1)), Y = (v) => h - 6 - ((v - lo) / (hi - lo || 1)) * (h - 18);
  const i = sel != null && sel < pts.length ? sel : pts.length - 1;
  const pick = (e) => { const r = ref.current.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * w; let b = 0; pts.forEach((_, k) => { if (Math.abs(X(k) - x) < Math.abs(X(b) - x)) b = k; }); setSel(b); };
  const d = pts.map((p, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join('');
  return <div><div className="row sp" style={{ marginBottom: 6 }}><span className="mono" style={{ fontSize: 20 }}>{f(pts[i][1])}</span><span className="mut sm mono">{pts[i][2] || fdate(pts[i][0], { day: '2-digit', month: 'short', year: '2-digit' })}</span></div>
    <svg ref={ref} viewBox={`0 0 ${w} ${h}`} width="100%" onPointerDown={pick} onPointerMove={(e) => e.buttons && pick(e)} style={{ touchAction: 'pan-y', display: 'block' }} role="img" aria-label="Gráfico">
      {[0, 0.5, 1].map((t) => <line key={t} x1="0" x2={w} y1={12 + t * (h - 18)} y2={12 + t * (h - 18)} stroke="#29292D" />)}
      {bars ? pts.map((p, k) => <rect key={k} x={X(k) - Math.min(13, (w / pts.length) * 0.36)} width={Math.min(26, (w / pts.length) * 0.72)} y={Math.min(Y(p[1]), h - 8)} height={Math.max(2, h - 6 - Y(p[1]))} rx="3" style={{ fill: k === i ? 'var(--g)' : 'var(--g2)' }} />)
        : <><path d={`${d}L${X(pts.length - 1)} ${h}L${X(0)} ${h}Z`} style={{ fill: 'rgb(var(--gc) / .08)' }} /><path d={d} fill="none" style={{ stroke: 'var(--g)' }} strokeWidth="2" strokeLinejoin="round" />{pts.length < 40 && pts.map((p, k) => <circle key={k} cx={X(k)} cy={Y(p[1])} r="2.4" fill="#101010" style={{ stroke: 'var(--g)' }} strokeWidth="1.4" />)}<circle cx={X(i)} cy={Y(pts[i][1])} r="5" style={{ fill: 'var(--g)' }} /></>}
    </svg>
    <div className="row sp xs mut mono"><span>{pts[0][2] || fdate(pts[0][0])}</span>{pts.length > 1 && <span>{pts.at(-1)[2] || fdate(pts.at(-1)[0])}</span>}</div></div>;
}
export const Stats = ({ items }) => <div className={'stat' + (items.length === 4 ? ' four' : '')}>{items.map(([n, v]) => <div key={n}><b>{v}</b><span>{n}</span></div>)}</div>;
export function useTick(on = true, ms = 1000) { const [, s] = useState(0); useEffect(() => { if (!on) return; const t = setInterval(() => s((x) => x + 1), ms); return () => clearInterval(t); }, [on, ms]); }
export const Empty = ({ t, d, children }) => <div className="card" style={{ padding: 22 }}><h2>{t}</h2><p className="mut">{d}</p>{children}</div>;

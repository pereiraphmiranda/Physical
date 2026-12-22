'use client';
import { useEffect, useState } from 'react';
import { House, Dumbbell, Library, Flame, ChartNoAxesColumn } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { paint, remember } from '../lib/user';
import { open, active, useStore } from '../lib/store';
import { useStack, useToast, push, back } from '../lib/nav';
import { clock } from '../lib/calc';
import { Body, useTick } from '../components/ui';
import Hoje from '../components/Hoje';
import Treinos from '../components/Treinos';
import Exercicios from '../components/Exercicios';
import Progresso from '../components/Progresso';
import Dupla from '../components/Dupla';
import { news } from '../lib/duo';
import Live from '../components/Live';

const TABS = [['hoje', House, 'Hoje', Hoje], ['treinos', Dumbbell, 'Treinos', Treinos], ['dupla', Flame, 'Dupla', Dupla], ['exercicios', Library, 'Exercícios', Exercicios], ['progresso', ChartNoAxesColumn, 'Progresso', Progresso]];
export default function App() {
  const [st, setSt] = useState('load');
  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') navigator.serviceWorker.register('/sw.js');
    navigator.storage?.persist?.();
    const enter = async (id, email) => { if (email) remember(email); localStorage.setItem('phys_uid', id); await open(id); setSt('in'); };
    // sem internet, abre com o último login deste aparelho
    const known = localStorage.getItem('phys_uid');
    // versão anterior não guardava o e-mail: só havia o login do Pedro
    if (known && !localStorage.getItem('phys_email')) remember('pereiraphmiranda@gmail.com'); else paint(localStorage.getItem('phys_email'));
    if (known) enter(known);
    supabase.auth.getSession().then(({ data, error }) => { if (data.session) enter(data.session.user.id, data.session.user.email); else if (!known || (navigator.onLine && !error)) setSt('out'); }).catch(() => !known && setSt('out'));
    const { data } = supabase.auth.onAuthStateChange((e, s) => { if (e === 'SIGNED_OUT') setSt('out'); else if (e === 'SIGNED_IN' && s) setTimeout(() => enter(s.user.id, s.user.email), 0); });
    return () => data.subscription.unsubscribe();
  }, []);
  if (st === 'load') return null;
  return st === 'out' ? <Login /> : <Shell />;
}
function Shell() {
  const [tab, setTab] = useState('hoje'), stack = useStack(), msg = useToast(); useStore();
  const go = (t) => { setTab(t); scrollTo(0, 0); }, T = TABS.find((t) => t[0] === tab)[3], w = active(), live = stack.some((s) => s.C === Live);
  useEffect(() => { document.body.style.overflow = stack.length ? 'hidden' : ''; }, [stack.length]);
  return <div className="app"><main inert={stack.length > 0}><T key={tab} ir={go} /></main>
    {w && !live && <Mini w={w} />}
    <nav className="nav" aria-label="Principal"><div>{TABS.map(([k, I, n]) => <button key={k} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}><I size={22} strokeWidth={1.5} />{n}{k === 'dupla' && tab !== k && news() > 0 && <em aria-label="Novidade" />}</button>)}</div></nav>
    {stack.map((s, i) => { const top = i === stack.length - 1; return s.sheet ? <div key={s.id} className="scrim" style={{ zIndex: 30 + i }} inert={!top} onClick={(e) => e.target === e.currentTarget && back()}><div className="sheet" role="dialog" aria-modal="true"><s.C {...s.props} /></div></div> : <div key={s.id} className="page" style={{ zIndex: 30 + i }} inert={!top}><s.C {...s.props} /></div>; })}
    {msg && <div className="toast" role="status">{msg}</div>}</div>;
}
function Mini({ w }) { useTick(); return <button className="mini" onClick={() => push(Live)}><span className="dot" /><span className="f1 el">{w.n}</span><span className="mono g">{clock((Date.now() - w.start) / 1000)}</span><span className="btn s" style={{ width: 'auto', height: 40 }}>Voltar</span></button>; }
function Login() {
  const [e, setE] = useState(''), [p, setP] = useState(''), [er, setEr] = useState(''), [busy, setBusy] = useState(false);
  useEffect(() => { const l = localStorage.getItem('phys_email'); if (l) { setE(l); paint(l); } }, []);
  const type = (v) => { setE(v); paint(v); };
  const go = async (ev) => { ev.preventDefault(); setBusy(true); setEr(''); if (!paint(e)) { setBusy(false); return setEr('Este e-mail não tem acesso ao Physical.'); } const { error } = await supabase.auth.signInWithPassword({ email: e.trim(), password: p }); setBusy(false); if (error) setEr(/invalid/i.test(error.message) ? 'E-mail ou senha não conferem.' : 'Não consegui entrar. Confira a internet e tente de novo.'); };
  return <div className="login"><form onSubmit={go}><Body data={{ pei: 3, omb: 2, abd: 2, quad: 3, bi: 1.5, dors: 3, glut: 2, post: 2.5, tri: 1.5, pant: 1.5, trap: 2 }} h={220} /><h1 style={{ textAlign: 'center', fontSize: 50 }}>Physical</h1><p className="mut sm" style={{ textAlign: 'center' }}>Use o mesmo login do RALPH ou do Stelletas</p>
    <label className="lb">E-mail<span className="field"><input type="email" autoComplete="username" required value={e} onChange={(x) => type(x.target.value)} /></span></label><label className="lb">Senha<span className="field"><input type="password" autoComplete="current-password" required value={p} onChange={(x) => setP(x.target.value)} /></span></label>
    {er && <p className="r sm" role="alert">{er}</p>}<button className="btn p" disabled={busy}>{busy ? 'Entrando' : 'Entrar'}</button></form></div>;
}

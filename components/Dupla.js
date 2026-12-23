'use client';
import { useEffect, useState } from 'react';
import { Flame, MessageCircle, MoreVertical, Camera, Trash2, Pencil, Trophy, Send, X, Target, ChevronDown, CalendarRange, Dumbbell } from 'lucide-react';
import { useStore, all, get, put, del, newId, sync, addPhoto, prepPhoto, myId } from '../lib/store';
import { iso, weekStart, fdur, nf, fromIso, workouts, totals, fvol, fdate } from '../lib/calc';
import { user, other } from '../lib/user';
import { flame, posts, mine, who, setGoal, publish, unpublish, weekPost, seen, weekDays, left } from '../lib/duo';
import { back, push, sheet, toast } from '../lib/nav';
import { Page, Body, Chips, Stats, menu, ask } from './ui';
import { Photo } from './Historico';

const PATH = 'M50 6c3 17-6 25-14 35-8 9-15 18-15 32 0 19 13 33 30 33s30-14 30-32c0-13-6-22-12-30-2 7-5 11-10 13 3-17-1-38-9-51z';
export function Fogo({ n, on, size = 150 }) { // verde dele e lilás dela na mesma chama
  const lit = n > 0;
  return <svg className={'fogo' + (lit ? ' lit' : '')} viewBox="0 0 102 112" width={size} height={size * 1.1} role="img" aria-label={lit ? `Foguinho com ${n} ${n > 1 ? 'semanas' : 'semana'}` : 'Foguinho apagado'}>
    <defs><linearGradient id="fg" x1="0" x2="1" y1="1" y2="0.2"><stop offset=".15" stopColor="#58C98D" /><stop offset=".85" stopColor="#CDA4FF" /></linearGradient></defs>
    <path className="c1" d={PATH} fill={lit ? 'url(#fg)' : 'none'} fillOpacity={on ? 0.24 : 0.08} stroke={lit ? 'url(#fg)' : '#5c5c63'} strokeWidth="2.4" strokeLinejoin="round" strokeDasharray={lit && !on ? '5 4' : undefined} />
    <text x="51" y="86" textAnchor="middle" fill={lit ? '#E7E7E7' : '#A3A3A9'} fontSize="27" fontFamily="Verily, monospace">{n}</text></svg>;
}
const Av = ({ u, s = 40 }) => <span className="av" data-t={u.t} style={{ width: s, height: s, fontSize: s * 0.45 }}>{u.n[0]}</span>;
function recado(f) {
  const a = Math.max(0, f.goal - f.me.size), b = Math.max(0, f.goal - f.you.size), o = other().n, d = left(), fim = d === 1 ? 'hoje é o último dia' : `até domingo`, q = (k) => `${k} ${k > 1 ? 'treinos' : 'treino'}`;
  if (f.now) return 'Semana garantida. O foguinho está aceso.';
  if (!a) return `Você já fez a sua parte. Falta${b > 1 ? 'm' : ''} ${q(b)} de ${o}, ${fim}.`;
  if (!b) return `${o} já fez a parte ${other().t === 'lilas' ? 'dela' : 'dele'}.` + ` Falta${a > 1 ? 'm' : ''} ${q(a)} seu${a > 1 ? 's' : ''}, ${fim}.`;
  return `Falta${a > 1 ? 'm' : ''} ${q(a)} seu${a > 1 ? 's' : ''} e ${q(b)} de ${o}, ${fim}.`;
}
export default function Dupla() {
  useStore();
  const [max, setMax] = useState(15), f = flame(), wd = weekDays(), hoje = iso(), l = posts();
  useEffect(() => { sync(); const t = setInterval(sync, 20000); return () => clearInterval(t); }, []);
  useEffect(() => { seen(); });
  const mes = hoje.slice(0, 7), placar = [[user(), true], [other(), false]].map(([u, me]) => { const p = l.filter((k) => mine(k) === me && k.type !== 'semana' && k.day.startsWith(mes)); return { u, d: new Set(p.map((k) => k.day)).size, t: p.reduce((a, k) => a + (k.dur || 0), 0) }; });
  return <div className="tab"><div className="row sp"><h1>Nosso foguinho</h1><button className="ib" aria-label="Meta da dupla" onClick={() => sheet(Meta, { f })}><Target size={21} strokeWidth={1.5} /></button></div>
    <div className="card" style={{ alignItems: 'center', textAlign: 'center', gap: 14 }}><Fogo n={f.n} on={f.now} /><div className="col"><span>{f.n ? `${f.n} ${f.n > 1 ? 'semanas seguidas' : 'semana'}` : 'Ainda apagado'}</span><span className="sm mut">{recado(f)}</span></div>
      <div className="duo">{[[user(), f.me], [other(), f.you]].map(([u, s]) => <div className="row" data-t={u.t} key={u.t}><Av u={u} s={32} /><div className="dw">{wd.map((d, i) => <i key={d} className={(s.has(d) ? 'on' : '') + (d === hoje ? ' now' : '')}>{'STQQSSD'[i]}</i>)}</div><span className="mono sm" style={{ width: 34, textAlign: 'right' }}><span className="g">{s.size}</span>/{f.goal}</span></div>)}</div></div>
    <button className="btn p" onClick={() => push(Novo)}><Camera size={18} />Publicar</button>
    <div className="card"><h2>Placar do mês</h2>{placar.map((p) => <div className="row" data-t={p.u.t} key={p.u.t}><Av u={p.u} s={32} /><span className="f1">{p.u.n}</span><span className="mono sm mut">{fdur(p.t)}</span><span className="mono g" style={{ minWidth: 62, textAlign: 'right' }}>{p.d} {p.d === 1 ? 'dia' : 'dias'}</span></div>)}</div>
    {l.length ? l.slice(0, max).map((p) => <Post key={p.id} p={p} />) : <div className="card"><h2>Nenhuma publicação</h2><p className="mut">Publique um treino para começar. Só vocês dois veem o que aparece aqui.</p></div>}
    {l.length > max && <button className="btn" onClick={() => setMax(max + 15)}>Mostrar mais</button>}</div>;
}
const quando = (p) => { const h = iso(), y = new Date(); y.setDate(y.getDate() - 1); return p.day === h ? 'hoje' : p.day === iso(y) ? 'ontem' : fdate(fromIso(p.day)); };
function Post({ p }) {
  const u = who(p), [open, setOpen] = useState(false), rs = all('react').filter((r) => r.post === p.id), eu = rs.find(mine), cs = all('comment').filter((c) => c.post === p.id);
  const like = () => (eu ? del('react', eu.id) : put('react', { id: `${p.id}_${myId()}`, post: p.id, at: Date.now() }));
  const opts = () => menu('Publicação', [p.type !== 'semana' && (p.photos?.length || 0) < 3 && [Camera, 'Adicionar fotos', () => sheet(MaisFotos, { p })], [Pencil, 'Editar legenda', () => sheet(Legenda, { p })], [Trash2, 'Apagar publicação', () => ask({ title: 'Apagar publicação?', text: p.type === 'semana' ? '' : 'Este dia deixa de contar para o foguinho. O treino continua no seu histórico.', yes: 'Apagar', danger: true, onYes: () => unpublish(p) }), true]]);
  const st = [p.dur && ['Duração', fdur(p.dur)], p.qt && ['Treinos', p.qt], p.vol > 0 && ['Volume', nf(p.vol, 0) + ' ' + p.un], p.sets > 0 && ['Séries', p.sets]].filter(Boolean);
  return <article className="card"><div className="row" data-t={u.t}><Av u={u} /><span className="col f1" style={{ gap: 0 }}><span style={{ fontWeight: 500 }}>{u.n}</span><span className="sm mut">{quando(p)}</span></span>{mine(p) && <button className="ib" aria-label="Opções da publicação" onClick={opts}><MoreVertical size={19} /></button>}</div>
    <div className="col"><h2>{p.n}</h2>{p.cap && <p style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{p.cap}</p>}</div>
    {mine(p) && p.type === 'treino' && !p.photos?.length && <button className="btn s" onClick={() => sheet(MaisFotos, { p })}><Camera size={17} strokeWidth={1.6} />Adicionar foto</button>}
    {p.photos?.length > 0 && <div className={'pics n' + p.photos.length}>{p.photos.map((id) => <button key={id} aria-label="Ampliar foto" onClick={() => push(Foto, { id, by: p.by })}><Photo id={id} by={p.by} /></button>)}</div>}
    {st.length > 0 && <Stats items={st} />}
    {p.prs > 0 && <p className="row sm" data-t={u.t}><Trophy size={16} className="g" strokeWidth={1.6} />{p.prs} {p.prs > 1 ? 'recordes' : 'recorde'}</p>}
    {p.mus && Object.keys(p.mus).length > 0 && <div data-t={u.t}><Body data={p.mus} f={u.t === 'lilas'} h={190} /></div>}
    {p.ex?.length > 0 && <div><button className="row sm mut" style={{ minHeight: 40, gap: 6 }} aria-expanded={open} onClick={() => setOpen(!open)}><ChevronDown size={17} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: '.2s' }} />{p.ex.length} {p.ex.length > 1 ? 'exercícios' : 'exercício'}</button>{open && p.ex.map((e, i) => <div className="row sp sm" key={i} style={{ minHeight: 32 }}><span className="f1">{e.s}x {e.n}</span><span className="mono mut">{e.b}</span></div>)}</div>}
    <div className="row" style={{ borderTop: '1px solid var(--line)', paddingTop: 8, gap: 4 }}><button className={'row sm ' + (eu ? 'g' : 'mut')} style={{ minHeight: 44, gap: 7, paddingRight: 14 }} aria-pressed={!!eu} aria-label="Dar força" onClick={like}><Flame size={20} strokeWidth={1.6} fill={eu ? 'currentColor' : 'none'} fillOpacity=".25" />{rs.length ? rs.map((r) => who(r).n).join(' e ') : 'Dar força'}</button><button className="row sm mut" style={{ minHeight: 44, gap: 7 }} onClick={() => push(Comentarios, { p })}><MessageCircle size={19} strokeWidth={1.6} />{cs.length || 'Comentar'}</button></div>
    {cs.length > 0 && <button className="sm" onClick={() => push(Comentarios, { p })} style={{ overflowWrap: 'anywhere' }}><b style={{ fontWeight: 500 }}>{who(cs.sort((a, b) => b.at - a.at)[0]).n}</b> <span className="mut">{cs[0].txt}</span></button>}
  </article>;
}
const Foto = ({ id, by }) => <Page title="Foto"><Photo id={id} by={by} style={{ width: '100%', borderRadius: 12, minHeight: 200 }} /></Page>;
function Comentarios({ p }) {
  useStore();
  const [t, setT] = useState(''), l = all('comment').filter((c) => c.post === p.id).sort((a, b) => a.at - b.at);
  const go = (e) => { e.preventDefault(); if (!t.trim()) return; put('comment', { id: newId(), post: p.id, txt: t.trim().slice(0, 500), at: Date.now() }); setT(''); };
  return <Page title="Comentários">{!l.length && <p className="mut">Nenhum comentário ainda.</p>}{l.map((c) => { const u = who(c); return <div className="row" key={c.id} data-t={u.t} style={{ alignItems: 'flex-start' }}><Av u={u} s={34} /><span className="col f1" style={{ gap: 0, overflowWrap: 'anywhere' }}><span className="sm mut">{u.n}, {fdate(c.at)} {new Date(c.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span><span>{c.txt}</span></span>{mine(c) && <button className="ib" aria-label="Apagar comentário" onClick={() => del('comment', c.id)}><X size={17} /></button>}</div>; })}
    <form className="row" onSubmit={go} style={{ position: 'sticky', bottom: 20 }}><span className="field f1"><input aria-label="Escreva um comentário" placeholder="Escreva um comentário" value={t} maxLength={500} onChange={(e) => setT(e.target.value)} /></span><button className="btn p" style={{ width: 54, padding: 0 }} aria-label="Enviar" disabled={!t.trim()}><Send size={19} /></button></form></Page>;
}
function Legenda({ p }) { const [t, setT] = useState(p.cap || ''); return <><h2>Legenda</h2><textarea className="field" aria-label="Legenda" autoFocus value={t} onChange={(e) => setT(e.target.value)} /><button className="btn p" onClick={() => { put('post', { ...p, cap: t.trim() }); back(); }}>Salvar</button></>; }
function Meta({ f }) {
  return <><h2>Meta da dupla</h2><p className="mut">Quantos dias cada um precisa publicar por semana para manter o foguinho. Dias de descanso não apagam a chama. A semana vai de segunda a domingo. Depois da primeira semana, a mudança só vale na segunda seguinte.</p><Chips wrap v={f.next} on={(g) => { const later = setGoal(g); back(); toast(later ? 'Vale a partir de segunda' : 'Meta salva'); }} opts={[1, 2, 3, 4, 5, 6].map((n) => [n, n + (n > 1 ? ' dias' : ' dia')])} />{f.next !== f.goal && <p className="sm b">Nesta semana a meta ainda é {f.goal}. A nova começa na segunda.</p>}</>;
}
const Mini = ({ b, i, on }) => { const [u] = useState(() => URL.createObjectURL(b)); return <button aria-label={'Remover foto ' + (i + 1)} onClick={on}><img alt="" src={u} style={{ width: 84, height: 84, objectFit: 'cover', borderRadius: 10 }} /></button>; };
export function Fotos({ files, set, max = 3 }) { // prepara a foto assim que é escolhida e avisa na hora se não der
  const [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const pick = async (e) => {
    const l = [...e.target.files], el = e.target; setBusy(true); setErr('');
    for (const f of l.slice(0, max - files.length)) {
      try { const b = await prepPhoto(f); set((a) => [...a, b].slice(0, max)); }
      catch (x) { console.error(x); setErr(`Esta foto não abriu (${f.type || 'tipo desconhecido'}, ${(f.size / 1e6).toFixed(1)} MB, ${x?.name}: ${x?.message}). Tente outra ou um print dela.`); }
    }
    el.value = ''; setBusy(false);
  };
  return <div className="gap"><div className="row wrap">{files.map((b, i) => <Mini key={b.size + '-' + i} b={b} i={i} on={() => set((a) => a.filter((_, k) => k !== i))} />)}{files.length < max && <label className="btn s" style={{ width: 'auto', opacity: busy ? 0.6 : 1 }}><Camera size={18} strokeWidth={1.6} />{busy ? 'Abrindo' : 'Foto'}<input type="file" accept="image/*" hidden multiple disabled={busy} onChange={pick} /></label>}</div>{err && <p className="r sm" role="alert">{err}</p>}</div>;
}
function MaisFotos({ p }) {
  const [files, setFiles] = useState([]), [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true); const ph = [];
    for (const f of files) ph.push((await addPhoto(f, { wid: p.wid || 'checkin', day: p.day })).id);
    const w = p.wid && get('workout', p.wid); if (w) await put('workout', { ...w, photos: [...(w.photos || []), ...ph] });
    await put('post', { ...get('post', p.id), photos: [...(p.photos || []), ...ph] }); back(); toast('Foto adicionada');
  };
  return <><h2>Adicionar fotos</h2><p className="mut">{p.n}</p><Fotos files={files} set={setFiles} max={3 - (p.photos?.length || 0)} /><button className="btn p" disabled={!files.length || busy} onClick={go}>{busy ? 'Publicando' : 'Publicar foto'}</button></>;
}
function Novo() { // escolher um treino recente, fazer check-in ou publicar a semana
  useStore();
  const l = workouts().filter((w) => w.start > Date.now() - 7 * 864e5 && !get('post', 'p_' + w.id)), sem = workouts().filter((w) => w.start >= weekStart());
  return <Page title="Publicar"><div className="card" style={{ padding: '4px 16px' }}><button className="li" onClick={() => push(Escrever, { tipo: 'checkin' })}><Camera size={20} strokeWidth={1.5} className="g" /><span className="f1 col"><span>Check-in com foto</span><span className="sm mut">Para treino feito fora do app. Conta para o foguinho.</span></span></button>
    {sem.length > 0 && <button className="li" onClick={() => push(Escrever, { tipo: 'semana' })}><CalendarRange size={20} strokeWidth={1.5} className="g" /><span className="f1 col"><span>Resumo da minha semana</span><span className="sm mut">{sem.length} {sem.length > 1 ? 'treinos' : 'treino'} até agora</span></span></button>}</div>
    <h2>Treinos dos últimos 7 dias</h2>{l.length ? <div className="card" style={{ padding: '4px 16px' }}>{l.map((w) => { const t = totals(w); return <button className="li" key={w.id} onClick={() => push(Escrever, { tipo: 'treino', w })}><Dumbbell size={20} strokeWidth={1.5} className="mut" /><span className="f1 col"><span>{w.n}</span><span className="sm mut mono">{fdate(w.start)}, {fdur(t.dur)}, {fvol(t.vol)}</span></span></button>; })}</div> : <p className="mut">Nenhum treino esperando publicação.</p>}<p className="sm mut">Os treinos já publicados não aparecem nesta lista. Para pôr foto em um deles, toque nos três pontos da publicação.</p></Page>;
}
function Escrever({ tipo, w }) {
  const [n, setN] = useState(''), [cap, setCap] = useState(w?.note || ''), [files, setFiles] = useState([]), [min, setMin] = useState(''), [day, setDay] = useState(iso()), [busy, setBusy] = useState(false);
  const fim = () => { toast('Publicado'); back(() => back()); };
  const go = async () => {
    setBusy(true);
    try {
      if (tipo === 'semana') await weekPost(cap.trim());
      else {
        const ph = []; for (const f of files) ph.push((await addPhoto(f, { wid: w?.id || 'checkin', day: w?.day || day })).id);
        if (tipo === 'treino') { const nw = { ...w, photos: [...(w.photos || []), ...ph] }; if (ph.length) await put('workout', nw); await publish(nw, cap.trim()); }
        else await put('post', { id: 'c_' + newId(), type: 'checkin', n: n.trim() || 'Treino', day, cap: cap.trim(), dur: (+min || 0) * 60, photos: ph, ex: [], at: Date.now() });
      }
      fim();
    } catch (e) { console.error(e); setBusy(false); toast(`Não publicou (${e?.name}: ${String(e?.message || '').slice(0, 60)})`); }
  };
  return <Page title={{ treino: w?.n, checkin: 'Check-in', semana: 'Resumo da semana' }[tipo]}>
    {tipo === 'checkin' && <><label className="lb">O que você treinou?<span className="field"><input value={n} onChange={(e) => setN(e.target.value)} placeholder="Ex.: corrida na praia" /></span></label><div className="row"><label className="lb f1">Dia<span className="field"><input type="date" min={iso(weekStart())} max={iso()} value={day} onChange={(e) => e.target.value && setDay(e.target.value)} /></span></label><label className="lb" style={{ width: 104 }}>Minutos<span className="field"><input inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="0" /></span></label></div></>}
    <label className="lb">Legenda<textarea className="field" value={cap} onChange={(e) => setCap(e.target.value)} placeholder="Opcional" /></label>
    {tipo !== 'semana' && <Fotos files={files} set={setFiles} />}
    <p className="sm mut">{tipo === 'checkin' ? `${other().n} vai ver a foto, o nome, o tempo e a legenda.` : `${other().n} vai ver os números, os músculos${tipo === 'treino' ? ', os exercícios, as fotos do treino' : ''} e a legenda.`} Medidas e fotos de progresso nunca aparecem aqui.</p>
    <button className="btn p" disabled={busy || (tipo === 'checkin' && !files.length && !n.trim())} onClick={go}>{busy ? 'Publicando' : 'Publicar'}</button></Page>;
}

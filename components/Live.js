'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Settings, Trophy, Camera, X } from 'lucide-react';
import { ex, clock, totals, fvol, iso, records, fpr, PRN, workouts, streak, fw } from '../lib/calc';
import { active, setActive, edit, useStore, cfg, setCfg, newId, put, get, addPhoto } from '../lib/store';
import { back, push, home, toast } from '../lib/nav';
import { useRest, addRest, stopRest, unlock, beep, buzz } from '../lib/rest';
import { finish } from '../lib/trainer';
import { ask, Body, Stats, useTick } from './ui';
import { muscles } from '../lib/calc';
import Editor from './Editor';
import Ajustes from './Ajustes';
import { publish, flame } from '../lib/duo';
import { other } from '../lib/user';
import { Fogo } from './Dupla';

const ult = (w) => (w?.last && Date.now() - w.last > 15 * 60000 ? w.last + 60000 : Date.now()); // parou de mexer há muito tempo: usa a última série
export function begin(w) {
  const go = () => { unlock(); setActive({ start: Date.now(), note: '', ex: [], ...structuredClone(w) }); push(Live); };
  active() ? ask({ title: 'Já existe um treino aberto', text: 'Começar outro apaga o que está em andamento.', yes: 'Começar outro', danger: true, onYes: go }) : go();
}
export const fromRoutine = (r) => ({ n: r.n, rid: r.id, ex: r.ex.map((e) => ({ id: e.id, rest: e.rest, ss: e.ss, rnote: e.note, sets: e.sets.map((s) => ({ k: s.k, kg: s.kg ?? null, km: null, tr: s.rmin ? { lo: s.rmin, hi: s.rmax || s.rmin } : s.sec ? { sec: s.sec } : undefined })) })) });
export const fromWorkout = (w) => ({ n: w.n, rid: w.rid, ex: w.ex.map((e) => ({ id: e.id, rest: e.rest, ss: e.ss, sets: e.sets.map((s) => ({ k: s.k, kg: s.kg ?? null })) })) });

export default function Live() {
  useStore(); useTick();
  const w = active(), [pr, setPr] = useState(null), rest = useRest(), keep = cfg().awake, gone = useRef(false);
  useEffect(() => { // tela acesa durante o treino
    if (!keep || !navigator.wakeLock) return; let l;
    const get = () => document.visibilityState === 'visible' && navigator.wakeLock.request('screen').then((x) => { l = x; }).catch(() => {});
    get(); document.addEventListener('visibilitychange', get);
    return () => { document.removeEventListener('visibilitychange', get); l?.release(); };
  }, [keep]);
  useEffect(() => { if (!w && !gone.current) { gone.current = true; } }, [w]);
  if (!w) return null;
  const t = totals(w), left = rest ? (rest.end - Date.now()) / 1000 : 0;
  const onPR = (x, p) => { setPr({ x, p }); beep([660, 880, 1320, 1760]); buzz([80, 60, 80, 60, 300]); setTimeout(() => setPr(null), 2600); };
  const end = () => {
    if (!w.ex.some((e) => e.sets.some((s) => s.done))) return toast('Conclua pelo menos uma série');
    const open = w.ex.reduce((a, e) => a + e.sets.filter((s) => !s.done).length, 0);
    open ? ask({ title: 'Terminar treino?', text: `${open} ${open > 1 ? 'séries não foram marcadas e não serão salvas' : 'série não foi marcada e não será salva'}.`, yes: 'Terminar', onYes: () => push(Save) }) : push(Save);
  };
  return <div className="in" style={{ paddingBottom: 200 }}>
    <header className="bar"><button className="ib" aria-label="Minimizar treino" onClick={() => back()}><ChevronDown size={24} strokeWidth={1.6} /></button><div className="t mono g" style={{ fontSize: 19 }}>{clock((Date.now() - w.start) / 1000)}</div><button className="ib" aria-label="Ajustes do treino" onClick={() => push(Ajustes)}><Settings size={20} strokeWidth={1.6} /></button><button className="btn p s" style={{ width: 'auto' }} onClick={end}>Terminar</button></header>
    <input aria-label="Nome do treino" style={{ fontFamily: 'Vellane', fontSize: 32, height: 46 }} value={w.n} onChange={(e) => edit((d) => { d.n = e.target.value; })} />
    {w.trainer?.deload && <p className="b sm">Semana leve: cargas 40% menores, mesmas séries.</p>}
    <Stats items={[['Volume', fvol(t.vol)], ['Séries', t.sets], ['Recordes', w.ex.reduce((a, e) => a + e.sets.filter((s) => s.pr).length, 0)]]} />
    <Editor w={w} set={edit} mode="live" onPR={onPR} />
    <button className="btn d" onClick={() => ask({ title: 'Descartar treino?', text: 'Tudo que você marcou hoje será apagado.', yes: 'Descartar', danger: true, onYes: () => home(() => { stopRest(); setActive(null); }) })}>Descartar treino</button>
    {rest && left > 0 && <div className="rest" role="timer"><div className="pg" style={{ transform: `scaleX(${Math.min(1, left / rest.total)})` }} /><div className="row"><button className="btn s" style={{ width: 66, padding: 0 }} onClick={() => addRest(-15)}>−15</button><span className="f1 mono" style={{ textAlign: 'center', fontSize: 30 }}>{clock(Math.ceil(left))}</span><button className="btn s" style={{ width: 66, padding: 0 }} onClick={() => addRest(15)}>+15</button><button className="btn s" style={{ width: 80, padding: 0 }} onClick={stopRest}>Pular</button></div></div>}
    {pr && <div className="pr" onClick={() => setPr(null)} role="status"><svg viewBox="0 0 100 100" aria-hidden><circle cx="50" cy="50" r="46" pathLength="100" /><circle cx="50" cy="50" r="42" pathLength="100" /></svg><div><p className="mono g sm">{pr.p.map((q) => PRN[q[0]]).join(' e ')}</p><h1 style={{ margin: '8px 0', fontSize: 46 }}>Recorde</h1><p className="mono" style={{ fontSize: 22 }}>{fpr(...pr.p[0])}</p><p className="mut sm" style={{ marginTop: 6 }}>{pr.x.n}</p></div></div>}
  </div>;
}
export function prsOf(w, list) { // recordes do treino, um por tipo
  const out = [];
  for (const id of new Set(w.ex.map((e) => e.id))) {
    const old = records(id, list); if (!old.n) continue;
    const now = records(id, [w]);
    for (const k of ['kg', 'rm', 'sec', 'km']) if (now[k] > old[k] + 0.01) out.push({ ex: id, t: k, v: now[k] });
    if (!old.kg && !now.kg && now.reps > old.reps) out.push({ ex: id, t: 'reps', v: now.reps });
  }
  return out;
}
const local = (t) => { const d = new Date(t); return `${iso(t)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
export function SaveForm({ v, set }) {
  return <><label className="lb">Nome<span className="field"><input value={v.n} onChange={(e) => set({ ...v, n: e.target.value })} /></span></label>
    <div className="row"><label className="lb f1">Início<span className="field"><input type="datetime-local" value={local(v.start)} onChange={(e) => e.target.value && set({ ...v, start: new Date(e.target.value).getTime() })} /></span></label><label className="lb" style={{ width: 104 }}>Minutos<span className="field"><input inputMode="numeric" value={v.min} onChange={(e) => set({ ...v, min: e.target.value.replace(/\D/g, '') })} /></span></label></div>
    <label className="lb">Como foi?<textarea className="field" value={v.note} onChange={(e) => set({ ...v, note: e.target.value })} placeholder="Opcional" /></label></>;
}
function Save() {
  const w = useRef(active()).current, [v, setV] = useState({ n: w?.n || 'Treino', start: w?.start || Date.now(), min: String(Math.max(1, Math.round((ult(w) - (w?.start || Date.now())) / 60000))), note: w?.note || '' }), [files, setFiles] = useState([]), [busy, setBusy] = useState(false);
  const r = w?.rid && get('routine', w.rid), [upd, setUpd] = useState(false), [pub, setPub] = useState(cfg().share !== false);
  if (!w) return null;
  const save = async () => {
    setBusy(true);
    try {
      const id = w.sid || newId(); if (!w.sid) { w.sid = id; setActive({ ...w }); } // repetir a tentativa nunca duplica
      const exs = w.ex.map((e) => ({ id: e.id, note: e.note || undefined, rest: e.rest, ss: e.ss || undefined, sets: e.sets.filter((s) => s.done).map(({ k, kg, reps, sec, km, rpe }) => ({ k, kg, reps, sec, km, rpe, done: true })) })).filter((e) => e.sets.length);
      const n = { id, n: v.n.trim() || 'Treino', start: v.start, day: iso(v.start), dur: (+v.min || 1) * 60, note: v.note, rid: w.rid, tr: w.trainer ? w.trainer.day : undefined, ex: exs, musc: exs.some((e) => ex(e.id).m !== 'cardio') };
      n.prs = prsOf(n, workouts());
      const photos = []; let ruim = 0;
      for (const f of files) try { photos.push((await addPhoto(f, { wid: id, day: n.day })).id); } catch (e) { ruim++; console.error(e); }
      n.photos = photos;
      await put('workout', n);
      if (ruim) toast('Treino salvo, mas uma foto não abriu');
      if (pub) await publish(n);
      if (pub !== (cfg().share !== false)) await setCfg({ share: pub });
      if (upd && r) await put('routine', { ...r, ex: w.ex.map((e) => { const o = r.ex.find((k) => k.id === e.id); return { id: e.id, note: o?.note, rest: e.rest, ss: e.ss, sets: e.sets.map((s, i) => ({ k: s.k, kg: s.kg, sec: o?.sets[i]?.sec ?? s.tr?.sec, rmin: s.tr?.lo, rmax: s.tr?.hi })) }; }) });
      const tips = finish(w);
      stopRest(); home(() => { setActive(null); push(Done, { w: n, tips, pub }); });
    } catch (e) { console.error(e); setBusy(false); toast(`Não salvou (${e?.name || 'erro'}: ${String(e?.message || '').slice(0, 60)})`); }
  };
  return <div className="in"><header className="bar"><button className="ib" aria-label="Voltar ao treino" onClick={() => back()}><X size={22} /></button><div className="t">Salvar treino</div></header>
    <SaveForm v={v} set={setV} />
    <div className="row wrap">{files.map((f, i) => <button key={i} aria-label="Remover foto" onClick={() => setFiles(files.filter((_, k) => k !== i))}><img alt="" src={URL.createObjectURL(f)} style={{ width: 76, height: 76, objectFit: 'cover', borderRadius: 10 }} /></button>)}
      {files.length < 3 && <label className="btn s" style={{ width: 'auto' }}><Camera size={18} strokeWidth={1.6} />Foto<input type="file" accept="image/*" hidden multiple onChange={(e) => setFiles([...files, ...e.target.files].slice(0, 3))} /></label>}</div>
    {r && <label className="row sm"><input type="checkbox" checked={upd} onChange={(e) => setUpd(e.target.checked)} style={{ width: 22, height: 22, accentColor: 'var(--g)' }} />Atualizar a rotina com as cargas e séries de hoje</label>}
    <label className="row sm" style={{ alignItems: 'flex-start' }}><input type="checkbox" checked={pub} onChange={(e) => setPub(e.target.checked)} style={{ width: 22, height: 22, flex: 'none', accentColor: 'var(--g)' }} /><span>Publicar na Dupla<span className="mut" style={{ display: 'block' }}>{other().n} vai ver o treino, as fotos e o que você escreveu em "Como foi?"</span></span></label>
    <button className="btn p" disabled={busy} onClick={save}>{busy ? 'Salvando' : 'Salvar treino'}</button></div>;
}
export function Done({ w, tips, pub }) {
  const t = totals(w), n = workouts().length, s = streak(), f = flame();
  return <div className="in" style={{ paddingTop: 'calc(48px + var(--st))' }}>
    <p className="mono g sm">Treino nº {n}</p><h1>Treino concluído</h1><p className="mut">{w.n}</p>
    <Body data={muscles([w])} h={250} />
    <div className="card"><Stats items={[['Duração', clock(w.dur)], ['Volume', fvol(t.vol)], ['Séries', t.sets], ['Semanas seguidas', s]]} /></div>
    {pub && <div className="card row" style={{ flexDirection: 'row' }}><Fogo n={f.n} on={f.now} size={52} /><span className="f1 col" style={{ gap: 0 }}><span>{f.now ? 'Foguinho aceso' : 'Publicado na Dupla'}</span><span className="sm mut">Nesta semana: você {f.me.size}/{f.goal}, {other().n} {f.you.size}/{f.goal}</span></span></div>}
    {!!w.prs.length && <div className="card"><h2>Recordes</h2>{w.prs.map((p, i) => <div className="row sp" key={i}><span className="row f1"><Trophy size={18} className="g" strokeWidth={1.6} style={{ flex: 'none' }} /><span className="col"><span>{ex(p.ex).n}</span><span className="xs mut">{PRN[p.t]}</span></span></span><span className="mono">{fpr(p.t, p.v)}</span></div>)}</div>}
    {!!tips.length && <div className="card"><h2>Próxima vez</h2>{tips.map(([a, b], i) => <div className="row sp" key={i}><span className="f1">{a}</span><span className={'mono sm ' + (b.down ? 'mut' : 'g')}>{b.kg ? fw(b.kg) : b}</span></div>)}</div>}
    <button className="btn p" onClick={() => back()}>Pronto</button></div>;
}

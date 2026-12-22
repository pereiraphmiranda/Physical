'use client';
import { Play, Settings, CloudOff } from 'lucide-react';
import { workouts, streak, weekStart, muscles, since, iso, totals, fvol, fdur, ex, MUS } from '../lib/calc';
import { all, useStore, cfg, status } from '../lib/store';
import { push } from '../lib/nav';
import { target } from '../lib/trainer';
import { Body, Stats } from './ui';
import { toWorkout } from '../lib/trainer';
import { begin, fromRoutine } from './Live';
import { nextDay } from './Treinos';
import { WCard } from './Historico';
import { user, other } from '../lib/user';
import { Fogo } from './Dupla';
import { flame } from '../lib/duo';
import Ajustes from './Ajustes';
import { fw } from '../lib/calc';

export default function Hoje({ ir }) {
  useStore();
  const ws = workouts(), now = new Date(), h = now.getHours(), wk = weekStart(), semana = ws.filter((w) => w.start >= wk), days = new Set(semana.map((w) => w.day)), goal = cfg().weekGoal;
  const hoje = all('routine').filter((r) => r.days?.includes(now.getDay())), n = nextDay(), feito = days.has(iso());
  const m = muscles(since(7, ws)), s = streak(ws), top = Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => MUS[k].toLowerCase());
  const fg = flame();
  const sum = semana.reduce((a, w) => { const t = totals(w); return [a[0] + t.dur, a[1] + t.vol, a[2] + t.sets]; }, [0, 0, 0]);
  return <div className="tab">
    <div className="row sp"><span className="mono sm mut">{now.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')} {now.toLocaleDateString('pt-BR').replace(/\//g, '.')}</span><span className="row" style={{ gap: 0 }}>{status.pending > 0 && <CloudOff size={18} className="mut" aria-label="Esperando internet" />}<button className="ib" aria-label="Ajustes" style={{ margin: '-10px -10px -10px 0' }} onClick={() => push(Ajustes)}><Settings size={21} strokeWidth={1.5} /></button></span></div>
    <h1>{feito ? 'Treino feito' : (h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite') + (user().n ? ', ' + user().n : '')}</h1>
    <div className="wk">{['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((d, i) => { const t = new Date(wk); t.setDate(t.getDate() + i); const k = iso(t); return <span key={d}>{d}<i className={(days.has(k) ? 'on ' : '') + (k === iso() ? 'now' : '')}>{t.getDate()}</i></span>; })}</div>
    <div className="row sp sm"><span><span className="mono g">{semana.length}</span> de <span className="mono">{goal}</span> treinos na semana</span><span className="mut">{s ? <><span className="mono">{s}</span> {s > 1 ? 'semanas seguidas' : 'semana'}</> : 'Comece sua sequência'}</span></div>
    <button className="card row" style={{ flexDirection: 'row', padding: '10px 16px' }} onClick={() => ir('dupla')}><Fogo n={fg.n} on={fg.now} size={42} /><span className="f1 col" style={{ gap: 0 }}><span>Foguinho da dupla</span><span className="sm mut">{fg.now ? 'Aceso nesta semana' : `Você ${fg.me.size}/${fg.goal}, ${other().n} ${fg.you.size}/${fg.goal}`}</span></span></button>
    {n && n.day.list.length > 0 && <div className="card"><div className="row sp"><h2>{n.day.name}</h2><span className="sm mut">Treinador</span></div><div>{n.day.list.slice(0, 4).map((i) => { const t = target(n.p, i); return <div className="row sp sm" key={i.key} style={{ minHeight: 30 }}><span className="el f1">{i.x.n}</span><span className="mono mut">{t.kg ? fw(t.kg) : `${i.n} séries`}</span></div>; })}{n.day.list.length > 4 && <span className="sm mut">e mais {n.day.list.length - 4}</span>}</div><button className="btn p" onClick={() => begin(toWorkout(n.p, n.day, n.i))}><Play size={17} />Começar</button></div>}
    {hoje.map((r) => <div className="card" key={r.id}><div className="row sp"><h2>{r.n}</h2><span className="sm mut">Rotina de hoje</span></div><p className="sm mut">{r.ex.map((e) => ex(e.id).n).join(', ')}</p><button className={'btn ' + (n ? '' : 'p')} onClick={() => begin(fromRoutine(r))}><Play size={17} />Começar</button></div>)}
    {!n && !hoje.length && <div className="card"><h2>O que vamos treinar?</h2><p className="mut">Escolha uma rotina, um programa pronto ou deixe o treinador montar para você.</p><button className="btn p" onClick={() => ir('treinos')}>Escolher treino</button><button className="btn" onClick={() => begin({ n: 'Treino livre' })}>Começar vazio</button></div>}
    <div className="card"><h2>Últimos 7 dias</h2><Body data={m} h={250} /><p className="sm mut" style={{ textAlign: 'center' }}>{top.length ? `Mais trabalhados: ${top.join(', ')}` : 'Os músculos acendem conforme você treina'}</p>{semana.length > 0 && <Stats items={[['Tempo na semana', fdur(sum[0])], ['Volume', fvol(sum[1])], ['Séries', sum[2]]]} />}</div>
    {ws.length > 0 && <div className="gap"><h2>Treinos recentes</h2>{ws.slice(0, 3).map((w) => <WCard key={w.id} w={w} />)}</div>}
  </div>;
}

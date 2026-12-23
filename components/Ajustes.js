'use client';
import { LogOut, Download } from 'lucide-react';
import { cfg, setCfg, useStore, status, sync } from '../lib/store';
import { csv, clock, iso } from '../lib/calc';
import { sheet, toast, home } from '../lib/nav';
import { beep } from '../lib/rest';
import { supabase } from '../lib/supabase';
import { Page, Seg, Toggle, Num, ask } from './ui';
import { RestPick, Plates } from './Editor';
export default function Ajustes() {
  useStore();
  const c = cfg(), G = ({ t, children }) => <div className="card" style={{ paddingBottom: 6 }}><h2>{t}</h2><div>{children}</div></div>;
  const notify = async (v) => { if (v && typeof Notification !== 'undefined' && (await Notification.requestPermission()) !== 'granted') return toast('Libere as notificações nos ajustes do celular'); setCfg({ notify: v }); };
  const save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv()], { type: 'text/csv' })); a.download = `physical-${iso()}.csv`; a.click(); };
  return <Page title="Ajustes">
    {G({ t: 'Descanso e avisos', children: <><button className="li" onClick={() => sheet(RestPick, { v: c.rest, on: (rest) => setCfg({ rest }) })}><span className="f1">Descanso padrão</span><span className="mono b">{c.rest ? clock(c.rest) : 'desligado'}</span></button>
      <div className="li" style={{ flexWrap: 'wrap' }}><span className="f1">Som</span><div style={{ width: '100%' }}><Seg v={c.vol} on={(vol) => { setCfg({ vol }); beep([880, 1320], vol); }} opts={[[0, 'Mudo'], [0.25, 'Baixo'], [0.6, 'Médio'], [1, 'Alto']]} /></div></div>
      <Toggle n="Vibrar" v={c.vibrate} on={(vibrate) => setCfg({ vibrate })} /><Toggle n="Notificação no fim do descanso" d="Pode falhar com a tela bloqueada" v={c.notify} on={notify} /><Toggle n="Aviso de recorde ao vivo" v={c.livePR} on={(livePR) => setCfg({ livePR })} /></> })}
    {G({ t: 'Durante o treino', children: <><Toggle n="Manter a tela acesa" v={c.awake} on={(awake) => setCfg({ awake })} /><Toggle n="Registrar RPE" d="Esforço de cada série, de 6 a 10" v={c.rpe} on={(rpe) => setCfg({ rpe })} /><Toggle n="Rolar sozinho nos supersets" v={c.superScroll} on={(superScroll) => setCfg({ superScroll })} /><Toggle n="Cronômetro na série" d="Para prancha e outros exercícios de tempo" v={c.inline} on={(inline) => setCfg({ inline })} />
      <div className="li" style={{ flexWrap: 'wrap' }}><span className="f1">Valores anteriores</span><div style={{ width: '100%' }}><Seg v={c.prev} on={(prev) => setCfg({ prev })} opts={[['any', 'Último treino'], ['routine', 'Mesma rotina']]} /></div></div></> })}
    {G({ t: 'Aquecimento', children: <>{c.warm.map(([p, r], i) => <div className="li" key={i}><span className="f1 mut">Série {i + 1}</span><span className="field" style={{ width: 88, minHeight: 44 }}><Num int v={p} label="Porcentagem da carga" on={(v) => setCfg({ warm: c.warm.map((k, j) => (j === i ? [v || 0, k[1]] : k)) })} />%</span><span className="field" style={{ width: 96, minHeight: 44 }}><Num int v={r} label="Repetições" on={(v) => setCfg({ warm: c.warm.map((k, j) => (j === i ? [k[0], v || 0] : k)) })} />rep</span></div>)}
      <div className="row" style={{ padding: '10px 0' }}><button className="btn s" disabled={c.warm.length > 5} onClick={() => setCfg({ warm: [...c.warm, [90, 1]] })}>Adicionar</button><button className="btn s" disabled={c.warm.length < 2} onClick={() => setCfg({ warm: c.warm.slice(0, -1) })}>Remover última</button></div><Toggle n="Contar nas estatísticas" d="Volume, séries e recordes" v={c.warmCount} on={(warmCount) => setCfg({ warmCount })} /></> })}
    {G({ t: 'Geral', children: <><div className="li"><span className="f1">Unidade</span><div style={{ width: 150 }}><Seg v={c.unit} on={(unit) => setCfg({ unit })} opts={[['kg', 'kg'], ['lb', 'lb']]} /></div></div><button className="li" onClick={() => sheet(Plates, {})}><span className="f1">Barra e anilhas</span><span className="b">Abrir</span></button><div className="li" style={{ flexWrap: 'wrap' }}><span className="f1">Meta de treinos por semana</span><div style={{ width: '100%' }}><Seg v={c.weekGoal} on={(weekGoal) => setCfg({ weekGoal })} opts={[2, 3, 4, 5, 6, 7].map((n) => [n, String(n)])} /></div></div></> })}
    {G({ t: 'Seus dados', children: <><button className="li" onClick={sync}><span className="f1 col"><span>Sincronização</span><span className="sm mut">{status.pending ? `${status.pending} ${status.pending > 1 ? 'itens esperando' : 'item esperando'} internet` : 'Tudo salvo na nuvem'}</span></span><span className="b">Sincronizar</span></button><button className="li" onClick={save}><Download size={19} strokeWidth={1.6} />Baixar todos os treinos (CSV)</button>
      <button className="li r" onClick={() => ask({ title: 'Sair?', text: status.pending ? 'Há treinos que ainda não subiram para a nuvem. Eles ficam guardados neste celular até você entrar de novo.' : '', yes: 'Sair', danger: true, onYes: () => home(() => { localStorage.removeItem('phys_uid'); supabase.auth.signOut({ scope: 'local' }); }) })}><LogOut size={19} strokeWidth={1.6} />Sair</button></> })}
    <p className="xs mut">Imagens dos exercícios: free-exercise-db (domínio público). Mapa do corpo: react-body-highlighter e react-native-body-highlighter (licença MIT, © 2020 GV79 e © 2022 ELABBASSI Hicham). Fotos HEIC: heic-to (LGPL-3.0).</p>
  </Page>;
}

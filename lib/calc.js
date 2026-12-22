import BASE from '../data/exercicios.json';
import { all, get, cfg } from './store';
import { fem } from './user';

export const MUS = { pei: 'Peito', dors: 'Dorsais', costas: 'Meio das costas', trap: 'Trapézio', omb: 'Ombros', dpost: 'Deltoide posterior', bi: 'Bíceps', tri: 'Tríceps', anteb: 'Antebraço', abd: 'Abdômen', lomb: 'Lombar', glut: 'Glúteos', quad: 'Quadríceps', post: 'Posterior de coxa', adut: 'Adutores', abdut: 'Abdutores', pant: 'Panturrilha', cardio: 'Cardio' };
export const EQP = { barra: 'Barra', barraw: 'Barra W', halter: 'Halteres', cabo: 'Cabo', maquina: 'Máquina', kettlebell: 'Kettlebell', corpo: 'Peso do corpo', outro: 'Outro' };
export const TYPES = { wr: 'Peso e repetições', bw: 'Repetições (carga opcional)', time: 'Tempo', dist: 'Distância e tempo' };
export const KIND = { n: 'Normal', w: 'Aquecimento', d: 'Drop set', f: 'Até a falha' };
const map = Object.fromEntries(BASE.map((x) => [x.id, x]));
export const ex = (id) => get('exercise', id) || map[id] || { id, n: 'Exercício removido', m: 'abd', s: [], t: 'wr', eq: 'outro', p: '' };
export const allEx = () => [...all('exercise'), ...BASE].sort((a, b) => a.n.localeCompare(b.n, 'pt'));
export const img = (x, i = 0) => (x.im ? `https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@a304abf2afcf2d2e89db658431f2a1ae52b5ebf1/exercises/${encodeURIComponent(x.id)}/${i}.jpg` : null);

// Unidades: tudo é guardado em kg
const LB = 2.2046226;
export const unit = () => cfg().unit;
export const W = (kg) => (kg == null || kg === '' ? null : unit() === 'lb' ? Math.round(kg * LB * 10) / 10 : Math.round(kg * 100) / 100);
export const toKg = (v) => (v == null ? null : unit() === 'lb' ? v / LB : v);
export const nf = (v, d = 1) => (v == null ? '–' : v.toLocaleString('pt-BR', { maximumFractionDigits: d }));
export const fw = (kg, d = 1) => (kg == null ? '–' : nf(W(kg), d) + ' ' + unit());
export const fvol = (kg) => { const v = W(kg) || 0; return v >= 10000 ? nf(v / 1000) + (unit() === 'kg' ? ' t' : ' mil lb') : nf(v, 0) + ' ' + unit(); };
export const clock = (s) => { s = Math.max(0, Math.round(s || 0)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}`; };
export const fdur = (s) => { const m = Math.round((s || 0) / 60); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}min` : `${m}min`; };

export const DAY = 864e5;
export const iso = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const fromIso = (s) => new Date(s + 'T12:00:00');
export const fdate = (t, o = { day: '2-digit', month: 'short' }) => new Date(t).toLocaleDateString('pt-BR', o).replace('.', '');
export const weekStart = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
const nextWeek = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + 7 * n); return d.getTime(); };

export const workouts = () => all('workout').sort((a, b) => b.start - a.start);
export const e1rm = (kg, r) => (!kg || !r ? 0 : r === 1 ? kg : kg * (1 + Math.min(r, 15) / 30));
export const counts = (s) => s.done && (s.k !== 'w' || cfg().warmCount);
export const setVol = (s) => (s.kg || 0) * (s.reps || 0);

export function totals(w) {
  let vol = 0, sets = 0, reps = 0;
  for (const e of w.ex) for (const s of e.sets) if (counts(s)) { sets++; vol += setVol(s); reps += s.reps || 0; }
  return { vol, sets, reps, dur: w.dur || 0, prs: w.prs?.length || 0 };
}
export function muscles(list) { // séries por músculo: principal vale 1, auxiliar 0,5
  const o = {};
  for (const w of list) for (const e of w.ex) {
    const x = ex(e.id), n = e.sets.filter(counts).length;
    if (!n || x.m === 'cardio') continue;
    o[x.m] = (o[x.m] || 0) + n;
    for (const k of x.s || []) o[k] = (o[k] || 0) + n / 2;
  }
  return o;
}
export function history(id, list = workouts()) {
  const out = [];
  for (const w of list) {
    const sets = w.ex.filter((e) => e.id === id).flatMap((e) => e.sets).filter((s) => s.done);
    if (sets.length) out.push({ w, sets, work: sets.filter(counts) });
  }
  return out;
}
const max = (a) => a.reduce((x, y) => Math.max(x, y || 0), 0);
export function sess(work) {
  return { kg: max(work.map((s) => s.kg)), rm: max(work.map((s) => e1rm(s.kg, s.reps))), sv: max(work.map(setVol)), vol: work.reduce((a, s) => a + setVol(s), 0), reps: max(work.map((s) => s.reps)), tot: work.reduce((a, s) => a + (s.reps || 0), 0), sec: max(work.map((s) => s.sec)), km: max(work.map((s) => s.km)) };
}
export function records(id, list) {
  const h = history(id, list), r = { n: h.length, kg: 0, rm: 0, sv: 0, vol: 0, reps: 0, sec: 0, km: 0, by: {} };
  for (const { work } of h) {
    const s = sess(work);
    for (const k of ['kg', 'rm', 'sv', 'vol', 'reps', 'sec', 'km']) r[k] = Math.max(r[k], s[k]);
    for (const x of work) if (x.kg && x.reps) r.by[x.reps] = Math.max(r.by[x.reps] || 0, x.kg);
  }
  return r;
}
export const PRN = { kg: 'Maior carga', rm: '1RM estimado', reps: 'Mais repetições', sec: 'Maior tempo', km: 'Maior distância' };
export function prOf(x, s, rec) { // rec: recordes antes desta série
  if (!rec?.n || s.k === 'w') return [];
  const o = [];
  if (s.kg && s.reps) { if (s.kg > rec.kg + 0.01) o.push(['kg', s.kg]); if (e1rm(s.kg, s.reps) > rec.rm + 0.01) o.push(['rm', e1rm(s.kg, s.reps)]); }
  else if (s.reps > rec.reps && !rec.kg) o.push(['reps', s.reps]);
  if (x.t === 'time' && s.sec > rec.sec) o.push(['sec', s.sec]);
  if (x.t === 'dist' && s.km > rec.km) o.push(['km', s.km]);
  return o;
}
export const fpr = (t, v) => (t === 'sec' ? clock(v) : t === 'km' ? nf(v, 2) + ' km' : t === 'reps' ? v + ' reps' : fw(v));
export function setText(x, s) {
  if (x.t === 'time') return clock(s.sec);
  if (x.t === 'dist') return `${nf(s.km || 0, 2)} km em ${clock(s.sec)}`;
  if (x.t === 'bw') return (s.kg ? '+' + fw(s.kg) + ' × ' : '') + (s.reps || 0) + (s.kg ? '' : ' reps');
  return `${fw(s.kg || 0)} × ${s.reps || 0}`;
}
export function streak(list = workouts()) {
  const g = new Set(list.map((w) => weekStart(w.start)));
  let t = weekStart(), n = 0;
  if (!g.has(t)) t = nextWeek(t, -1);
  while (g.has(t)) { n++; t = nextWeek(t, -1); }
  return n;
}
export function lastFull(id, rid) { // valores anteriores
  for (const w of workouts()) {
    if (rid && w.rid !== rid) continue;
    const e = w.ex.find((k) => k.id === id && k.sets.some((s) => s.done));
    if (e) return e.sets.filter((s) => s.done);
  }
  return null;
}
export const PER = { 30: '30 dias', 90: '3 meses', 365: '1 ano', 0: 'Tudo' };
export const since = (d, list = workouts()) => (d ? list.filter((w) => w.start > Date.now() - d * DAY) : list);

// Nível de força aproximado: 1RM dividido pelo peso corporal
const STD = { 'Barbell_Bench_Press_-_Medium_Grip': [0.5, 0.75, 1.1, 1.5], Barbell_Squat: [0.75, 1.1, 1.5, 2.1], Barbell_Deadlift: [1, 1.35, 1.85, 2.4] };
const STD_F = { 'Barbell_Bench_Press_-_Medium_Grip': [0.3, 0.5, 0.75, 1], Barbell_Squat: [0.5, 0.8, 1.15, 1.6], Barbell_Deadlift: [0.65, 1, 1.35, 1.8] };
export function level(id, rm) {
  const s = (fem() ? STD_F : STD)[id], bw = all('measure').filter((m) => m.peso).sort((a, b) => b.day.localeCompare(a.day))[0]?.peso;
  if (!s || !rm) return null;
  if (!bw) return { need: true };
  const r = rm / bw, i = s.filter((v) => r >= v).length;
  return { name: ['Começando', 'Iniciante', 'Intermediário', 'Avançado', 'Elite'][i], i, r, next: s[i] ? s[i] * bw : null };
}
export function platesFor(kg, bar, list) {
  let side = (kg - bar) / 2; const out = [];
  for (const p of [...list].sort((a, b) => b - a)) while (side >= p - 1e-6) { out.push(p); side -= p; }
  return { out, rest: Math.round(side * 200) / 100 };
}
export function csv() {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['data', 'treino', 'duracao_min', 'exercicio', 'serie', 'tipo', 'kg', 'reps', 'segundos', 'km', 'rpe', 'nota'].join(',')];
  for (const w of workouts()) for (const e of w.ex) e.sets.forEach((s, i) => s.done && rows.push([q(new Date(w.start).toLocaleString('pt-BR')), q(w.n), Math.round(w.dur / 60), q(ex(e.id).n), i + 1, q(KIND[s.k]), s.kg ?? '', s.reps ?? '', s.sec ?? '', s.km ?? '', s.rpe ?? '', q(e.note)].join(',')));
  return '\ufeff' + rows.join('\n');
}
// Execução por tipo de movimento
export const HOW = {
  supino: ['Apoie bem pés, quadril e parte alta das costas. Junte as escápulas.', 'Desça a carga com controle até a linha do peito, cotovelos a uns 45° do tronco.', 'Empurre até quase estender os braços, sem perder o apoio das escápulas.'],
  flexao: ['Mãos um pouco além dos ombros e corpo em linha reta.', 'Desça até o peito chegar perto do apoio, com abdômen firme.', 'Empurre o chão e suba sem deixar o quadril cair.'],
  mergulho: ['Sustente o corpo com os ombros longe das orelhas.', 'Desça até uma amplitude confortável para os ombros.', 'Suba estendendo os cotovelos. Tronco inclinado usa mais peito, reto usa mais tríceps.'],
  mergulhomaq: ['Ajuste o banco e segure as alças com ombros baixos.', 'Empurre para baixo até estender os cotovelos.', 'Volte devagar, sem deixar os ombros subirem.'],
  crucifixo: ['Cotovelos levemente dobrados e escápulas juntas.', 'Abra os braços até sentir o peito alongar, sem dor no ombro.', 'Feche como em um abraço, mantendo o ângulo dos cotovelos.'],
  pullover: ['Mantenha os braços quase estendidos e as costelas baixas.', 'Leve a carga na direção oposta ao quadril até alongar as costas.', 'Puxe de volta usando as costas, não os braços.'],
  puxada: ['Sente firme, peito aberto e ombros baixos.', 'Puxe levando os cotovelos para baixo, até a barra chegar perto do peito.', 'Volte devagar até alongar as costas por completo.'],
  barrafixa: ['Pendure com os braços estendidos e abdômen firme.', 'Puxe os cotovelos para baixo até o queixo passar da barra.', 'Desça com controle até estender os braços.'],
  remada: ['Coluna neutra e abdômen firme durante todo o movimento.', 'Puxe os cotovelos para trás e junte as escápulas.', 'Volte devagar até alongar as costas, sem balançar o tronco.'],
  remadacorpo: ['Corpo em linha reta, pendurado sob a barra ou fita.', 'Puxe o peito até as mãos.', 'Desça com controle, sem deixar o quadril cair.'],
  desenvolvimento: ['Carga na altura dos ombros, abdômen e glúteos firmes.', 'Empurre para cima até quase estender os cotovelos.', 'Desça com controle, sem arquear a lombar.'],
  elevacao: ['Braços ao lado do corpo, cotovelos levemente dobrados.', 'Eleve até a altura dos ombros, sem impulso.', 'Desça devagar, controlando a carga.'],
  remadaalta: ['Pegada na largura dos ombros ou um pouco maior.', 'Suba os cotovelos até no máximo a altura dos ombros.', 'Desça devagar. Pare se sentir incômodo no ombro.'],
  posterior: ['Tronco estável e ombros longe das orelhas.', 'Leve os braços para trás e para fora, com os cotovelos na altura dos ombros.', 'Volte devagar, mantendo tensão atrás do ombro.'],
  rotacao: ['Use carga leve e cotovelo a 90°.', 'Gire o braço devagar, sem mover o cotovelo.', 'Volte com controle até a posição inicial.'],
  encolhimento: ['Braços estendidos e pescoço neutro.', 'Suba os ombros em direção às orelhas e segure um instante.', 'Desça devagar, sem girar os ombros.'],
  rosca: ['Cotovelos parados ao lado do corpo ou no apoio.', 'Dobre os cotovelos e suba a carga sem balançar.', 'Desça devagar até quase estender os braços.'],
  triceps: ['Mantenha os cotovelos parados, apontando sempre para o mesmo lugar.', 'Estenda os cotovelos até contrair o tríceps.', 'Volte devagar até sentir o tríceps alongar.'],
  punho: ['Apoie os antebraços e deixe só as mãos livres.', 'Dobre os punhos levantando a carga.', 'Desça devagar em toda a amplitude.'],
  pegada: ['Segure a carga com os dedos firmes.', 'Mantenha os ombros baixos e a postura reta.', 'Pare antes de perder a pegada.'],
  agachamento: ['Pés na largura dos ombros e abdômen firme.', 'Desça com os joelhos seguindo a direção dos pés, coluna neutra.', 'Suba empurrando o chão com o pé inteiro.'],
  agachalivre: ['Pés na largura dos ombros e peito aberto.', 'Desça até onde mantiver a coluna neutra e os calcanhares no chão.', 'Suba empurrando o chão com o pé inteiro.'],
  legpress: ['Costas e quadril colados no banco, pés no meio da plataforma.', 'Desça até onde o quadril não descolar do banco.', 'Empurre sem travar os joelhos no final.'],
  avanco: ['Dê um passo longo e mantenha o tronco firme.', 'Desça o joelho de trás em direção ao chão.', 'Suba empurrando com o pé da frente inteiro.'],
  avancolivre: ['Dê um passo longo e mantenha o tronco firme.', 'Desça o joelho de trás em direção ao chão.', 'Suba empurrando com o pé da frente inteiro.'],
  extensora: ['Alinhe os joelhos com o eixo da máquina.', 'Estenda as pernas até contrair a coxa.', 'Desça devagar, sem soltar a carga.'],
  flexora: ['Alinhe os joelhos com o eixo da máquina e fixe o quadril.', 'Dobre os joelhos trazendo o apoio até você.', 'Volte devagar até quase estender as pernas.'],
  nordica: ['Prenda os pés e mantenha o corpo reto dos joelhos aos ombros.', 'Incline o corpo para a frente o mais devagar que conseguir.', 'Use as mãos para ajudar na volta, se precisar.'],
  terra: ['Barra sobre o meio dos pés, coluna neutra e abdômen firme.', 'Empurre o chão e mantenha a barra perto das pernas.', 'Termine em pé, sem jogar a lombar para trás, e desça com controle.'],
  stiff: ['Joelhos levemente dobrados e coluna neutra.', 'Leve o quadril para trás até alongar o posterior de coxa.', 'Volte levando o quadril para a frente e contraindo os glúteos.'],
  lombar: ['Apoie o quadril e mantenha o pescoço neutro.', 'Desça com controle, sem relaxar o abdômen.', 'Suba até alinhar o corpo, sem passar da linha reta.'],
  gluteo: ['Abdômen firme e costelas baixas.', 'Estenda o quadril até contrair os glúteos.', 'Volte com controle, sem arquear a lombar.'],
  gluteolivre: ['Abdômen firme e costelas baixas.', 'Estenda o quadril até contrair os glúteos.', 'Volte com controle, sem arquear a lombar.'],
  abdutora: ['Sente ou fique em pé com o tronco estável.', 'Mova as pernas contra a resistência, sem impulso.', 'Volte devagar, mantendo a tensão.'],
  panturrilha: ['Apoie a ponta dos pés e deixe os calcanhares livres.', 'Suba o máximo que conseguir e segure um instante.', 'Desça devagar até alongar a panturrilha.'],
  panturrilhalivre: ['Apoie a ponta dos pés e deixe os calcanhares livres.', 'Suba o máximo que conseguir e segure um instante.', 'Desça devagar até alongar a panturrilha.'],
  abdominal: ['Solte o ar e contraia o abdômen antes de mover.', 'Aproxime costelas e quadril, sem puxar o pescoço.', 'Volte devagar, mantendo a lombar sob controle.'],
  abdominalcarga: ['Solte o ar e contraia o abdômen antes de mover.', 'Mova o tronco com controle, sem usar impulso.', 'Volte devagar, resistindo à carga.'],
  prancha: ['Apoie os antebraços e alinhe cabeça, quadril e pés.', 'Contraia abdômen e glúteos e respire normalmente.', 'Pare quando o quadril começar a cair.'],
  olimpico: ['Movimento técnico: comece bem leve e, se puder, com um treinador.', 'Mantenha a carga perto do corpo e use a força das pernas e do quadril.', 'Receba a carga com o corpo firme e estável.'],
  funcional: ['Aqueça antes e mantenha um ritmo que permita boa técnica.', 'Amorteça cada contato com o chão dobrando os joelhos.', 'Reduza o ritmo se perder a postura.'],
  cardiotempo: ['Comece leve por alguns minutos.', 'Mantenha um ritmo constante e a postura alta.', 'Diminua aos poucos antes de parar.'],
  cardio: ['Comece leve por alguns minutos.', 'Mantenha um ritmo em que consiga controlar a respiração.', 'Diminua aos poucos antes de parar.'],
};

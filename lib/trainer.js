import { ex, records, weekStart, DAY, fromIso } from './calc';
import { get, put } from './store';

export const GOALS = { massa: 'Ganhar massa', forca: 'Ganhar força', saude: 'Condicionamento e definição' };
export const LEVELS = ['Iniciante', 'Intermediário', 'Avançado'];
export const GEAR = { maquina: 'Máquinas', cabo: 'Cabos e polias', barra: 'Barra e anilhas', halter: 'Halteres', fixa: 'Barra fixa ou paralelas', kettlebell: 'Kettlebell' };
export const FOCUS = ['pei', 'dors', 'omb', 'bi', 'tri', 'quad', 'post', 'glut', 'pant', 'abd'];
export const LIMITS = { ombro: 'Ombro', cotovelo: 'Cotovelo', punho: 'Punho', lombar: 'Lombar', quadril: 'Quadril', joelho: 'Joelho' };
export const VARIETY = { blocos: ['Blocos de 6 semanas', 'Os exercícios mudam a cada 6 semanas'], fixo: ['Sempre igual', 'Mesmos exercícios até você trocar'], variado: ['Variado', 'Acessórios mudam toda semana'] };

// Opções por função, da mais indicada para a menos
const SLOT = {
  peito1: 'Barbell_Bench_Press_-_Medium_Grip Dumbbell_Bench_Press Machine_Bench_Press Leverage_Chest_Press Smith_Machine_Bench_Press Pushups Incline_Push-Up',
  peito2: 'Incline_Dumbbell_Press Barbell_Incline_Bench_Press_-_Medium_Grip Leverage_Incline_Chest_Press Smith_Machine_Incline_Bench_Press Incline_Cable_Chest_Press Decline_Push-Up Push-Up_Wide',
  peito3: 'Butterfly Cable_Crossover Dumbbell_Flyes Low_Cable_Crossover Incline_Dumbbell_Flyes Dips_-_Chest_Version Push-Up_Wide',
  puxar1: 'Wide-Grip_Lat_Pulldown Pullups Close-Grip_Front_Lat_Pulldown V-Bar_Pulldown Chin-Up Underhand_Cable_Pulldowns One-Arm_Dumbbell_Row One-Arm_Kettlebell_Row Inverted_Row',
  puxar2: 'Seated_Cable_Rows Bent_Over_Barbell_Row Leverage_Iso_Row One-Arm_Dumbbell_Row Lying_T-Bar_Row Dumbbell_Incline_Row Bent_Over_Two-Dumbbell_Row One-Arm_Kettlebell_Row Inverted_Row',
  puxar3: 'Straight-Arm_Pulldown One_Arm_Lat_Pulldown Leverage_High_Row Bent-Arm_Dumbbell_Pullover Shotgun_Row Rope_Straight-Arm_Pulldown',
  ombro1: 'Dumbbell_Shoulder_Press Machine_Shoulder_Military_Press Seated_Barbell_Military_Press Standing_Military_Press Arnold_Dumbbell_Press Smith_Machine_Overhead_Shoulder_Press Two-Arm_Kettlebell_Military_Press',
  ombro2: 'Side_Lateral_Raise Standing_Low-Pulley_Deltoid_Raise Seated_Side_Lateral_Raise One-Arm_Side_Laterals Cable_Seated_Lateral_Raise',
  ombro3: 'Reverse_Machine_Flyes Face_Pull Reverse_Flyes Cable_Rear_Delt_Fly Seated_Bent-Over_Rear_Delt_Raise',
  biceps: 'EZ-Bar_Curl Dumbbell_Alternate_Bicep_Curl Standing_Biceps_Cable_Curl Hammer_Curls Machine_Preacher_Curls Incline_Dumbbell_Curl Cable_Hammer_Curls_-_Rope_Attachment Barbell_Curl',
  triceps: 'Triceps_Pushdown_-_Rope_Attachment Triceps_Pushdown EZ-Bar_Skullcrusher Triceps_Overhead_Extension_with_Rope Standing_Dumbbell_Triceps_Extension Machine_Triceps_Extension Lying_Dumbbell_Tricep_Extension Push-Ups_-_Close_Triceps_Position',
  agachar: 'Barbell_Squat Leg_Press Hack_Squat Smith_Machine_Squat Goblet_Squat Front_Barbell_Squat Dumbbell_Squat Bodyweight_Squat',
  unilateral: 'Split_Squat_with_Dumbbells Dumbbell_Lunges Leg_Press Dumbbell_Step_Ups Barbell_Lunge Smith_Single-Leg_Split_Squat Bodyweight_Walking_Lunge',
  extensora: 'Leg_Extensions Single-Leg_Leg_Extension Goblet_Squat Dumbbell_Squat Bodyweight_Squat',
  quadril: 'Romanian_Deadlift Stiff-Legged_Dumbbell_Deadlift Stiff-Legged_Barbell_Deadlift Pull_Through Kettlebell_One-Legged_Deadlift Smith_Machine_Stiff-Legged_Deadlift Single_Leg_Glute_Bridge',
  flexora: 'Lying_Leg_Curls Seated_Leg_Curl Standing_Leg_Curl Stiff-Legged_Dumbbell_Deadlift Floor_Glute-Ham_Raise',
  gluteo: 'Barbell_Hip_Thrust One-Legged_Cable_Kickback Barbell_Glute_Bridge Single_Leg_Glute_Bridge Butt_Lift_Bridge',
  pant: 'Standing_Calf_Raises Seated_Calf_Raise Calf_Press_On_The_Leg_Press_Machine Smith_Machine_Calf_Raise Standing_Dumbbell_Calf_Raise Standing_Barbell_Calf_Raise Donkey_Calf_Raises',
  abd: 'Cable_Crunch Plank Reverse_Crunch Ab_Crunch_Machine Hanging_Leg_Raise Dead_Bug Crunches Side_Bridge',
};
for (const k in SLOT) SLOT[k] = SLOT[k].split(' ');
const FULL = [['A', 'agachar peito1 puxar2 ombro2 flexora triceps abd biceps'], ['B', 'quadril puxar1 peito2 extensora ombro1 biceps pant abd'], ['C', 'agachar peito1 puxar1 gluteo ombro3 triceps biceps abd']].map(([n, s]) => ['Corpo todo ' + n, s]);
const UP = [['Superior A', 'peito1 puxar2 ombro1 puxar1 ombro2 triceps biceps ombro3'], ['Superior B', 'puxar1 peito2 puxar2 ombro2 peito3 biceps triceps ombro3']];
const LOW = [['Inferior A', 'agachar quadril extensora flexora pant abd gluteo unilateral'], ['Inferior B', 'quadril unilateral agachar flexora gluteo pant abd extensora']];
const PUSH = [['Empurrar A', 'peito1 ombro1 peito2 ombro2 triceps peito3 abd triceps'], ['Empurrar B', 'peito2 ombro1 peito3 ombro2 triceps abd peito1 triceps']];
const PULL = [['Puxar A', 'puxar1 puxar2 ombro3 biceps puxar3 biceps abd puxar2'], ['Puxar B', 'puxar2 puxar1 puxar3 ombro3 biceps biceps abd puxar1']];
const split = (d, lv) => ({ 2: [FULL[0], FULL[1]], 3: lv ? [UP[0], LOW[0], FULL[1]] : FULL, 4: [UP[0], LOW[0], UP[1], LOW[1]], 5: [UP[0], LOW[0], PUSH[0], PULL[0], LOW[1]], 6: [PUSH[0], PULL[0], LOW[0], PUSH[1], PULL[1], LOW[1]] }[d]);
const FOC = { pei: 'peito3', dors: 'puxar3', omb: 'ombro2', bi: 'biceps', tri: 'triceps', quad: 'extensora', post: 'flexora', glut: 'gluteo', pant: 'pant', abd: 'abd' };

const AVOID = {
  ombro: { p: ['remadaalta', 'mergulho', 'mergulhomaq', 'desenvolvimento'], id: ['Wide-Grip_Pulldown_Behind_The_Neck'], c: ['supino', 'elevacao', 'flexao', 'crucifixo', 'barrafixa'] },
  cotovelo: { p: ['mergulho'], id: ['EZ-Bar_Skullcrusher', 'Lying_Dumbbell_Tricep_Extension', 'Decline_EZ_Bar_Triceps_Extension'], c: ['triceps', 'rosca', 'barrafixa'] },
  punho: { p: ['punho', 'flexao'], id: ['Barbell_Curl', 'Front_Barbell_Squat'], c: ['supino', 'rosca'] },
  lombar: { p: ['terra', 'stiff', 'lombar', 'olimpico'], id: ['Bent_Over_Barbell_Row', 'Bent_Over_Two-Dumbbell_Row', 'Barbell_Squat', 'Front_Barbell_Squat', 'Standing_Military_Press'], c: ['agachamento', 'legpress', 'remada'] },
  quadril: { p: ['avanco', 'avancolivre', 'terra'], id: ['Hanging_Leg_Raise'], c: ['agachamento', 'legpress', 'stiff', 'gluteo'] },
  joelho: { p: ['avanco', 'avancolivre', 'extensora'], id: ['Front_Barbell_Squat'], c: ['agachamento', 'agachalivre', 'legpress'] },
};
export const blocked = (x, lim = []) => lim.some((l) => AVOID[l].p.includes(x.p) || AVOID[l].id.includes(x.id));
export const caution = (x, lim = []) => lim.filter((l) => AVOID[l].c.includes(x.p));
const FIXA = new Set(['barrafixa', 'mergulho', 'remadacorpo']);
export function canDo(x, gear) {
  if (FIXA.has(x.p) || x.id === 'Hanging_Leg_Raise') return gear.includes('fixa');
  if (x.eq === 'corpo' || x.eq === 'outro') return true;
  return gear.includes(x.eq === 'barraw' ? 'barra' : x.eq);
}
const ok = (x, c) => canDo(x, c.gear) && !blocked(x, c.lim) && !(c.excl || []).includes(x.id);

export const week = (p) => Math.max(0, Math.floor((weekStart() - weekStart(fromIso(p.start).getTime()) + DAY / 2) / (7 * DAY)));
export const isDeload = (p) => p.cfg.deload && week(p) % 7 === 6;
export const COUNT = { 30: 4, 45: 5, 60: 6, 75: 7, 90: 8 };

function scheme(c, x, i, focus) {
  const big = x.c && i < 3, lv = c.level;
  let r = c.goal === 'forca' && lv ? (big ? [4, 4, 6, 180] : [3, 8, 12, 90]) : c.goal === 'saude' || !lv ? [3, 10, 15, big ? 90 : 60] : big ? [3, 6, 10, 120] : [3, 10, 15, 75];
  if (c.goal !== 'saude' && !lv && big) r = [3, 8, 12, 90];
  let [n, lo, hi, rest] = r;
  if (lv === 2 && i < 2) n++;
  if (focus) n++;
  if (c.min === 30) n = Math.min(n, 3);
  return { n, lo, hi, rest: c.rest || rest };
}
export function build(p) {
  const c = p.cfg, w = week(p), block = Math.floor(w / 6);
  return split(c.days, c.level).map(([name, s], d) => {
    let slots = s.split(' ').slice(0, COUNT[c.min]);
    const extra = (c.focus || []).map((m) => FOC[m]).filter((k) => s.includes(k) && !slots.includes(k));
    extra.slice(0, 2).forEach((k, i) => { slots[slots.length - 1 - i] = k; });
    const used = new Set(), list = [];
    slots.forEach((slot, i) => {
      const key = d + ':' + i, sw = p.once?.[key] || p.swaps?.[key];
      let pool = SLOT[slot].map(ex).filter((x) => ok(x, c) && !used.has(x.id));
      if (c.level === 0) pool = [...pool].sort((a, b) => (a.eq === 'barra' ? 1 : 0) - (b.eq === 'barra' ? 1 : 0));
      const dup = slots.slice(0, i).filter((k) => k === slot).length;
      const seed = (c.variety === 'blocos' ? block : 0) + (c.variety === 'variado' && i > 1 ? w : 0) + (d % 2 && i > 1 ? 1 : 0) + dup;
      const top = pool.slice(0, 4);
      const x = sw && !(c.excl || []).includes(sw) && !used.has(sw) ? ex(sw) : top.length ? top[seed % top.length] : null;
      if (!x) return;
      used.add(x.id);
      list.push({ key, slot, x, ...scheme(c, x, i, (c.focus || []).includes(x.m)), care: caution(x, c.lim) });
    });
    return { name, list };
  });
}
export function options(p, item, day) { // quatro alternativas para trocar
  const used = day.list.map((i) => i.x.id);
  return SLOT[item.slot].map(ex).filter((x) => !used.includes(x.id) && ok(x, p.cfg)).slice(0, 4);
}
const STEP = { barra: 2.5, barraw: 2.5, halter: 2, maquina: 5, cabo: 2.5, kettlebell: 4 };
const big = (x) => ['quad', 'post', 'glut'].includes(x.m) && x.c;
export const step = (x) => (STEP[x.eq] || 2.5) * (big(x) && x.eq === 'barra' ? 2 : 1);
const round = (kg, x) => { const s = x.eq === 'halter' ? 1 : x.eq === 'maquina' ? 5 : 2.5; return Math.max(s, Math.round(kg / s) * s); };
export function target(p, item) { // carga e repetições de hoje
  const { x } = item, st = p.prog?.[x.id];
  if (x.t === 'time') return { sec: 30 + (st?.up || 0) * 5 };
  if (x.t === 'bw') return { kg: null, lo: item.lo + (st?.up || 0), hi: item.hi + (st?.up || 0) };
  let kg = st?.kg ?? null;
  if (kg == null) { const rm = records(x.id).rm; if (rm) kg = round((rm / (1 + item.hi / 30)) * 0.95, x); }
  if (kg != null && isDeload(p)) kg = round(kg * 0.6, x);
  return { kg, lo: item.lo, hi: item.hi };
}
export function toWorkout(p, day, idx) {
  return {
    n: day.name, trainer: { day: idx, deload: isDeload(p) },
    ex: [
      ...day.list.map((i) => {
        const t = target(p, i);
        return { id: i.x.id, rest: i.rest, key: i.key, care: i.care, sets: Array.from({ length: i.n }, () => ({ k: 'n', kg: t.kg ?? null, reps: null, sec: null, tr: t.sec ? { sec: t.sec } : { lo: t.lo, hi: t.hi } })) };
      }),
      ...(p.cfg.cardio ? [{ id: p.cfg.cardioId || 'Walking_Treadmill', rest: 0, sets: [{ k: 'n', sec: null, km: null, tr: { sec: p.cfg.cardio * 60 } }] }] : []),
    ].sort((a, b) => (p.cfg.cardioFirst ? (ex(b.id).m === 'cardio') - (ex(a.id).m === 'cardio') : 0)),
  };
}
// Depois do treino: sobe a carga só se bateu o topo da faixa em todas as séries
export function finish(w) {
  const p = get('program', 'main'), notes = [];
  if (!p || !w.trainer) return notes;
  const prog = { ...p.prog };
  if (!w.trainer.deload) for (const e of w.ex) {
    const x = ex(e.id), plan = e.sets.filter((s) => s.tr && s.k !== 'w'), done = plan.filter((s) => s.done);
    if (!done.length || x.m === 'cardio') continue;
    const st = { ...(prog[x.id] || {}) }, full = done.length === plan.length;
    if (x.t === 'time') { if (full && done.every((s) => s.sec >= s.tr.sec)) { st.up = Math.min((st.up || 0) + 1, 18); notes.push([x.n, 'mais 5 segundos']); } }
    else if (x.t === 'bw') { if (full && done.every((s) => s.reps >= s.tr.hi)) { st.up = Math.min((st.up || 0) + 1, 15); notes.push([x.n, 'mais 1 repetição por série']); } }
    else {
      const kg = Math.min(...done.map((s) => s.kg || 0));
      if (!kg) continue;
      if (full && done.every((s) => s.reps >= s.tr.hi)) { st.kg = kg + step(x); st.fail = 0; notes.push([x.n, { kg: st.kg }]); }
      else if (done.some((s) => (s.reps || 0) < s.tr.lo)) {
        st.fail = (st.fail || 0) + 1; st.kg = kg;
        if (st.fail >= 2) { st.kg = round(kg * 0.9, x); st.fail = 0; notes.push([x.n, { kg: st.kg, down: true }]); }
      } else { st.kg = kg; st.fail = 0; }
    }
    prog[x.id] = st;
  }
  const once = Object.fromEntries(Object.entries(p.once || {}).filter(([k]) => +k.split(':')[0] !== w.trainer.day));
  put('program', { ...p, prog, once, next: (w.trainer.day + 1) % p.cfg.days, count: (p.count || 0) + 1 });
  return notes;
}
export const RANGE = (lv) => [[6, 12], [10, 20], [12, 22]][lv];

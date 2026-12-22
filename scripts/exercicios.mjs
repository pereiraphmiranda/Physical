// Junta os nomes em português com os dados da free-exercise-db (domínio público).
import { readFileSync, writeFileSync } from 'node:fs';
const SHA = 'a304abf2afcf2d2e89db658431f2a1ae52b5ebf1';
const db = await (await fetch(`https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@${SHA}/dist/exercises.json`)).json();
const by = Object.fromEntries(db.map((x) => [x.id, x]));
const M = { quadriceps: 'quad', shoulders: 'omb', abdominals: 'abd', chest: 'pei', hamstrings: 'post', triceps: 'tri', biceps: 'bi', lats: 'dors', 'middle back': 'costas', calves: 'pant', 'lower back': 'lomb', forearms: 'anteb', glutes: 'glut', traps: 'trap', adductors: 'adut', neck: 'trap', abductors: 'abdut' };
const E = { barbell: 'barra', dumbbell: 'halter', cable: 'cabo', machine: 'maquina', 'body only': 'corpo', kettlebells: 'kettlebell', 'e-z curl bar': 'barraw', other: 'outro' };
const FIX = { Trap_Bar_Deadlift: ['glut'], Barbell_Deadlift: ['post'], 'Bench_Press_-_Powerlifting': ['pei'], Pullups: ['dors'], Mixed_Grip_Chin: ['dors'], Clean_and_Jerk: ['omb'] };
const EQ = { Band_Assisted_Pull_Up: 'corpo', 'Dips_-_Chest_Version': 'corpo', Ring_Dips: 'corpo', Weighted_Pull_Ups: 'corpo', Inverted_Row: 'corpo', 'Band_Assisted_Pull-Up': 'corpo', Muscle_Up: 'corpo', Mixed_Grip_Chin: 'corpo', Ab_Roller: 'outro', Glute_Ham_Raise: 'maquina', Knee_Hip_Raise_On_Parallel_Bars: 'corpo', Kettlebell_Pistol_Squat: 'corpo' };
let g = [];
const out = [], miss = [];
for (const l of readFileSync('data/exercicios.txt', 'utf8').split('\n')) {
  if (!l.trim()) continue;
  if (l[0] === '#') { g = l.slice(2).split(' '); continue; }
  const [id, n] = l.split('|');
  const x = by[id];
  if (!x) { miss.push(id); continue; }
  const m = FIX[id]?.[0] || g[2] || M[x.primaryMuscles[0]];
  if (g[0].startsWith('cardio')) { out.push({ id, n, p: g[0], t: g[1], m: 'cardio', s: [], eq: EQ[id] || E[x.equipment] || 'outro', c: 0, im: x.images.length }); continue; }
  const s = [...new Set(x.secondaryMuscles.map((k) => M[k]))].filter((k) => k !== m);
  out.push({ id, n, p: g[0], t: g[1], m, s, eq: EQ[id] || E[x.equipment] || 'outro', c: x.mechanic === 'compound' ? 1 : 0, im: x.images.length });
}
if (miss.length) throw new Error('faltando: ' + miss);
writeFileSync('data/exercicios.json', JSON.stringify(out));
console.log('exercícios:', out.length);

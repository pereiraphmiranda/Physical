// Programas prontos, montados para o Physical. Formato: exercício séries repetições
const A = {
  sup: 'Barbell_Bench_Press_-_Medium_Grip', supi: 'Incline_Dumbbell_Press', suph: 'Dumbbell_Bench_Press', supm: 'Machine_Bench_Press', supib: 'Barbell_Incline_Bench_Press_-_Medium_Grip', voa: 'Butterfly', cross: 'Cable_Crossover', crux: 'Dumbbell_Flyes',
  pux: 'Wide-Grip_Lat_Pulldown', puxf: 'Close-Grip_Front_Lat_Pulldown', bf: 'Pullups', rem: 'Bent_Over_Barbell_Row', remb: 'Seated_Cable_Rows', rems: 'One-Arm_Dumbbell_Row', remh: 'Bent_Over_Two-Dumbbell_Row', pull: 'Straight-Arm_Pulldown', inv: 'Inverted_Row', cav: 'T-Bar_Row_with_Handle',
  des: 'Dumbbell_Shoulder_Press', desb: 'Standing_Military_Press', desm: 'Machine_Shoulder_Military_Press', lat: 'Side_Lateral_Raise', latc: 'Standing_Low-Pulley_Deltoid_Raise', fp: 'Face_Pull', ci: 'Reverse_Flyes', cim: 'Reverse_Machine_Flyes', enc: 'Dumbbell_Shrug',
  rd: 'Barbell_Curl', rw: 'EZ-Bar_Curl', ra: 'Dumbbell_Alternate_Bicep_Curl', rm: 'Hammer_Curls', rs: 'Machine_Preacher_Curls', ri: 'Incline_Dumbbell_Curl', tc: 'Triceps_Pushdown_-_Rope_Attachment', tb: 'Triceps_Pushdown', tt: 'EZ-Bar_Skullcrusher', tf: 'Standing_Dumbbell_Triceps_Extension', tfc: 'Triceps_Overhead_Extension_with_Rope',
  ag: 'Barbell_Squat', agf: 'Front_Barbell_Squat', hack: 'Hack_Squat', leg: 'Leg_Press', gob: 'Goblet_Squat', bul: 'Split_Squat_with_Dumbbells', av: 'Dumbbell_Lunges', ext: 'Leg_Extensions', mf: 'Lying_Leg_Curls', cf: 'Seated_Leg_Curl', lt: 'Barbell_Deadlift', tr: 'Romanian_Deadlift', sth: 'Stiff-Legged_Dumbbell_Deadlift', ht: 'Barbell_Hip_Thrust', coi: 'One-Legged_Cable_Kickback', abdu: 'Thigh_Abductor', adu: 'Thigh_Adductor', pp: 'Standing_Calf_Raises', ps: 'Seated_Calf_Raise', ph: 'Standing_Dumbbell_Calf_Raise',
  pr: 'Plank', prl: 'Side_Bridge', ac: 'Cable_Crunch', as: 'Crunches', ai: 'Reverse_Crunch', ap: 'Hanging_Leg_Raise', db: 'Dead_Bug', fl: 'Pushups', fli: 'Incline_Push-Up', fld: 'Decline_Push-Up', flf: 'Push-Ups_-_Close_Triceps_Position', agl: 'Bodyweight_Squat', pas: 'Bodyweight_Walking_Lunge', pg: 'Butt_Lift_Bridge', pgu: 'Single_Leg_Glute_Bridge', mb: 'Bench_Dips', swi: 'One-Arm_Kettlebell_Swings', thr: 'Kettlebell_Thruster', rk: 'One-Arm_Kettlebell_Row', dk: 'Two-Arm_Kettlebell_Military_Press',
};
const R = [
  ['Primeiros passos', 'Iniciante', 'Academia', 3, 'Corpo todo em máquinas e halteres, para aprender os movimentos.', { 'Corpo todo A': 'leg 3 10-12,supm 3 10-12,pux 3 10-12,desm 2 10-12,mf 2 12-15,pr 3 30s', 'Corpo todo B': 'gob 3 10-12,remb 3 10-12,suph 3 10-12,lat 2 12-15,ext 2 12-15,as 3 12-15' }],
  ['Superior e inferior', 'Intermediário', 'Academia', 4, 'Cada músculo duas vezes por semana, com equilíbrio entre força e volume.', { 'Superior 1': 'sup 4 6-8,rem 4 6-8,des 3 8-10,pux 3 8-10,rw 3 10-12,tc 3 10-12', 'Inferior 1': 'ag 4 6-8,tr 3 8-10,leg 3 10-12,mf 3 10-12,pp 4 10-15,ac 3 12-15', 'Superior 2': 'supi 4 8-10,remb 4 8-10,lat 4 12-15,puxf 3 10-12,rm 3 10-12,tfc 3 10-12', 'Inferior 2': 'hack 4 8-10,ht 3 8-10,bul 3 10-12,cf 3 12-15,ps 4 12-15,ap 3 10-15' }],
  ['Empurrar, puxar e pernas', 'Intermediário', 'Academia', 3, 'Divisão clássica por movimento. Pode repetir a sequência para treinar 6 dias.', { Empurrar: 'sup 4 6-10,supi 3 8-12,des 3 8-12,lat 4 12-15,tc 3 10-12,tfc 3 10-12', Puxar: 'pux 4 8-10,remb 4 8-10,pull 3 12-15,fp 3 12-15,rw 3 8-12,rm 3 10-12', Pernas: 'ag 4 6-10,tr 3 8-10,leg 3 10-12,mf 3 10-12,ext 3 12-15,pp 4 10-15' }],
  ['ABC tradicional', 'Intermediário', 'Academia', 3, 'Peito e tríceps, costas e bíceps, pernas e ombros.', { 'A: peito e tríceps': 'sup 4 8-10,supi 3 8-12,voa 3 12-15,tb 3 10-12,tt 3 10-12,tf 2 12-15', 'B: costas e bíceps': 'pux 4 8-10,cav 3 8-10,remb 3 10-12,cim 3 12-15,rd 3 8-12,ri 3 10-12', 'C: pernas e ombros': 'ag 4 8-10,leg 3 10-12,mf 4 10-12,pp 4 12-15,des 3 8-12,lat 4 12-15' }],
  ['ABCDE', 'Avançado', 'Academia', 5, 'Um grupo principal por dia, com volume alto.', { 'A: peito': 'sup 4 6-8,supi 4 8-10,voa 3 12-15,cross 3 12-15,ac 3 12-15', 'B: costas': 'bf 4 6-10,rem 4 6-8,remb 3 8-12,pull 3 12-15,enc 3 10-12', 'C: pernas': 'ag 5 6-8,leg 4 10-12,ext 3 12-15,mf 4 10-12,pp 5 10-15', 'D: ombros': 'desb 4 6-8,des 3 8-12,latc 4 12-15,cim 4 12-15,ap 3 10-15', 'E: braços': 'rd 4 8-10,tt 4 8-10,ri 3 10-12,tc 3 10-12,rm 3 10-12,tfc 3 12-15' }],
  ['Força base', 'Intermediário', 'Barra', 3, 'Poucos exercícios, cargas altas e descanso longo.', { 'Força A': 'ag 5 5-5,sup 5 5-5,rem 5 5-5,pr 3 40s', 'Força B': 'lt 3 5-5,desb 5 5-5,bf 4 5-8,ap 3 8-12', 'Força C': 'agf 4 5-6,supib 4 5-6,remb 4 6-8,tr 3 6-8' }],
  ['Halteres em casa', 'Iniciante', 'Halteres', 3, 'Só um par de halteres e um banco ou apoio.', { 'Halteres A': 'gob 4 10-15,suph 4 8-12,rems 4 8-12,lat 3 12-15,rm 3 10-12,pr 3 40s', 'Halteres B': 'sth 4 10-12,des 4 8-12,remh 3 10-12,av 3 10-12,tf 3 10-12,db 3 10-12', 'Halteres C': 'bul 4 8-12,supi 4 8-12,rems 3 10-12,ci 3 12-15,ra 3 10-12,ph 4 12-20' }],
  ['Sem equipamento', 'Iniciante', 'Peso do corpo', 3, 'Para treinar em qualquer lugar.', { 'Corpo livre A': 'agl 4 15-20,fli 4 8-15,pg 4 15-20,mb 3 8-15,pr 3 30s', 'Corpo livre B': 'pas 4 12-20,fl 4 6-15,pgu 3 10-15,db 3 10-15,prl 3 25s', 'Corpo livre C': 'agl 4 15-25,flf 3 6-12,pas 3 12-20,ai 3 12-15,pr 3 40s' }],
  ['Glúteos e pernas', 'Intermediário', 'Academia', 3, 'Ênfase em membros inferiores.', { 'Glúteos A': 'ht 4 8-10,bul 3 8-12,tr 3 8-12,abdu 4 15-20,coi 3 12-15', 'Quadríceps': 'ag 4 6-10,leg 4 10-12,ext 3 12-15,adu 3 12-15,pp 4 12-15', 'Posterior e glúteos': 'tr 4 8-10,mf 4 10-12,ht 3 10-12,cf 3 12-15,abdu 3 15-20' }],
  ['Express 30 minutos', 'Iniciante', 'Academia', 3, 'Quatro exercícios por dia, em supersets, para dias corridos.', { 'Express A': 'leg 3 10-12,supm 3 10-12+,remb 3 10-12+,as 2 15-20', 'Express B': 'mf 3 10-12,desm 3 10-12+,pux 3 10-12+,pr 2 40s', 'Express C': 'gob 3 10-12,rs 3 10-12+,tc 3 10-12+,ai 2 12-15' }],
  ['Kettlebell', 'Intermediário', 'Kettlebell', 2, 'Força e fôlego com um ou dois kettlebells.', { 'Kettlebell A': 'gob 4 10-12,swi 4 15-20,rk 4 8-12,dk 3 8-10,pr 3 40s', 'Kettlebell B': 'thr 4 8-10,rk 3 10-12,swi 4 15-20,pas 3 12-16,db 3 10-12' }],
  ['Braços e ombros', 'Intermediário', 'Academia', 2, 'Complemento para somar a outro programa.', { 'Braços': 'rw 4 8-12+,tb 4 8-12+,ri 3 10-12+,tfc 3 10-12+,rm 3 12-15', 'Ombros': 'des 4 8-10,latc 4 12-15,cim 4 12-15,fp 3 15-20,enc 3 10-12' }],
];
export const PROGRAMS = R.map(([n, lv, gear, days, d, rs]) => ({
  n, lv, gear, days, d,
  routines: Object.entries(rs).map(([rn, l]) => {
    let g = 0, prev = false;
    return { n: rn, ex: l.split(',').map((t) => {
      const [k, s, r] = t.split(' '), sup = r.endsWith('+');
      if (sup && !prev) g++;
      const ss = sup ? g : null; prev = sup ? !prev : false;
      const [a, b] = r.replace('+', '').split('-'), time = a.endsWith('s');
      if (!A[k]) throw new Error('programa: ' + k);
      return { id: A[k], ss, rest: time ? 45 : +a <= 6 ? 150 : +a <= 8 ? 90 : 60, sets: Array.from({ length: +s }, () => (time ? { k: 'n', sec: parseInt(a) } : { k: 'n', rmin: +a, rmax: +b })) };
    }) };
  }),
}));

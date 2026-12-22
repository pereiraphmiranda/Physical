// Quem usa o app: cada login tem seu nome, sua cor e seu corpo. Os dados de cada um são separados no banco.
export const USERS = {
  'pereiraphmiranda@gmail.com': { n: 'Pedro', t: 'verde' },
  'torreaostella@gmail.com': { n: 'Stella', t: 'lilas' },
};
let me = null;
const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const user = () => me || (me = USERS[typeof window !== 'undefined' ? read('phys_email') : ''] || { n: '', t: 'verde' });
export const other = () => Object.values(USERS).find((u) => u.t !== user().t);
export const fem = () => user().t === 'lilas';
export function paint(email) { // troca cor, ícone e corpo; devolve se é um login conhecido
  const u = USERS[(email || '').trim().toLowerCase()];
  me = u || { n: '', t: 'verde' };
  const d = document.documentElement, l = me.t === 'lilas';
  d.dataset.t = me.t;
  document.querySelector('link[rel=manifest]')?.setAttribute('href', l ? '/lilas.webmanifest' : '/manifest.webmanifest');
  document.querySelectorAll('link[rel=icon],link[rel=apple-touch-icon]').forEach((k) => k.setAttribute('href', l ? '/icon-braco-lilas-192.png' : '/icon-braco-192.png'));
  return !!u;
}
export function remember(email) { try { localStorage.setItem('phys_email', email.toLowerCase()); } catch {} paint(email); }

'use client';
// Telas empilhadas; o botão voltar do celular fecha a de cima.
import { useSyncExternalStore } from 'react';
let stack = [], n = 0, wait = null; const subs = new Set();
const set = (s) => { stack = s; subs.forEach((f) => f()); };
export const useStack = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => stack, () => stack);
export function push(C, props = {}, sheet = false) { history.pushState({ d: stack.length + 1 }, ''); set([...stack, { C, props, sheet, id: ++n }]); }
export const sheet = (C, props) => push(C, props, true);
export const replace = (C, props = {}, sh = false) => set([...stack.slice(0, -1), { C, props, sheet: sh, id: ++n }]);
export function back(then) { if (!stack.length) return then?.(); wait = then || null; history.back(); }
export function home(then) { if (!stack.length) return then?.(); wait = then || null; history.go(-stack.length); }
if (typeof window !== 'undefined') { history.replaceState({ d: 0 }, ''); window.addEventListener('popstate', (e) => { set(stack.slice(0, e.state?.d || 0)); const f = wait; wait = null; if (f) setTimeout(f, 0); }); }
let tm; export const toastState = { msg: null }; const ts = new Set();
export const useToast = () => useSyncExternalStore((f) => (ts.add(f), () => ts.delete(f)), () => toastState.msg, () => null);
export function toast(m) { toastState.msg = m; ts.forEach((f) => f()); clearTimeout(tm); tm = setTimeout(() => { toastState.msg = null; ts.forEach((f) => f()); }, 2600); }

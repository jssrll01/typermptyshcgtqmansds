import { useSyncExternalStore } from 'react';
let focus = false;
const subs = new Set();
export const setFocus = (v) => { if (v === focus) return; focus = v; subs.forEach((f) => f()); };
export const useFocus = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => focus, () => false);

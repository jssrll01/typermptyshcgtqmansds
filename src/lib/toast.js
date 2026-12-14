const subs = new Set();
let n = 0;
export const toast = (t) => { const item = { id: ++n, type: 'info', ms: 3200, ...t }; subs.forEach((f) => f(item)); return item.id; };
export const onToast = (f) => { subs.add(f); return () => { subs.delete(f); }; };

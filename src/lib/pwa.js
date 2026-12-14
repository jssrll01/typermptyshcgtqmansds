import { useSyncExternalStore } from 'react';

let deferred = null, waiting = null, applying = false;
const subs = new Set();
export const isStandalone = () => {
  try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; }
};
let snap = { canInstall: false, updateReady: false, standalone: isStandalone() };
function notify() {
  snap = { canInstall: !!deferred, updateReady: !!waiting, standalone: isStandalone() };
  subs.forEach((f) => f());
}
export const usePwa = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => snap, () => snap);

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; notify(); });
  window.addEventListener('appinstalled', () => { deferred = null; notify(); });
}
export async function promptInstall() {
  if (!deferred) return false;
  deferred.prompt();
  let ok = false;
  try { const r = await deferred.userChoice; ok = r.outcome === 'accepted'; } catch (e) { /* ignore */ }
  deferred = null; notify();
  return ok;
}
export function applyUpdate() {
  if (waiting) { applying = true; waiting.postMessage({ type: 'SKIP_WAITING' }); } else window.location.reload();
}
export function registerSW() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) { waiting = reg.waiting; notify(); }
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', () => {
          if (w.state === 'installed' && navigator.serviceWorker.controller) { waiting = w; notify(); }
        });
      });
      setInterval(() => { reg.update().catch(() => {}); }, 3600000);
    }).catch(() => {});
  });
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!applying || reloaded) return;
    reloaded = true; window.location.reload();
  });
}

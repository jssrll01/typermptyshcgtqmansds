import { Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import Onboarding from './components/Onboarding';
import ToastHost from './components/ui/ToastHost';
import { GenericSkeleton } from './components/skeletons';
import { ROUTES, NotFound } from './routes';
import { useStore } from './lib/store';
import { wasRecovered } from './lib/storage';
import { toast } from './lib/toast';

export default function App() {
  const settings = useStore((s) => s.settings);
  const onboarded = useStore((s) => s.profile.onboarded);
  const loc = useLocation();

  useEffect(() => {
    const d = document.documentElement;
    let reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* ignore */ }
    d.dataset.theme = settings.theme;
    d.dataset.intensity = settings.intensity;
    d.dataset.density = settings.density;
    d.dataset.motion = settings.animation === 'full' && reduce ? 'reduced' : settings.animation;
    d.style.setProperty('--typing-size', settings.fontSize + 'px');
    d.style.setProperty('--caret-ms', settings.caretSmooth + 'ms');
  }, [settings]);

  useEffect(() => {
    if (wasRecovered()) toast({ type: 'warning', title: 'Saved data was damaged', message: 'Typer started fresh and kept a backup copy.', ms: 5000 });
  }, []);

  return (
    <>
      <Layout>
        <ErrorBoundary resetKey={loc.pathname}>
          <Suspense fallback={<div className="page"><GenericSkeleton /></div>}>
            <Routes>
              {ROUTES.map((r) => <Route key={r.path} path={r.path} element={<r.page />} />)}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </Layout>
      {!onboarded && <Onboarding />}
      <ToastHost />
    </>
  );
}

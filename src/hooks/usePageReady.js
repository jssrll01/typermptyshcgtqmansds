import { useEffect, useState } from 'react';

export default function usePageReady(ms = 300) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const off = document.documentElement.dataset.motion === 'off';
    const t = setTimeout(() => setReady(true), off ? 60 : ms);
    return () => clearTimeout(t);
  }, [ms]);
  return ready;
}

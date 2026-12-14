import { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, Award } from 'lucide-react';
import { onToast } from '../../lib/toast';

const ICON = { success: CheckCircle2, error: AlertTriangle, warning: AlertTriangle, info: Info, award: Award };

export default function ToastHost() {
  const [list, setList] = useState([]);
  useEffect(() => onToast((t) => {
    setList((l) => [...l.slice(-2), t]);
    setTimeout(() => setList((l) => l.filter((x) => x.id !== t.id)), t.ms);
  }), []);
  return (
    <div className="toasts" aria-live="polite">
      {list.map((t) => {
        const I = ICON[t.type] || Info;
        return (
          <div key={t.id} className={'toast t-' + t.type}>
            <I size={20} aria-hidden="true" />
            <div className="toast-tx"><b>{t.title}</b>{t.message && <span>{t.message}</span>}</div>
            {t.action && <button type="button" className="toast-act" onClick={() => { t.action.onClick(); setList((l) => l.filter((x) => x.id !== t.id)); }}>{t.action.label}</button>}
          </div>
        );
      })}
    </div>
  );
}

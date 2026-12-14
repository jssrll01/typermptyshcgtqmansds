import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cx } from '../../lib/utils';

export default function Select({ value, options, onChange, label, icon: Icon }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const [up, setUp] = useState(false);
  const ref = useRef(null);
  const cur = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    if (!open) return undefined;
    const off = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, [open]);

  const toggle = () => {
    if (!open && ref.current) {
      const r = ref.current.getBoundingClientRect();
      setUp(window.innerHeight - r.bottom < 260 && r.top > 260);
      setHi(Math.max(0, options.findIndex((o) => o.value === value)));
    }
    setOpen((o) => !o);
  };
  const pick = (o) => { onChange(o.value); setOpen(false); };
  const onKey = (e) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); toggle(); }
      return;
    }
    if (e.key === 'Escape') setOpen(false);
    else if (e.key === 'ArrowDown') { e.preventDefault(); setHi((h) => Math.min(options.length - 1, h + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(options[hi]); }
  };

  return (
    <div className="sel" ref={ref}>
      <button type="button" className="sel-btn" aria-haspopup="listbox" aria-expanded={open} aria-label={label} onClick={toggle} onKeyDown={onKey}>
        {Icon && <Icon size={16} aria-hidden="true" />}
        <span>{cur && cur.label}</span>
        <ChevronDown size={16} className="sel-chev" aria-hidden="true" />
      </button>
      {open && (
        <ul className={cx('sel-menu', up && 'up')} role="listbox" aria-label={label}>
          {options.map((o, i) => (
            <li key={String(o.value)} role="option" aria-selected={o.value === value} className={cx('sel-opt', i === hi && 'hi', o.value === value && 'on')} onPointerEnter={() => setHi(i)} onClick={() => pick(o)}>
              {o.label}{o.value === value && <Check size={14} aria-hidden="true" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

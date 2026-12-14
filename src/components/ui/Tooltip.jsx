import { useRef, useState } from 'react';

export default function Tooltip({ text, children, side = 'top' }) {
  const [show, setShow] = useState(false);
  const t = useRef(0);
  const touch = () => { setShow(true); clearTimeout(t.current); t.current = setTimeout(() => setShow(false), 1600); };
  return (
    <span className="tt" onPointerEnter={() => setShow(true)} onPointerLeave={() => setShow(false)} onFocus={() => setShow(true)} onBlur={() => setShow(false)} onTouchStart={touch}>
      {children}
      {show && <span role="tooltip" className={'tt-bub ' + side}>{text}</span>}
    </span>
  );
}

import { memo } from 'react';
import { cx } from '../lib/utils';

const ROWS = ['1234567890-=', 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./'];
const SHIFT = { '!': '1', '@': '2', '#': '3', $: '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0', _: '-', '+': '=', '{': '[', '}': ']', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/' };

function Keyboard({ next, heat }) {
  let n = (next || '').toLowerCase();
  if (SHIFT[next]) n = SHIFT[next];
  return (
    <div className="kb" aria-hidden="true">
      {ROWS.map((r, i) => (
        <div className="kb-row" key={i} style={{ marginLeft: i * 10 }}>
          {[...r].map((k) => (
            <span key={k} className={cx('key', n === k && 'on', heat && heat[k] && 'heat')} style={heat && heat[k] ? { '--h': heat[k] } : undefined}>{k}</span>
          ))}
        </div>
      ))}
      <div className="kb-row"><span className={cx('key space', n === ' ' && 'on')} /></div>
    </div>
  );
}
export default memo(Keyboard);

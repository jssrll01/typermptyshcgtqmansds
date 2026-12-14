import { cx } from '../../lib/utils';

export default function Toggle({ checked, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={!!checked} aria-label={label} disabled={disabled} className={cx('tg', checked && 'on')} onClick={() => onChange(!checked)}>
      <span className="tg-knob" />
    </button>
  );
}

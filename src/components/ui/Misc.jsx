import { cx } from '../../lib/utils';

export function Card({ className, children, ...p }) { return <div className={cx('card', className)} {...p}>{children}</div>; }
export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="empty">
      <span className="empty-ic">{Icon && <Icon size={28} aria-hidden="true" />}</span>
      <h3 className="h2">{title}</h3>
      {text && <p className="muted">{text}</p>}
      {action}
    </div>
  );
}
export function Bar({ value = 0, color }) {
  const v = Math.min(1, Math.max(0, value));
  return (
    <div className="bar" role="progressbar" aria-valuenow={Math.round(v * 100)} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ transform: 'scaleX(' + v + ')', background: color }} />
    </div>
  );
}
export function TierBadge({ tier }) {
  return <span className="tier" style={{ '--c': tier.color }}><i />{tier.name}</span>;
}

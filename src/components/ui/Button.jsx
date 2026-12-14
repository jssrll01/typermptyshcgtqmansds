import { forwardRef } from 'react';
import { cx } from '../../lib/utils';

const Button = forwardRef(function Button({ variant = 'primary', size = 'md', icon: Icon, iconRight: IconR, block, className, children, type = 'button', ...p }, ref) {
  const s = size === 'sm' ? 16 : 18;
  return (
    <button ref={ref} type={type} className={cx('btn', 'btn-' + variant, size !== 'md' && 'btn-' + size, block && 'btn-block', className)} {...p}>
      {Icon && <Icon size={s} aria-hidden="true" />}
      {children != null && <span>{children}</span>}
      {IconR && <IconR size={s} aria-hidden="true" />}
    </button>
  );
});
export default Button;

import usePageReady from '../hooks/usePageReady';
import { cx } from '../lib/utils';

export default function Page({ skeleton, children, className }) {
  const ready = usePageReady();
  return (
    <div className={cx('page', className)} aria-busy={!ready}>
      {ready ? <div className="page-enter">{children}</div> : skeleton}
    </div>
  );
}

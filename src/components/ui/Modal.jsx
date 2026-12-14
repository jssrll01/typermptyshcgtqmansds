import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Button from './Button';

export default function Modal({ open, onClose, title, children, actions }) {
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape' && onClose) onClose(); };
    document.addEventListener('keydown', k);
    if (box.current) box.current.focus();
    return () => document.removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="md-wrap" role="presentation" onPointerDown={(e) => { if (e.target === e.currentTarget && onClose) onClose(); }}>
      <div className="md" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box}>
        {title && <h2 className="h2">{title}</h2>}
        {children}
        {actions && <div className="md-actions">{actions}</div>}
      </div>
    </div>,
    document.body
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', danger, onConfirm, onCancel }) {
  return (
    <Modal open={open} title={title} onClose={onCancel} actions={<>
      <Button variant="ghost" onClick={onCancel}>Cancel</Button>
      <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
    </>}>
      <p className="muted">{message}</p>
    </Modal>
  );
}

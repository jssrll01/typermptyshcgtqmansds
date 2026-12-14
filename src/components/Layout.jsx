import { NavLink, useLocation } from 'react-router-dom';
import { WifiOff, RefreshCw, Download, X } from 'lucide-react';
import { ROUTES } from '../routes';
import Button from './ui/Button';
import useOnline from '../hooks/useOnline';
import { usePwa, applyUpdate, promptInstall } from '../lib/pwa';
import { useStore, dismissInstall } from '../lib/store';
import { useFocus } from '../lib/uiState';
import { cx } from '../lib/utils';

function Banners() {
  const online = useOnline();
  const pwa = usePwa();
  const dismissed = useStore((s) => s.flags.installDismissed);
  const showInstall = pwa.canInstall && !pwa.standalone && Date.now() - dismissed > 6048e5;
  return (
    <>
      {!online && <div className="banner warn" role="status"><WifiOff size={18} /><span>You are offline. Everything still works and saves locally.</span></div>}
      {pwa.updateReady && <div className="banner" role="status"><RefreshCw size={18} /><span>A new version is ready.</span><Button size="sm" onClick={applyUpdate}>Update</Button></div>}
      {showInstall && (
        <div className="banner">
          <Download size={18} /><span>Install Typer for instant, offline access.</span>
          <Button size="sm" onClick={promptInstall}>Install</Button>
          <button type="button" className="icon-btn" aria-label="Dismiss" onClick={dismissInstall}><X size={16} /></button>
        </div>
      )}
    </>
  );
}

function BottomNav() {
  const { pathname } = useLocation();
  const focus = useFocus();
  const items = ROUTES.filter((r) => r.nav);
  const found = items.findIndex((i) => (i.path === '/' ? pathname === '/' : pathname.startsWith(i.path)));
  return (
    <nav className={cx('bnav', focus && 'hide')} aria-label="Primary">
      <div className="bnav-in" style={{ '--n': items.length }}>
        <span className="bnav-ind" style={{ transform: 'translateX(' + Math.max(0, found) * 100 + '%)', opacity: found < 0 ? 0 : 1 }} aria-hidden="true" />
        {items.map((it) => {
          const Ic = it.nav.icon;
          return (
            <NavLink key={it.path} to={it.path} end={it.path === '/'} className={({ isActive }) => cx('bnav-it', isActive && 'on')}>
              <Ic size={22} aria-hidden="true" /><span>{it.nav.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

export default function Layout({ children }) {
  return (
    <div className="app">
      <main className="main"><Banners />{children}</main>
      <BottomNav />
    </div>
  );
}

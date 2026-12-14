import { useRef, useState } from 'react';
import { Download, Upload, Copy, ClipboardPaste, RotateCcw, Trash2, Volume2 } from 'lucide-react';
import Page from '../components/Page';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Segmented from '../components/ui/Segmented';
import Toggle from '../components/ui/Toggle';
import Slider from '../components/ui/Slider';
import Modal, { ConfirmDialog } from '../components/ui/Modal';
import { SettingsSkeleton } from '../components/skeletons';
import { useStore, setSettings, exportData, importData, resetProgress, clearAllData } from '../lib/store';
import { toast } from '../lib/toast';
import { sfx, haptic } from '../lib/audio';
import { copyText, cx, dateKey } from '../lib/utils';

function Row({ title, desc, col, children }) {
  return (
    <div className={cx('set-row', col && 'col')}>
      <div className="set-txt"><b>{title}</b>{desc && <span>{desc}</span>}</div>
      <div className="set-ctl">{children}</div>
    </div>
  );
}
const seg = (arr) => arr.map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }));

export default function Settings() {
  const st = useStore((s) => s.settings);
  const set = (k) => (v) => setSettings({ [k]: v });
  const fileRef = useRef(null);
  const [paste, setPaste] = useState(false);
  const [text, setText] = useState('');
  const [confirm, setConfirm] = useState(null);
  const durs = [...new Set([15, 30, 60, 120, 180, 300, st.defaultDuration])].sort((a, b) => a - b);

  const doImport = (t) => {
    const r = importData(t);
    if (r.ok) { toast({ type: 'success', title: 'Data imported' }); setPaste(false); setText(''); }
    else toast({ type: 'error', title: 'Import failed', message: r.error });
  };
  const onFile = async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try { doImport(await f.text()); } catch (err) { toast({ type: 'error', title: 'Could not read file' }); }
  };
  const doExport = () => {
    try {
      const url = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'typer-backup-' + dateKey() + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      toast({ type: 'success', title: 'Backup exported' });
    } catch (err) { toast({ type: 'error', title: 'Export failed', message: 'Try Copy JSON instead.' }); }
  };
  const doCopy = async () => {
    const ok = await copyText(exportData());
    toast({ type: ok ? 'success' : 'error', title: ok ? 'Backup copied' : 'Could not copy' });
  };

  return (
    <Page skeleton={<SettingsSkeleton />}>
      <header className="anim-in"><p className="eyebrow">Settings</p><h1 className="h1">Make it yours</h1></header>

      <section className="card set-sec anim-in" style={{ '--i': 1 }}>
        <h2 className="h3">Appearance</h2>
        <Row col title="Theme"><Segmented label="Theme" value={st.theme} onChange={set('theme')} options={[{ value: 'midnight', label: 'Midnight' }, { value: 'graphite', label: 'Graphite' }, { value: 'abyss', label: 'Abyss' }]} /></Row>
        <Row col title="Accent intensity"><Segmented label="Accent intensity" value={st.intensity} onChange={set('intensity')} options={seg(['soft', 'normal', 'vivid'])} /></Row>
        <Row col title="Layout density"><Segmented label="Layout density" value={st.density} onChange={set('density')} options={seg(['compact', 'comfortable', 'spacious'])} /></Row>
        <Row col title="Animation" desc="Reduced and off keep things calm and fast."><Segmented label="Animation" value={st.animation} onChange={set('animation')} options={seg(['full', 'reduced', 'off'])} /></Row>
      </section>

      <section className="card set-sec anim-in" style={{ '--i': 2 }}>
        <h2 className="h3">Typing</h2>
        <div className="pv" data-caret={st.caretStyle} aria-hidden="true"><span className="l ok">the quick brown </span><i className="pv-caret" /><span className="l">fox jumps</span></div>
        <Row title="Font size"><span className="mono dim">{st.fontSize}px</span><Slider label="Font size" value={st.fontSize} min={16} max={40} onChange={set('fontSize')} /></Row>
        <Row col title="Caret style"><Segmented label="Caret style" value={st.caretStyle} onChange={set('caretStyle')} options={seg(['line', 'block', 'underline'])} /></Row>
        <Row title="Caret smoothness"><span className="mono dim">{st.caretSmooth}ms</span><Slider label="Caret smoothness" value={st.caretSmooth} min={0} max={200} step={10} onChange={set('caretSmooth')} /></Row>
        <Row title="Live WPM" desc="Show speed while typing"><Toggle label="Show live WPM" checked={st.showLiveWpm} onChange={set('showLiveWpm')} /></Row>
        <Row title="On-screen keyboard" desc="Highlights the next key"><Toggle label="Show keyboard" checked={st.showKeyboard} onChange={set('showKeyboard')} /></Row>
      </section>

      <section className="card set-sec anim-in" style={{ '--i': 3 }}>
        <h2 className="h3">Feedback</h2>
        <Row title="Sound"><Button size="sm" variant="subtle" icon={Volume2} onClick={() => { sfx.finish(); haptic(20); }}>Test</Button><Toggle label="Sound" checked={st.sound} onChange={set('sound')} /></Row>
        <Row title="Volume"><span className="mono dim">{st.volume}%</span><Slider label="Volume" value={st.volume} min={0} max={100} step={5} onChange={set('volume')} /></Row>
        <Row title="Haptics" desc="Vibration on errors and results"><Toggle label="Haptics" checked={st.haptics} onChange={set('haptics')} /></Row>
      </section>

      <section className="card set-sec anim-in" style={{ '--i': 4 }}>
        <h2 className="h3">Content</h2>
        <Row title="Word language"><Select label="Word language" value={st.language} onChange={set('language')} options={[{ value: 'english', label: 'English' }, { value: 'spanish', label: 'Spanish' }, { value: 'filipino', label: 'Filipino' }, { value: 'code', label: 'Code' }]} /></Row>
        <Row title="Punctuation"><Toggle label="Punctuation" checked={st.punctuation} onChange={set('punctuation')} /></Row>
        <Row title="Numbers"><Toggle label="Numbers" checked={st.numbers} onChange={set('numbers')} /></Row>
        <Row title="Default duration"><Select label="Default duration" value={st.defaultDuration} onChange={set('defaultDuration')} options={durs.map((v) => ({ value: v, label: v + ' s' }))} /></Row>
        <Row title="Default difficulty"><Select label="Default difficulty" value={st.defaultDifficulty} onChange={set('defaultDifficulty')} options={seg(['easy', 'medium', 'hard', 'expert'])} /></Row>
      </section>

      <section className="card set-sec anim-in" style={{ '--i': 5 }}>
        <h2 className="h3">Data</h2>
        <p className="muted" style={{ fontSize: 13 }}>Everything lives on this device. Back it up before clearing anything.</p>
        <div className="row wrap" style={{ marginTop: 'var(--s-3)' }}>
          <Button size="sm" variant="subtle" icon={Download} onClick={doExport}>Export file</Button>
          <Button size="sm" variant="subtle" icon={Copy} onClick={doCopy}>Copy JSON</Button>
          <Button size="sm" variant="subtle" icon={Upload} onClick={() => fileRef.current && fileRef.current.click()}>Import file</Button>
          <Button size="sm" variant="subtle" icon={ClipboardPaste} onClick={() => setPaste(true)}>Paste JSON</Button>
        </div>
        <input ref={fileRef} type="file" accept="application/json,.json" className="sr" tabIndex={-1} aria-label="Import backup file" onChange={onFile} />
        <div className="row wrap" style={{ marginTop: 'var(--s-3)' }}>
          <Button size="sm" variant="danger" icon={RotateCcw} onClick={() => setConfirm('reset')}>Reset progress</Button>
          <Button size="sm" variant="danger" icon={Trash2} onClick={() => setConfirm('clear')}>Clear all data</Button>
        </div>
      </section>

      <Modal open={paste} onClose={() => setPaste(false)} title="Paste backup" actions={<>
        <Button variant="ghost" onClick={() => setPaste(false)}>Cancel</Button>
        <Button disabled={!text.trim()} onClick={() => doImport(text)}>Import</Button>
      </>}>
        <textarea className="input area" aria-label="Backup JSON" placeholder="Paste exported JSON here" value={text} onChange={(e) => setText(e.target.value)} />
      </Modal>
      <ConfirmDialog open={confirm === 'reset'} title="Reset progress?" message="Results, records, XP, streaks and achievements are erased. Your settings and profile stay." confirmLabel="Reset" danger
        onConfirm={() => { resetProgress(); setConfirm(null); toast({ type: 'success', title: 'Progress reset' }); }} onCancel={() => setConfirm(null)} />
      <ConfirmDialog open={confirm === 'clear'} title="Clear all data?" message="Everything is erased, including settings and profile, and onboarding starts again. This cannot be undone." confirmLabel="Clear everything" danger
        onConfirm={() => { clearAllData(); setConfirm(null); toast({ type: 'success', title: 'All data cleared' }); }} onCancel={() => setConfirm(null)} />
    </Page>
  );
}

import { useState } from 'react';
import { Timer, Swords, Trophy, ArrowRight, ArrowLeft } from 'lucide-react';
import Button from './ui/Button';
import Segmented from './ui/Segmented';
import Slider from './ui/Slider';
import Icon from './Icon';
import { AVATARS } from '../data/avatars';
import { setProfile, setSettings, setGoals, useStore } from '../lib/store';
import { toast } from '../lib/toast';
import { cx } from '../lib/utils';

export default function Onboarding() {
  const profile = useStore((s) => s.profile);
  const [step, setStep] = useState(0);
  const [name, setName] = useState(profile.name === 'Player' ? '' : profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [dur, setDur] = useState(30);
  const [goal, setGoal] = useState(3);

  const finish = () => {
    setProfile({ name: name.trim().slice(0, 16) || 'Player', avatar, onboarded: true });
    setSettings({ defaultDuration: dur });
    setGoals({ dailyTests: goal });
    toast({ type: 'success', title: 'You are all set', message: 'Start your first test.' });
  };

  return (
    <div className="ob" role="dialog" aria-modal="true" aria-label="Welcome to Typer">
      <div className="ob-in" key={step}>
        {step === 0 && (
          <>
            <img src="/favicon.svg" width="88" height="88" alt="" className="ob-logo" />
            <h1 className="h1">Welcome to Typer</h1>
            <p className="muted">Measure your speed, race bots and climb the ranks.</p>
            <ul className="ob-list">
              <li><Timer size={18} /><span>Timed and word-count tests</span></li>
              <li><Swords size={18} /><span>Battles against bots</span></li>
              <li><Trophy size={18} /><span>Records, streaks and achievements</span></li>
            </ul>
          </>
        )}
        {step === 1 && (
          <>
            <h1 className="h1">Your profile</h1>
            <input className="input" value={name} maxLength={16} placeholder="Username" aria-label="Username" onChange={(e) => setName(e.target.value)} />
            <div className="av-grid" role="radiogroup" aria-label="Avatar">
              {AVATARS.map((a) => (
                <button key={a} type="button" role="radio" aria-checked={a === avatar} aria-label={a} className={cx('av-opt', a === avatar && 'on')} onClick={() => setAvatar(a)}><Icon name={a} size={24} /></button>
              ))}
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <h1 className="h1">Your goals</h1>
            <p className="eyebrow">Default test length</p>
            <Segmented label="Default duration" value={dur} onChange={setDur} options={[15, 30, 60, 120].map((v) => ({ value: v, label: v + 's' }))} />
            <p className="eyebrow">Daily goal: {goal} tests</p>
            <Slider label="Daily test goal" value={goal} min={1} max={10} onChange={setGoal} />
          </>
        )}
      </div>
      <div className="ob-foot">
        <div className="ob-dots" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i === step ? 'on' : ''} />)}</div>
        <div className="ob-btns">
          {step > 0 ? <Button variant="ghost" icon={ArrowLeft} onClick={() => setStep(step - 1)}>Back</Button> : <Button variant="ghost" onClick={finish}>Skip</Button>}
          {step < 2 ? <Button iconRight={ArrowRight} onClick={() => setStep(step + 1)}>Next</Button> : <Button onClick={finish}>Finish</Button>}
        </div>
      </div>
    </div>
  );
}

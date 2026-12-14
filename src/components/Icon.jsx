import {
  Zap, Flame, Rocket, Crown, Ghost, Bot, Cat, Dog, Skull, Gem, Swords, Bird, Rabbit, Turtle, Footprints, Gauge,
  Target, Trophy, Medal, Star, ShieldCheck, Sparkles, Timer, Hourglass, Calendar, Award, TrendingUp, CheckCheck,
  Layers, Clock, Mountain, Flag, Keyboard, Users
} from 'lucide-react';

const MAP = {
  zap: Zap, flame: Flame, rocket: Rocket, crown: Crown, ghost: Ghost, bot: Bot, cat: Cat, dog: Dog, skull: Skull,
  gem: Gem, swords: Swords, bird: Bird, rabbit: Rabbit, turtle: Turtle, footprints: Footprints, gauge: Gauge,
  target: Target, trophy: Trophy, medal: Medal, star: Star, shield: ShieldCheck, sparkles: Sparkles, timer: Timer,
  hourglass: Hourglass, calendar: Calendar, award: Award, trending: TrendingUp, check: CheckCheck, layers: Layers,
  clock: Clock, mountain: Mountain, flag: Flag, keyboard: Keyboard, users: Users
};

export default function Icon({ name, size = 20, ...p }) {
  const C = MAP[name] || Star;
  return <C size={size} aria-hidden="true" {...p} />;
}
export function Avatar({ name, size = 48 }) {
  return <span className="avatar" style={{ width: size, height: size }}><Icon name={name} size={Math.round(size * 0.5)} /></span>;
}

import { lazy } from 'react';
import {
  Home as HomeIcon, Keyboard, Swords, BarChart3, User, Timer, Dumbbell, CalendarCheck, Trophy, Medal,
  History as HistoryIcon, Settings as SettingsIcon
} from 'lucide-react';

const Home = lazy(() => import('./pages/Home.jsx'));
const Test = lazy(() => import('./pages/Test.jsx'));
const Battle = lazy(() => import('./pages/Battle.jsx'));
const Practice = lazy(() => import('./pages/Practice.jsx'));
const Daily = lazy(() => import('./pages/Daily.jsx'));
const Results = lazy(() => import('./pages/Results.jsx'));
const Stats = lazy(() => import('./pages/Stats.jsx'));
const History = lazy(() => import('./pages/History.jsx'));
const Achievements = lazy(() => import('./pages/Achievements.jsx'));
const Leaderboard = lazy(() => import('./pages/Leaderboard.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));
const About = lazy(() => import('./pages/About.jsx'));

// nav: shown in bottom navigation. home: shown as a mode card on Home.
export const ROUTES = [
  { path: '/', page: Home, nav: { label: 'Home', icon: HomeIcon } },
  { path: '/test', page: Test, nav: { label: 'Test', icon: Keyboard }, home: { title: 'Typing Test', desc: 'Timed and word-count runs', icon: Timer } },
  { path: '/battle', page: Battle, nav: { label: 'Battle', icon: Swords }, home: { title: 'Battle', desc: 'Race simulated rivals', icon: Swords } },
  { path: '/practice', page: Practice, home: { title: 'Practice', desc: 'Train your weak keys', icon: Dumbbell } },
  { path: '/daily', page: Daily, home: { title: 'Daily Challenge', desc: 'A new text every day', icon: CalendarCheck } },
  { path: '/results', page: Results },
  { path: '/results/:id', page: Results },
  { path: '/stats', page: Stats, nav: { label: 'Stats', icon: BarChart3 } },
  { path: '/history', page: History, home: { title: 'History', desc: 'Runs and matches', icon: HistoryIcon } },
  { path: '/achievements', page: Achievements, home: { title: 'Achievements', desc: 'Badges and progress', icon: Medal } },
  { path: '/leaderboard', page: Leaderboard, home: { title: 'Leaderboard', desc: 'Climb the local ranks', icon: Trophy } },
  { path: '/profile', page: Profile, nav: { label: 'Profile', icon: User } },
  { path: '/settings', page: Settings, home: { title: 'Settings', desc: 'Make Typer yours', icon: SettingsIcon } },
  { path: '/about', page: About }
];
export const NotFound = lazy(() => import('./pages/NotFound.jsx'));

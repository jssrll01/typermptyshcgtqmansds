export function Skel({ w = '100%', h = 16, r, className = '', style }) {
  return <div className={'skel ' + className} style={{ width: w, height: h, borderRadius: r, ...style }} aria-hidden="true" />;
}
const Grid = ({ n = 4, h = 96 }) => (
  <div className="sk-grid">{Array.from({ length: n }, (_, i) => <Skel key={i} h={h} r={20} />)}</div>
);
const Col = ({ n = 4, h = 58 }) => (
  <div className="sk-col">{Array.from({ length: n }, (_, i) => <Skel key={i} h={h} r={14} />)}</div>
);
const Head = () => (
  <div className="sk-col"><Skel w="45%" h={30} /><Skel w="70%" h={14} /></div>
);
const Pills = ({ n = 3 }) => (
  <div className="sk-row">{Array.from({ length: n }, (_, i) => <Skel key={i} w={92} h={40} r={10} />)}</div>
);

export const GenericSkeleton = () => (<><Head /><Skel h={160} r={20} /><Col n={3} /></>);
export const HomeSkeleton = () => (
  <>
    <div className="sk-row"><Skel w={52} h={52} r={999} /><div className="sk-col grow"><Skel w="30%" h={12} /><Skel w="55%" h={24} /></div></div>
    <Skel h={176} r={20} /><Grid n={4} h={96} /><Col n={3} h={58} />
  </>
);
export const TestSkeleton = () => (
  <><Pills n={3} /><Pills n={3} /><div className="sk-row"><Skel w={70} h={36} /><Skel w={70} h={36} /><Skel w={70} h={36} /></div><Skel h={190} r={20} /><Skel w={120} h={40} style={{ alignSelf: 'center' }} /></>
);
export const BattleSkeleton = () => (<><Head /><Pills n={3} /><Col n={4} h={64} /><Skel h={150} r={20} /></>);
export const PracticeSkeleton = () => (<><Head /><Skel h={110} r={20} /><Pills n={3} /><Skel h={190} r={20} /></>);
export const DailySkeleton = () => (<><Head /><Skel h={130} r={20} /><div className="sk-row"><Skel w={64} h={64} r={999} /><div className="sk-col grow"><Skel h={14} /><Skel w="60%" h={14} /></div></div><Skel h={190} r={20} /></>);
export const ResultsSkeleton = () => (<><div className="sk-col" style={{ alignItems: 'center' }}><Skel w={80} h={14} /><Skel w={160} h={72} r={16} /><Skel w={110} h={28} r={999} /></div><Grid n={4} h={84} /><Skel h={180} r={20} /><div className="sk-row"><Skel h={48} r={14} /><Skel h={48} r={14} /></div></>);
export const StatsSkeleton = () => (<><Head /><Grid n={4} h={92} /><Skel h={200} r={20} /><Skel h={140} r={20} /></>);
export const HistorySkeleton = () => (<><Head /><Skel h={46} r={14} /><Pills n={3} /><Col n={6} h={64} /></>);
export const AchievementsSkeleton = () => (<><Head /><Pills n={4} /><Col n={5} h={84} /></>);
export const LeaderboardSkeleton = () => (<><Head /><Pills n={3} /><Skel h={110} r={20} /><Col n={7} h={56} /></>);
export const ProfileSkeleton = () => (<><div className="sk-row"><Skel w={72} h={72} r={999} /><div className="sk-col grow"><Skel w="50%" h={22} /><Skel w="35%" h={12} /></div></div><Skel h={100} r={20} /><Grid n={4} h={84} /></>);
export const SettingsSkeleton = () => (<><Head /><Col n={7} h={62} /></>);
export const AboutSkeleton = () => (<><div className="sk-col" style={{ alignItems: 'center' }}><Skel w={88} h={88} r={22} /><Skel w={140} h={24} /></div><Skel h={120} r={20} /><Col n={3} h={56} /></>);
export const NotFoundSkeleton = () => (<div className="sk-col" style={{ alignItems: 'center', paddingTop: 48 }}><Skel w={72} h={72} r={999} /><Skel w={180} h={26} /><Skel w={240} h={14} /></div>);

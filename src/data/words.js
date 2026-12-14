const w = (s) => s.trim().split(/\s+/);

const EASY = w(`the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us`);
const MEDIUM = w(`people through between important another because example without together different problem system question change follow public company country family history morning mountain reading control market simple special season station should around number during person energy answer cannot garden minute village weather moment bridge bottle forest journey letter silver planet thunder window dinner pocket rocket orange yellow butter button camera carpet ticket winter summer monkey balance captain digital freedom gentle harvest island kitchen library machine network ocean pattern quality rhythm shadow travel useful wonder`);
const HARD = w(`architecture atmosphere beautiful challenge community development environment experience government independent information knowledge leadership literature mathematics necessary opportunity performance philosophy production psychology relationship responsibility sophisticated temperature technology understanding vocabulary adventure behavior boundary conscience discipline equilibrium fundamental generation hypothesis imagination magnificent perspective competition celebration communication democratic efficiency imagination laboratory maintenance negotiation observation participation reasonable satisfaction transformation`);
const EXPERT = w(`acknowledgement bureaucracy chrysanthemum claustrophobia conscientious entrepreneurial extraordinary idiosyncrasy juxtaposition kaleidoscope miscellaneous onomatopoeia pharmaceutical quintessential rhythmic surveillance unprecedented vulnerability xylophone zeitgeist accommodation catastrophe correspondence disproportionate enthusiastically hierarchical incomprehensible manoeuvre mischievous perpendicular phenomenon psychological questionnaire reconnaissance silhouette simultaneously sophisticated temperamental unconditional unquestionably`);

const SPANISH = w(`el la de que y a en un ser se no haber por con su para como estar tener le lo todo pero más hacer o poder decir este ir otro ese si me ya ver porque dar cuando muy sin vez mucho saber qué sobre mi alguno mismo yo también hasta año dos querer entre así primero desde grande eso ni nos llegar pasar tiempo ella sí día uno bien poco deber entonces poner cosa tanto hombre parecer nuestro tan donde ahora parte después vida quedar siempre creer hablar llevar dejar nada cada seguir menos nuevo encontrar algo solo`);
const FILIPINO = w(`ako ikaw siya kami tayo sila ang ng sa na at ay mga ito iyon ano sino saan kailan bakit paano mabuti masaya malaki maliit bahay tao araw gabi tubig pagkain kaibigan pamilya trabaho paaralan libro lungsod bansa mundo buhay oras salamat po opo hindi oo mahal pangarap lakas bilis tapang sipag tiyaga kapwa bayan tahanan pasko kalye tindahan kanin ulam masarap mainit malamig umaga hapon bukas kahapon ngayon`);
const CODE = w(`const let var function return if else for while switch case break import export default class extends new async await try catch throw null true false undefined this super typeof map filter reduce push pop slice split join console.log () => {} [] === !== && || ?? ++ -- += ; = ( ) { }`);

export const POOLS = {
  english: { easy: EASY, medium: MEDIUM, hard: HARD, expert: EXPERT },
  spanish: SPANISH,
  filipino: FILIPINO,
  code: CODE
};
export const ALL_EN = [...new Set([...EASY, ...MEDIUM, ...HARD, ...EXPERT])];

export const QUOTES = [
  'Speed comes from rhythm, not from rushing.',
  'Accuracy first, then speed will follow.',
  'Small steps every day build great skill.',
  'Keep your eyes on the text, not on the keys.',
  'A calm mind types faster than a tense hand.',
  'Every mistake is a signal to slow down and refine.',
  'Consistency beats intensity when training any skill.',
  'Fast fingers are built one clean keystroke at a time.',
  'Breathe, focus, and let the words flow.',
  'Champions are made in quiet hours of practice.'
];

export const SNIPPETS = [
  'const sum = (a, b) => a + b;',
  'for (let i = 0; i < 10; i++) { total += i; }',
  'if (user && user.id !== null) return user.id;',
  'const [state, setState] = useState(0);',
  'items.filter((x) => x > 5).map((x) => x * 2);',
  'export default function App() { return null; }',
  "await fetch('/api/data').then((r) => r.json());",
  'while (queue.length > 0) { queue.shift(); }',
  'SELECT name, age FROM users WHERE age >= 18;',
  'git commit -m "fix: update docs" && git push',
  '<div className="box">{value}</div>',
  'def add(a, b): return a + b'
];

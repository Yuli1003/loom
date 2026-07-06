/* Loom — exploration board data (desktop web product).
   A "Calm" marketing-site + onboarding exploration. The board is a designer's
   working surface: every flow step is a CLUSTER of landscape desktop frames
   (dupes with tiny variations) spread out so the best composition is easy to
   spot. One frame per cluster is chosen — the chosen frames form the live
   flow (the lime spine along the bottom). The rest stay alive as explorations. */

/* ---------------- types ---------------- */
type ScreenKind =
  | 'welcome' | 'welcomecta' | 'illus' | 'carousel' | 'breathing'
  | 'chips' | 'goals' | 'list' | 'voice' | 'voice2' | 'hybrid' | 'seed'
  | 'btncomp' | 'cardcomp' | 'tilecomp' | 'formcomp';

type NodeState = 'root' | 'live' | 'explored';

interface Variant {
  h?: string;
  sub?: string;
  eyebrow?: string;
  btn?: string;
  acc?: string;
  hue?: number;
  bg?: string;
  al?: string;
  btnK?: string;
}

interface LoomNode {
  id: string;
  parent: string | null;
  x: number;
  y: number;
  kind: ScreenKind;
  cluster: string | null;
  state: NodeState;
  title: string;
  label?: string;
  prompt?: string;
  why?: string;
  pinned?: boolean;
  locked?: boolean;
  isWinner?: boolean;
  group?: string;
  v?: Variant | null;
  font?: string | null;
  palette?: string | null;
  fresh?: boolean;          // a just-added blank flow step, not yet defined
}

interface DupeSpec {
  id?: string;
  kind: ScreenKind;
  pinned?: boolean;
  title?: string;
  label?: string;
  prompt?: string;
  why?: string;
  font?: string;
  palette?: string;
}

interface WinnerSpec {
  id: string;
  kind: ScreenKind;
  title: string;
  label: string;
  prompt: string;
  why: string;
}

interface Cluster {
  id: string;
  title: string;
  step: number;
  winnerX: number;
  note: string;
  winner: WinnerSpec;
  dupes: DupeSpec[];
  winnerId?: string;
  bbox?: { x: number; y: number; w: number; h: number };
}

interface FontPreset { name: string; ui: string; serif: string }
interface PalettePreset { name: string; acc: string; hue: number }
interface Project {
  id: string; name: string; sub: string; meta: string;
  tag?: string; accent: string; hue: number; preview: ScreenKind[];
}

/* ---------------- variation pools (small, deliberate iterations) ------ */
const HEAD: Record<string, string[]> = {
  welcome:    ['A calmer mind starts here', 'Less noise. More you.', 'Your daily reset', 'Quiet, on demand', 'Calm starts here', 'Make space to breathe', 'Find your steady', 'A softer internet'],
  welcomecta: ['Breathe.', 'Begin today', 'Start your minute', 'Be here now', 'One calm minute', 'Take the first breath', 'Press pause'],
  illus:      ['Find your calm', 'A place to pause', 'Calm lives here', 'Room to breathe', 'Somewhere quiet', 'Your quiet corner'],
  carousel:   ['Just breathe.', 'Less noise.', 'So obvious, once you slow down.', 'Quiet is a skill.', 'Calm is a practice.', 'You, but rested.', 'Slow is smooth.'],
  breathing:  ['How Calm works', 'Three ways in', 'What you get', 'Built to be simple', 'Everything you need'],
  chips:      ['What brings you here?', 'What do you need?', 'Where to begin?', 'Pick what fits', 'Your focus today'],
  goals:      ['Choose your focus', 'Pick one to start', 'What matters most?', 'Your main goal'],
  list:       ['Choose your goals', 'What to work on', 'Set your intentions', 'Your focus areas'],
  voice:      ['Trusted by quiet minds', 'Join 2M calmer people', 'Real people, real calm', 'You’re in good company'],
  voice2:     ['It’s the calmest part of my day.', 'I finally sleep through.', 'Five minutes changed everything.', 'My reset button.'],
  hybrid:     ['What brings you here?', 'Tell us your focus', 'Where to begin?'],
};
const SUB: Record<string, string[]> = {
  welcome:    ['Daily meditations & sleep stories for modern minds.', 'Two minutes is enough to feel the shift.', 'Guided sessions for every moment of your day.', 'No experience needed — start where you are.', 'Calm, one minute at a time.'],
  welcomecta: ['Take a moment for yourself — your first minute is on us.', 'Ready when you are. No setup required.', 'Your minute starts the moment you click.', 'Nothing to learn. Just press play.'],
  illus:      ['Guided sessions for every moment of your day.', 'A soft place to land after a loud day.', 'Made for beginners, loved by everyone.', 'Calm that fits your schedule.'],
  chips:      ['Pick all that apply.', 'Choose as many as you like.', 'We’ll tailor your sessions to match.', 'You can change this anytime.'],
  goals:      ['Pick the one that fits today.', 'Just one, to start.', 'You can add more later.'],
  list:       ['Pick a few to begin.', 'Tap to select.', 'We’ll build your plan from these.'],
};
const EYE: Record<string, string[]> = {
  welcome:    ['CALM', 'NEW', 'FOR BEGINNERS', 'MEET CALM'],
  welcomecta: ['START FREE', 'TRY IT FREE', 'NO CARD NEEDED', 'BEGIN'],
  illus:      ['MEET CALM', 'INTRODUCING', 'CALM 2.0', 'HELLO'],
  voice:      ['REAL PEOPLE', 'SOCIAL PROOF', '2M MEMBERS', 'LOVED BY MANY'],
};
const BTN = ['Get started', 'Begin', 'Start free', 'Try it', 'Continue', 'Join now', 'See plans', 'Sign up'];
const ACC = ['var(--m-acc1)', 'var(--m-acc2)', 'var(--m-acc3)', 'var(--m-acc4)', 'var(--m-acc5)', 'var(--m-acc6)'];
const HUE = [0, -22, 24, 44, -34, 14];
const BTNK = ['', '', 'acc', '', 'soft', ''];
const BG  = ['var(--m-d1)', 'var(--m-d2)', 'var(--m-d3)', 'var(--m-d1)', 'var(--m-d2)', 'var(--m-d3)'];

/* ---------------- type & colour exploration presets ----------------
   A "font" or "palette" reprompt keeps the screen identical and only
   swaps the typeface / accent colour, so variants sit side by side. */
const FONTS: Record<string, FontPreset> = {
  editorial: { name: 'Lora · Inter', ui: "'Inter',system-ui,sans-serif", serif: "'Lora',Georgia,serif" },
  grotesk:   { name: 'Space Grotesk', ui: "'Space Grotesk',sans-serif", serif: "'Space Grotesk',sans-serif" },
  serif:     { name: 'DM Serif Display', ui: "'DM Sans',sans-serif", serif: "'DM Serif Display',Georgia,serif" },
  rounded:   { name: 'Poppins', ui: "'Poppins',sans-serif", serif: "'Poppins',sans-serif" },
};
const PALETTES: Record<string, PalettePreset> = {
  violet: { name: 'Graphite', acc: '#3A3A38', hue: 0 },
  teal:   { name: 'Teal',   acc: '#2FA98C', hue: 118 },
  coral:  { name: 'Coral',  acc: '#E0794B', hue: -14 },
  ocean:  { name: 'Ocean',  acc: '#3F73DC', hue: 198 },
};

const P = <T,>(arr: T[], i: number): T => arr[((i % arr.length) + arr.length) % arr.length];

function vary(kind: string, i: number, seed: number): Variant {
  const j = i + seed;
  return {
    h:   HEAD[kind] ? P(HEAD[kind], j) : undefined,
    sub: SUB[kind] ? P(SUB[kind], j + 1) : undefined,
    eyebrow: EYE[kind] ? P(EYE[kind], j + 2) : undefined,
    btn: P(BTN, j + kind.length),
    acc: P(ACC, j),
    hue: P(HUE, j + 2),
    bg:  P(BG, j + 1),
    al:  (j % 3 === 0) ? 'c' : '',
    btnK: P(BTNK, j + 1),
  };
}

/* ---------------- board geometry (landscape desktop cards) ---------------- */
const NODE_W = 176, NODE_H = 110;
const SPINE_Y = 860;
const SEED_X = 70;

/* ---------------- the board: one main flow, expanded from there ----------
   The board starts as a single path — the seed plus the live spine along the
   bottom. There are NO pre-grown branches: every exploration is grown live by
   the user. Reprompting a screen spawns 1–3 options that hang off it, and each
   of those can be reprompted again, so the tree grows recursively from here. */
const SPINE: { id: string; kind: ScreenKind; title: string; x: number; prompt: string; why: string }[] = [
  { id: 'b',   kind: 'welcome',    title: 'Landing',      x: 560,  prompt: 'a calm hero that sets the tone',         why: 'Step 1 — a gentle, confident hello.' },
  { id: 'b1',  kind: 'breathing',  title: 'How it works', x: 1240, prompt: 'three columns explaining the product',   why: 'Step 2 — make the value obvious fast.' },
  { id: 'b2',  kind: 'chips',      title: 'Personalize',  x: 1920, prompt: 'ask what they want, multi-select goals', why: 'Step 3 — tailor the rest of the product.' },
  { id: 'b2a', kind: 'welcomecta', title: 'Sign up',      x: 2600, prompt: 'end on a single, confident action',      why: 'Step 4 — one clear way in.' },
];

const NODES: LoomNode[] = [
  { id: 'r', parent: null, x: SEED_X, y: SPINE_Y, kind: 'seed', label: 'calm_web_onboarding',
    title: 'Seed', state: 'root', cluster: null,
    prompt: 'marketing site + onboarding for a calm, beginner meditation app' },
];

let prev = 'r';
SPINE.forEach((s, i) => {
  NODES.push({
    id: s.id, parent: prev, x: s.x, y: SPINE_Y, kind: s.kind,
    state: 'live', isWinner: true, cluster: null,
    title: s.title, label: 'flow.' + s.id, prompt: s.prompt, why: s.why,
    v: vary(s.kind, 0, i * 2 + 1),
  });
  prev = s.id;
});

const LIVE_PATH = ['r', 'b', 'b1', 'b2', 'b2a'];

/* A realistic mid-project file: explorations already grown over the flow,
   the way a designer's working page actually looks. Landing has a cluster
   of directions (one refined twice), the question step has alternates, and
   a couple of contenders are pinned. */
const GROWN: LoomNode[] = [
  // — Landing: three directions, one refined further —
  { id: 'g1', parent: 'b', x: 0, y: 0, kind: 'illus', cluster: null, state: 'explored',
    title: 'Visual-led', label: 'landing.visual',
    prompt: 'lead with the artwork, copy second',
    why: 'Tests whether the art can carry the first impression.',
    v: vary('illus', 3, 2) },
  { id: 'g1a', parent: 'g1', x: 0, y: 0, kind: 'illus', cluster: null, state: 'explored',
    title: 'Serif display', label: 'landing.visual.serif', font: 'serif',
    prompt: 'same screen — set in DM Serif Display',
    why: 'Same layout — exploring the typeface.',
    v: vary('illus', 3, 2) },
  { id: 'g1b', parent: 'g1', x: 0, y: 0, kind: 'illus', cluster: null, state: 'explored',
    title: 'Teal palette', label: 'landing.visual.teal', palette: 'teal',
    prompt: 'same screen — teal palette',
    why: 'Same layout — exploring the colour.',
    v: vary('illus', 3, 2) },
  { id: 'g2', parent: 'b', x: 0, y: 0, kind: 'carousel', cluster: null, state: 'explored', pinned: true,
    title: 'Statement', label: 'landing.statement',
    prompt: 'just say one true thing, full bleed',
    why: 'A bolder, campaign-style opener. Pinned as a contender.',
    v: vary('carousel', 1, 4) },
  { id: 'g3', parent: 'b', x: 0, y: 0, kind: 'welcome', cluster: null, state: 'explored',
    title: 'Bolder hero', label: 'landing.bolder',
    prompt: 'bigger type, more confident voice',
    why: 'Pushes the copy harder.',
    v: vary('welcome', 5, 3) },
  // — How it works: two alternates —
  { id: 'g4', parent: 'b1', x: 0, y: 0, kind: 'voice', cluster: null, state: 'explored',
    title: 'Social proof', label: 'how.proof',
    prompt: 'show people instead of features',
    why: 'Trust before explanation.',
    v: vary('voice', 2, 1) },
  { id: 'g5', parent: 'b1', x: 0, y: 0, kind: 'list', cluster: null, state: 'explored',
    title: 'As a checklist', label: 'how.list',
    prompt: 'explain it as three simple steps',
    why: 'A more utilitarian read.',
    v: vary('list', 1, 2) },
  // — Personalize: one alternate —
  { id: 'g6', parent: 'b2', x: 0, y: 0, kind: 'goals', cluster: null, state: 'explored',
    title: 'Single choice', label: 'personalize.single',
    prompt: 'one big decision instead of many small ones',
    why: 'Less choice, more momentum.',
    v: vary('goals', 2, 5) },
  // — Sign up: a pinned alternate close —
  { id: 'g7', parent: 'b2a', x: 0, y: 0, kind: 'voice2', cluster: null, state: 'explored', pinned: true,
    title: 'Quote close', label: 'signup.quote',
    prompt: 'close on a member voice, then the button',
    why: 'Ends on warmth instead of a form. Pinned as a contender.',
    v: vary('voice2', 1, 3) },
  // — Component branches: just one piece of a screen, explored on its own —
  { id: 'c1', parent: 'b', x: 0, y: 0, kind: 'btncomp', cluster: null, state: 'explored',
    title: 'CTA button', label: 'landing.cta-button',
    prompt: 'branch just the primary button — try a softer shape',
    why: 'A component branch — the screen stays put, only the button iterates.',
    v: { btn: 'Start free', btnK: '', al: '' } },
  { id: 'c1a', parent: 'c1', x: 0, y: 0, kind: 'btncomp', cluster: null, state: 'explored',
    title: 'Pill · accent', label: 'landing.cta-button.pill',
    prompt: 'rounder, in the accent colour',
    why: 'Second take on the same component.',
    v: { btn: 'Start free', btnK: 'acc', al: 'c', acc: 'var(--m-acc1)' } },
  { id: 'c1b', parent: 'c1', x: 0, y: 0, kind: 'btncomp', cluster: null, state: 'explored',
    title: 'Soft fill', label: 'landing.cta-button.soft',
    prompt: 'quieter — tonal fill, square corners',
    why: 'Third take on the same component.',
    v: { btn: 'Start free', btnK: 'soft', al: '' } },
  { id: 'c2', parent: 'b1', x: 0, y: 0, kind: 'cardcomp', cluster: null, state: 'explored',
    title: 'Feature card', label: 'how.feature-card',
    prompt: 'branch the feature card — give it more presence',
    why: 'A component branch off How it works.',
    v: { h: 'Guided breath', sub: 'Two-minute sessions that fit between meetings.', acc: 'var(--m-acc1)' } },
  { id: 'c2a', parent: 'c2', x: 0, y: 0, kind: 'cardcomp', cluster: null, state: 'explored', pinned: true,
    title: 'With illustration', label: 'how.feature-card.illus',
    prompt: 'add a small illustration header',
    why: 'Pinned — the stronger card so far.',
    v: { h: 'Guided breath', sub: 'Two-minute sessions that fit between meetings.', acc: 'var(--m-acc5)', al: 'c' } },
  { id: 'c3', parent: 'b2', x: 0, y: 0, kind: 'tilecomp', cluster: null, state: 'explored',
    title: 'Goal tile', label: 'personalize.goal-tile',
    prompt: 'branch the goal tile — selected vs unselected states',
    why: 'A component branch — nailing the selection affordance.',
    v: { h: 'Better sleep', acc: 'var(--m-acc1)' } },
  { id: 'c4', parent: 'b2a', x: 0, y: 0, kind: 'formcomp', cluster: null, state: 'explored',
    title: 'Email capture', label: 'signup.email-field',
    prompt: 'branch the signup form — inline field and button',
    why: 'A component branch — the form is the whole job here.',
    v: { btn: 'Begin', acc: 'var(--m-acc1)' } },
];
NODES.push(...GROWN);

// Projects shown on the home dashboard. The first one opens this board;
// the rest are sample boards that round out the surface.
const PROJECTS: Project[] = [
  { id: 'calm', name: 'Calm', sub: 'Web onboarding', meta: 'Edited just now', tag: 'Live', accent: 'var(--m-acc3)', hue: 0, preview: ['welcome', 'breathing', 'chips'] },
  { id: 'lumen', name: 'Lumen', sub: 'Pricing & plans', meta: '2 days ago', accent: 'var(--m-acc2)', hue: 120, preview: ['carousel', 'goals', 'welcomecta'] },
  { id: 'arc', name: 'Arc', sub: 'Landing redesign', meta: '5 days ago', accent: 'var(--m-acc1)', hue: 200, preview: ['illus', 'voice', 'welcome'] },
  { id: 'pulse', name: 'Pulse', sub: 'Signup flow', meta: '1 week ago', accent: 'var(--m-acc4)', hue: -30, preview: ['welcomecta', 'list', 'welcome'] },
  { id: 'mono', name: 'Mono', sub: 'Feature tour', meta: '2 weeks ago', accent: 'var(--m-acc5)', hue: 40, preview: ['breathing', 'carousel', 'voice2'] },
  { id: 'nimbus', name: 'Nimbus', sub: 'Dashboard concept', meta: '3 weeks ago', accent: 'var(--m-acc6)', hue: -22, preview: ['goals', 'chips', 'list'] },
];

const LOOM = {
  NODES, LIVE_PATH, PROJECTS,
  NODE_W, NODE_H, FONTS, PALETTES,
  CANVAS_W: 3200, CANVAS_H: 1100,
  SPINE_Y,
};

type Loom = typeof LOOM;


/* expose */
Object.assign(window, { LOOM, vary });

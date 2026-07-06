/* deps from window */
const { React, LOOM } = window;

/* Loom — shared primitives & chrome. */

/* ---------------------------------- Loom logo (T4 · gradient thread)
   The Loom wordmark in Fraunces with a single continuous thread weaving
   through both o's. Thread runs orange → pink → blue. */
let __loomGradSeq = 0;
function LoomLogo({ size = 22 }: { size?: number }) {
  const gradId = React.useMemo(() => 'loom-thread-grad-' + (++__loomGradSeq), []);
  return (
    <span className="loom-logo" style={{ fontSize: size + 'px' }}>
      <span className="loom-logo-word">Loom</span>
      <svg className="loom-logo-thread" viewBox="0 0 400 130" preserveAspectRatio="none"
        fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%"  stopColor="#F08A4C" />
            <stop offset="50%" stopColor="#F5A6BD" />
            <stop offset="100%" stopColor="#4763F0" />
          </linearGradient>
        </defs>
        <path d="M -10 95 C 30 95, 60 95, 95 95 C 110 95, 135 105, 150 75 C 165 45, 180 45, 195 75 C 210 105, 235 105, 250 75 C 265 45, 280 45, 295 75 C 305 95, 330 95, 360 95 C 380 95, 405 95, 420 95"
          stroke={`url(#${gradId})`} strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <circle cx="420" cy="95" r="3.4" fill="#4763F0" />
      </svg>
    </span>
  )
}

/* ---------------------------------- Loom mark (small / chrome use)
   A tiny loom: three warps + a weft thread with the brand gradient.
   Reads as the product symbol at any size. */
let __loomMarkSeq = 0;
function LoomMark({ size = 22, stroke = 1.8 }: { size?: number; stroke?: number }) {
  const gradId = React.useMemo(() => 'loom-mark-grad-' + (++__loomMarkSeq), []);
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" fill="none"
      aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"  stopColor="#F08A4C" />
          <stop offset="50%" stopColor="#F5A6BD" />
          <stop offset="100%" stopColor="#4763F0" />
        </linearGradient>
      </defs>
      <line x1="5.5" y1="3" x2="5.5" y2="19" stroke="currentColor" strokeWidth={stroke}
        strokeLinecap="round" />
      <line x1="11"  y1="3" x2="11"  y2="19" stroke="currentColor" strokeWidth={stroke}
        strokeLinecap="round" />
      <line x1="16.5" y1="3" x2="16.5" y2="19" stroke="currentColor" strokeWidth={stroke}
        strokeLinecap="round" />
      <path d="M 2.5 11 C 5 7, 8 15, 11 11 S 16.5 7, 19.5 11"
        stroke={`url(#${gradId})`} strokeWidth={stroke + 0.2}
        strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}

/* ----------------------------------------------------------------- Icons */
const ICONS: Record<string, string> = {
  select: 'M5.5 3.2 L18 11 L11.6 12.2 L9.4 18.2 Z',
  seed:   'M12 3 C12 7 13 8 17 8 C13 8 12 9 12 13 C12 9 11 8 7 8 C11 8 12 7 12 3 Z',
  compare:'M4 5 H10 V19 H4 Z M14 5 H20 V19 H14 Z',
  graft:  'M7 4 V11 M7 11 C7 15 11 16 17 16 M17 13 L20 16 L17 19',
  pin:    'M12 3 L12 13 M8 9 L16 9 L14 13 L10 13 Z M12 13 V21',
  comment:'M5 5 H19 V15 H11 L6 19 V15 H5 Z',
  pan:    'M9 11 V6.5 A1.5 1.5 0 0 1 12 6.5 V10 M12 9 A1.5 1.5 0 0 1 15 9 V11 M15 10 A1.5 1.5 0 0 1 18 10 V15 A4 4 0 0 1 14 19 H12 A5 5 0 0 1 7.5 16 L5.5 12.5 A1.4 1.4 0 0 1 8 11.2 L9 12.5',
  plus:   'M12 5 V19 M5 12 H19',
  minus:  'M5 12 H19',
  share:  'M7 12 L17 7 M7 12 L17 17 M7 12 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 M17 7 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 M17 17 m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0',
  export: 'M12 15 V4 M8 8 L12 4 L16 8 M5 14 V19 H19 V14',
  close:  'M6 6 L18 18 M18 6 L6 18',
  arrowL: 'M14 6 L8 12 L14 18',
  arrowR: 'M10 6 L16 12 L10 18',
  fork:   'M7 4 V9 A4 4 0 0 0 11 13 H17 M17 10 L20 13 L17 16 M7 16 a1.5 1.5 0 1 0 0 -0.01 M17 13 a1.5 1.5 0 1 0 0 -0.01 M7 4 a1.5 1.5 0 1 0 0 -0.01',
  ret:    'M9 7 L5 11 L9 15 M5 11 H15 A4 4 0 0 1 19 15 V18',
  sparkle:'M12 4 L13.2 9 L18 10.2 L13.2 11.4 L12 16 L10.8 11.4 L6 10.2 L10.8 9 Z M18 4 L18.6 6 L20.6 6.6 L18.6 7.2 L18 9.2 L17.4 7.2 L15.4 6.6 L17.4 6 Z',
  eye:    'M2.5 12 C5 7 9 5 12 5 C15 5 19 7 21.5 12 C19 17 15 19 12 19 C9 19 5 17 2.5 12 Z M12 9 a3 3 0 1 0 0 6 a3 3 0 1 0 0 -6',
  collapse:'M7 8 L12 13 L17 8 M7 14 L12 19 L17 14',
  check:  'M5 12 L10 17 L19 6',
  dotsv:  'M12 6 h.01 M12 12 h.01 M12 18 h.01',
  lock:   'M7 11 V8 a5 5 0 0 1 10 0 V11 M5.5 11 H18.5 V20 H5.5 Z',
  unlock: 'M7 11 V8 a5 5 0 0 1 9.5 -1.6 M5.5 11 H18.5 V20 H5.5 Z',
  copy:   'M9 9 H19 V19 H9 Z M5 5 H15 V7 M5 5 V15 H7',
  trash:  'M5 7 H19 M9.5 7 V5 H14.5 V7 M7 7 L8 20 H16 L17 7',
  fit:    'M4 9 V4 H9 M15 4 H20 V9 M20 15 V20 H15 M9 20 H4 V15',
}

interface IconProps {
  name: string;
  size?: number;
  stroke?: number;
  fill?: string;
  style?: React.CSSProperties;
}
function Icon({ name, size = 18, stroke = 1.7, fill = 'none', style }: IconProps) {
  const d = ICONS[name] || ''
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={stroke} strokeLinecap="round"
      strokeLinejoin="round" style={style} aria-hidden="true">
      <path d={d} fill={name === 'select' ? 'currentColor' : fill}
        stroke={name === 'select' ? 'none' : 'currentColor'} />
    </svg>
  )
}

/* --------------------------------------------- Desktop wire-screens
   Each entry renders the body of a landscape desktop screen for the "Calm"
   web product. Everything is sized in `em`; WireScreen sets the root
   font-size from the screen width, so the same markup reads correctly at
   176px on the board and at 320px in the detail / compare views. */

const DLinks = ({ n = 3 }: { n?: number }) => (
  <span className="d-links"><i>Sleep</i><i>Meditate</i><i>Music</i></span>
)
const DNav = ({ btn = 'Get started' }: { btn?: string }) => (
  <div className="d-nav">
    <span className="d-logo">Calm</span>
    <DLinks n={3} />
    <span className="d-navbtn">{btn}</span>
  </div>
)
const DArt = ({ hue, big }: { hue?: number; big?: boolean }) => (
  <div className={'d-art' + (big ? ' big' : '')}
    style={hue ? { filter: 'hue-rotate(' + hue + 'deg)' } : undefined}>
    <span className="d-sun" /><span className="d-blob" />
  </div>
)

/* pull a variant field with a fallback */
const V = (v: Variant | null | undefined, k: keyof Variant, d: any) =>
  (v && v[k] != null && v[k] !== '' ? v[k] : d)
const bk = (v: Variant | null | undefined) => {
  const k = V(v, 'btnK', ''); return k === 'acc' ? ' acc' : k === 'soft' ? ' soft' : ''
}

type ScreenFn = (v: Variant | null | undefined) => React.ReactNode

const SCREENS: Record<string, ScreenFn> = {
  /* hero with nav — headline left, art panel right */
  welcome: (v) => (
    <React.Fragment>
      <DNav btn={V(v, 'btn', 'Get started')} />
      <div className="d-hero">
        <div className="d-col">
          <span className="d-eyebrow">{V(v, 'eyebrow', 'CALM')}</span>
          <div className="d-h1">{V(v, 'h', 'A calmer mind starts here')}</div>
          <div className="d-sub">{V(v, 'sub', 'Daily meditations & sleep stories for modern minds.')}</div>
          <div className="d-cta">
            <span className={'d-btn' + bk(v)}>{V(v, 'btn', 'Get started')}</span>
            <span className="d-btn ghost">Watch the film</span>
          </div>
          <div className="d-trust"><b>★ 4.8</b> · App of the Day · 2M members</div>
        </div>
        <DArt hue={V(v, 'hue', 0)} big />
      </div>
    </React.Fragment>
  ),
  /* centered hero CTA — real signup with an email field */
  welcomecta: (v) => (
    <React.Fragment>
      <DNav btn={V(v, 'btn', 'Sign up')} />
      <div className="d-center">
        <span className="d-eyebrow">{V(v, 'eyebrow', 'START FREE')}</span>
        <div className="d-h1 big">{V(v, 'h', 'Breathe.')}</div>
        <div className="d-sub">{V(v, 'sub', 'Take a moment for yourself — your first minute is on us.')}</div>
        <div className="d-form">
          <span className="d-input">you@email.com</span>
          <span className={'d-btn' + (bk(v) || ' acc')}>{V(v, 'btn', 'Begin')}</span>
        </div>
        <div className="d-fine">Free for 14 days · no card needed</div>
      </div>
    </React.Fragment>
  ),
  /* visual-led split, art on the left */
  illus: (v) => (
    <div className="d-hero rev nopad">
      <DArt hue={V(v, 'hue', 0)} big />
      <div className="d-col pad">
        <span className="d-eyebrow">{V(v, 'eyebrow', 'MEET CALM')}</span>
        <div className="d-h1">{V(v, 'h', 'Find your calm')}</div>
        <div className="d-sub">{V(v, 'sub', 'Guided sessions for every moment of your day.')}</div>
        <div className="d-cta"><span className={'d-btn' + bk(v)}>{V(v, 'btn', 'Continue')}</span></div>
      </div>
    </div>
  ),
  /* bold statement on a solid colour (campaign frame) */
  carousel: (v) => (
    <div className="d-statement" style={{ background: V(v, 'bg', '#17132A'), color: '#fff' }}>
      <div className="d-big">{V(v, 'h', 'Just breathe.')}</div>
    </div>
  ),
  /* three feature columns */
  breathing: (v) => (
    <React.Fragment>
      <DNav btn={V(v, 'btn', 'Try it')} />
      <div className="d-pad" style={{ gap: '.7em' }}>
        <div className="d-h2 ctr">{V(v, 'h', 'How Calm works')}</div>
        <div className="d-feats">
          {([['Guided breath', 'Two-minute sessions that fit between meetings.'], ['Sleep stories', 'Wind down with slow, quiet voices.'], ['Daily check-in', 'One gentle question to start the day.']] as [string, string][]).map(([t, p], i) => (
            <div className="d-feat" key={i}>
              <span className="d-ficon" />
              <div className="d-fh">{t}</div>
              <div className="d-fp">{p}</div>
            </div>
          ))}
        </div>
      </div>
    </React.Fragment>
  ),
  /* multi-select goal grid — a real onboarding step */
  chips: (v) => (
    <div className="d-pad">
      <div className="d-prog"><span>Step 2 of 3</span><i><b style={{ width: '66%' }} /></i><span className="d-skip">Skip</span></div>
      <div className="d-h2">{V(v, 'h', 'What brings you here?')}</div>
      <div className="d-sub">{V(v, 'sub', 'Pick all that apply.')}</div>
      <div className="d-tiles">
        {([['Less stress', 1], ['Better sleep', 0], ['Focus', 1], ['Anxiety', 0], ['Self-growth', 0], ['Happiness', 0]] as [string, number][]).map(([t, on], i) => (
          <div className={'d-tile' + (on ? ' on' : '')} key={i}><span className="d-tdot" />{t}</div>
        ))}
      </div>
      <div className="d-cta"><span className={'d-btn' + (bk(v) || ' acc')}>{V(v, 'btn', 'Continue')}</span></div>
    </div>
  ),
  /* three large single-choice cards */
  goals: (v) => (
    <div className="d-pad">
      <div className="d-h2">{V(v, 'h', 'Choose your focus')}</div>
      <div className="d-tiles3">
        {([['Sleep', 'Fall asleep faster, stay asleep longer', 1], ['Stress', 'Loosen the knot in your chest', 0], ['Focus', 'Single-task like it’s 1995', 0]] as [string, string, number][]).map(([t, p, on], i) => (
          <div className={'d-bigtile' + (on ? ' on' : '')} key={i}><span className="d-bticon" /><div className="d-bth">{t}</div><div className="d-btp">{p}</div></div>
        ))}
      </div>
      <div className="d-cta"><span className={'d-btn' + bk(v)}>{V(v, 'btn', 'Continue')}</span></div>
    </div>
  ),
  /* checklist rows */
  list: (v) => (
    <div className="d-pad">
      <div className="d-h2">{V(v, 'h', 'Choose your goals')}</div>
      <div className="d-rows">
        {([['Sleep', 'Fall asleep faster', 1], ['Stress', 'Find your calm', 0], ['Focus', 'Stay present', 0]] as [string, string, number][]).map(([t, s, on], i) => (
          <div className={'d-row' + (on ? ' on' : '')} key={i}><span className="d-cb" /><div className="d-rmeta"><b>{t}</b><span>{s}</span></div></div>
        ))}
      </div>
      <div className="d-cta"><span className={'d-btn' + bk(v)}>{V(v, 'btn', 'Continue')}</span></div>
    </div>
  ),
  /* social-proof avatar grid */
  voice: (v) => (
    <div className="d-pad ctr">
      <span className="d-eyebrow">{V(v, 'eyebrow', 'REAL PEOPLE')}</span>
      <div className="d-h2 ctr">{V(v, 'h', 'Trusted by quiet minds')}</div>
      <div className="d-faces">{['AM', 'JR', 'SK', 'LT', 'MB', 'EW', 'TC', 'RH', 'DN', 'PV', 'KO', 'YS'].map((nm, i) => <span className="d-face" key={i}>{nm}</span>)}</div>
    </div>
  ),
  /* pulled quote on a solid colour */
  voice2: (v) => (
    <div className="d-quote" style={{ background: V(v, 'bg', '#6B5DD3'), color: '#fff' }}>
      <div className="d-qmark">“</div>
      <div className="d-big sm">{V(v, 'h', 'It’s the calmest part of my day.')}</div>
      <div className="d-byline">— Maya R., member since 2024</div>
    </div>
  ),
  /* heading + compact tiles */
  hybrid: (v) => (
    <div className="d-pad">
      <div className="d-h2">{V(v, 'h', 'What brings you here?')}</div>
      <div className="d-tiles mini">
        {([['Less stress', 1], ['Better sleep', 0], ['Focus', 1], ['Calm', 0]] as [string, number][]).map(([t, on], i) => (
          <div className={'d-tile' + (on ? ' on' : '')} key={i}><span className="d-tdot" />{t}</div>
        ))}
      </div>
      <div className="d-cta"><span className={'d-btn' + (bk(v) || ' acc')}>{V(v, 'btn', 'Continue')}</span></div>
    </div>
  ),

  /* ---- component frames: one piece of UI, explored on its own ---- */
  /* primary button — spec-sheet style with states */
  btncomp: (v) => {
    const pill = V(v, 'al', '') === 'c'
    const cls = 'd-btn lg' + bk(v) + (pill ? ' pill' : '')
    const label = V(v, 'btn', 'Start free')
    return (
      <div className="d-comp">
        <span className="d-comp-tag"><i />Button / Primary</span>
        <div className="d-states">
          <div className="d-state"><span className="d-state-lbl">Default</span><span className={cls}>{label}</span></div>
          <div className="d-state"><span className="d-state-lbl">Hover</span><span className={cls + ' hov'}>{label}</span></div>
          <div className="d-state"><span className="d-state-lbl">Disabled</span><span className={cls + ' dis'}>{label}</span></div>
        </div>
        <div className="d-spec">{pill ? 'Pill' : 'Radius 8'} · {V(v, 'btnK', '') === 'acc' ? 'accent fill' : V(v, 'btnK', '') === 'soft' ? 'tonal fill' : 'ink fill'} · 16/600</div>
      </div>
    )
  },
  /* feature card — optionally with an illustration header */
  cardcomp: (v) => (
    <div className="d-comp">
      <span className="d-comp-tag"><i />Card / Feature</span>
      <div className="d-card">
        {V(v, 'al', '') === 'c' && <div className="d-card-art" />}
        <span className="d-ficon" />
        <div className="d-fh">{V(v, 'h', 'Guided breath')}</div>
        <div className="d-fp">{V(v, 'sub', 'Two-minute sessions that fit between meetings.')}</div>
        <div className="d-card-link">Learn more →</div>
      </div>
    </div>
  ),
  /* goal tile — unselected vs selected, side by side */
  tilecomp: (v) => (
    <div className="d-comp">
      <span className="d-comp-tag"><i />Tile / Goal</span>
      <div className="d-states row">
        <div className="d-state col"><span className="d-state-lbl">Default</span>
          <span className="d-tile"><span className="d-tdot" />{V(v, 'h', 'Better sleep')}</span></div>
        <div className="d-state col"><span className="d-state-lbl">Selected</span>
          <span className="d-tile on"><span className="d-tdot" />{V(v, 'h', 'Better sleep')}</span></div>
      </div>
      <div className="d-spec">Multi-select · 44px hit area</div>
    </div>
  ),
  /* inline email capture — field + button */
  formcomp: (v) => (
    <div className="d-comp">
      <span className="d-comp-tag"><i />Form / Email capture</span>
      <div className="d-states">
        <div className="d-form"><span className="d-input">you@email.com</span><span className={'d-btn' + (bk(v) || ' acc')}>{V(v, 'btn', 'Begin')}</span></div>
        <div className="d-fine">Free for 14 days · no card needed</div>
      </div>
      <div className="d-spec">Single field · inline submit</div>
    </div>
  ),
}

interface WireScreenProps {
  kind: ScreenKind;
  w?: number;
  h?: number;
  live?: boolean;
  v?: Variant | null;
  font?: string | null;
  palette?: string | null;
}
function WireScreen({ kind, w = 300, h = 188, live = false, v = null, font = null, palette = null }: WireScreenProps) {
  const L = LOOM
  const pal = palette && L.PALETTES ? L.PALETTES[palette] : null
  const ft = font && L.FONTS ? L.FONTS[font] : null
  const acc = live ? 'var(--live)' : (pal ? pal.acc : V(v, 'acc', 'var(--m-acc1)'))
  const fs = Math.max(6, w * 0.05)
  // palette swaps the accent + rotates the decorative art hue; content unchanged
  const vEff: Variant | null = pal ? { ...(v || {}), hue: pal.hue } : v
  const ftStyle = ft ? { '--ui': ft.ui, '--serif': ft.serif, fontFamily: ft.ui } as React.CSSProperties : null
  // component kinds render as the component itself — no fake screen frame around them
  const isComp = kind === 'btncomp' || kind === 'cardcomp' || kind === 'tilecomp' || kind === 'formcomp'
  if (isComp) {
    const cbody = SCREENS[kind] || SCREENS.welcome
    return (
      <div className="d-compwrap" style={{ width: w, height: h, fontSize: fs + 'px', '--acc': acc, ...ftStyle } as React.CSSProperties}>
        {cbody(vEff)}
      </div>
    )
  }
  if (kind === 'seed') {
    return (
      <div className="d-screen seed" style={{ width: w, height: h, fontSize: Math.max(7, w * 0.058) + 'px' }}>
        <span className="sc-seedtag"><Icon name="seed" size={Math.round(w * 0.06)} stroke={2} /> prompt</span>
        <div className="sc-seedtxt">“marketing site + onboarding for a calm, beginner meditation app”</div>
        <div className="sc-seedhint">first flow drafted →</div>
      </div>
    )
  }
  const body = SCREENS[kind] || SCREENS.welcome
  const cls = 'd-screen' + (V(vEff, 'al', '') === 'c' ? ' al-c' : '')
  const fontStyle = ft ? { '--ui': ft.ui, '--serif': ft.serif, fontFamily: ft.ui } as React.CSSProperties : null
  return (
    <div className={cls} style={{ width: w, height: h, fontSize: fs + 'px', '--acc': acc, ...fontStyle } as React.CSSProperties}>
      {body(vEff)}
    </div>
  )
}

/* ----------------------------------------- Node (dense screen artboard) */
interface NodeCardProps {
  node: LoomNode;
  selected: boolean;
  dimmed?: boolean | null;
  isNew: boolean;
  live?: boolean;          // membership of the live path (overrides state-based colour)
  onSelect?: (id: string) => void;
  hovered: boolean;
  onHover?: (id: string | null) => void;
  onContext?: (id: string, x: number, y: number) => void;
  onDragStart?: (id: string, e: React.MouseEvent) => void;
}
function NodeCard({ node, selected, dimmed, isNew, live: liveProp, onSelect, hovered, onHover, onContext, onDragStart }: NodeCardProps) {
  const { NODE_W, NODE_H } = LOOM
  const live = liveProp !== undefined ? liveProp : node.state === 'live'
  const root = node.state === 'root'
  const comp = node.kind === 'btncomp' || node.kind === 'cardcomp' || node.kind === 'tilecomp' || node.kind === 'formcomp'
  // every frame carries its label, like a real file
  const labelled = true
  const cls = [
    'node-free',
    live ? 'is-live' : '',
    selected ? 'is-sel' : '',
    dimmed ? 'is-dim' : '',
    root ? 'is-root' : '',
    isNew ? 'node-new' : '',
    node.pinned ? 'is-pin' : '',
    node.locked ? 'is-locked' : '',
    node.isWinner ? 'is-winner' : '',
    comp ? 'is-comp' : '',
  ].join(' ')
  return (
    <div className={cls}
      style={{ left: node.x, top: node.y, width: NODE_W, cursor: 'grab' }}
      onMouseEnter={() => onHover && onHover(node.id)}
      onMouseLeave={() => onHover && onHover(null)}
      onMouseDown={(e) => onDragStart && onDragStart(node.id, e)}
      onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); onContext && onContext(node.id, e.clientX, e.clientY); }}
      onClick={(e) => { e.stopPropagation(); onSelect && onSelect(node.id); }}>
      <div className="node-art" style={{ height: NODE_H }}>
        <WireScreen kind={node.kind} w={NODE_W} h={NODE_H} live={live} v={node.v} font={node.font} palette={node.palette} />
        {node.pinned && !live && <span className="node-pinflag"><Icon name="pin" size={11} stroke={2.2} /></span>}
        {node.locked && <span className="node-lockflag"><Icon name="lock" size={11} stroke={2.1} /></span>}
      </div>
      {labelled && (
        <div className="node-cap">
          <span className={'cap-dot ' + (live ? 'live' : root ? 'root' : 'exp')} />
          <span className="node-ttl">{node.title}</span>
          {node.locked && <span className="cap-pin"><Icon name="lock" size={11} stroke={2} /></span>}
          {node.pinned && !node.locked && <span className="cap-pin"><Icon name="pin" size={12} stroke={2} /></span>}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------- Cluster frame (group of dupes) */
interface ClusterFrameProps {
  cluster: Cluster;
  live: boolean;
  count: number;
  dimmed?: boolean | null;
}
function ClusterFrame({ cluster, live, count, dimmed }: ClusterFrameProps) {
  const b = cluster.bbox!
  return (
    <div className={'cluster' + (live ? ' is-live' : '') + (dimmed ? ' is-dim' : '')}
      style={{ left: b.x, top: b.y, width: b.w, height: b.h }}>
      <div className="cluster-lbl">
        <span className="cl-dot" />
        <span className="cl-name">{cluster.title}</span>
        <span className="cl-count">{count} explorations</span>
        {live && <span className="cl-live">1 live</span>}
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- Edges
   The spine (winners, lime) plus a faint connector from each winner up into
   its cluster of explorations. Dupe-to-dupe edges are intentionally absent —
   the cluster frame does the grouping, keeping the board scannable. */
interface EdgesProps {
  nodes: LoomNode[];
  livePath: string[];
  dimSet?: Set<string> | null;
  clusters?: Cluster[];
}
function Edges({ nodes, livePath, dimSet, clusters }: EdgesProps) {
  const { NODE_W, NODE_H, CANVAS_W, CANVAS_H } = LOOM
  const byId: Record<string, LoomNode> = {}; nodes.forEach(n => byId[n.id] = n)
  const liveSet = new Set<string>()
  for (let i = 1; i < livePath.length; i++) liveSet.add(livePath[i - 1] + '>' + livePath[i])
  const paths: { d: string; isLive: boolean; dim: boolean | null | undefined; key: string }[] = []
  nodes.forEach(n => {
    if (!n.parent || !byId[n.parent]) return
    const p = byId[n.parent]
    const x1 = p.x + NODE_W, y1 = p.y + NODE_H / 2
    const x2 = n.x, y2 = n.y + NODE_H / 2
    const dx = Math.max(40, (x2 - x1) * 0.5)
    const d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
    const isLive = liveSet.has(p.id + '>' + n.id)
    const dim = dimSet && (dimSet.has(n.id) || dimSet.has(p.id))
    paths.push({ d, isLive, dim, key: p.id + n.id })
  })
  // connectors: winner → its cluster
  const conns: { d: string; key: string }[] = []
  ;(clusters || []).forEach(cl => {
    const w = byId[cl.winnerId!]; if (!w || !cl.bbox) return
    const x1 = w.x + NODE_W / 2, y1 = w.y
    const x2 = cl.bbox.x + cl.bbox.w / 2, y2 = cl.bbox.y + cl.bbox.h
    const d = `M ${x1} ${y1} C ${x1} ${y1 - 46}, ${x2} ${y2 + 30}, ${x2} ${y2}`
    conns.push({ d, key: 'c' + cl.id })
  })
  return (
    <svg className="edges" width={CANVAS_W} height={CANVAS_H}>
      {conns.map(c => <path key={c.key} d={c.d} fill="none" className="edge edge-conn" />)}
      {paths.map(p => (
        <path key={p.key} d={p.d} fill="none"
          className={'edge ' + (p.isLive ? 'edge-live' : 'edge-exp') + (p.dim ? ' edge-dim' : '')} />
      ))}
    </svg>
  )
}

/* ------------------------------------------------------------ Tool rail */
interface ToolRailProps {
  tool: string;
  setTool: (t: string) => void;
  onPin?: () => void;
  onSeed?: () => void;
  readonly?: boolean;
}
function ToolRail({ tool, setTool, onPin, onSeed, readonly }: ToolRailProps) {
  let tools = [
    { id: 'select', icon: 'select', label: 'Select' },
    { id: 'seed', icon: 'seed', label: 'New flow', act: onSeed },
    { id: 'pin', icon: 'pin', label: 'Contenders', act: onPin },
    { id: 'pan', icon: 'pan', label: 'Pan' },
  ] as { id: string; icon: string; label: string; act?: () => void }[]
  if (readonly) tools = tools.filter(t => ['select', 'pan'].includes(t.id))
  return (
    <div className={'rail' + (readonly ? ' rail-ro' : '')}>
      <div className="rail-mark"><LoomMark size={20} stroke={1.9} /></div>
      <div className="rail-tools">
        {tools.map(t => (
          <button key={t.id} className={'rail-btn' + (tool === t.id ? ' is-on' : '')}
            title={t.label}
            onClick={() => { setTool(t.id); t.act && t.act(); }}>
            <Icon name={t.icon} size={19} />
            <span className="rail-tip">{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------- Top bar */
interface TopBarProps {
  crumbs: { id: string; label: string }[];
  liveCount: number;
  onCrumb?: (id: string) => void;
  zoom: number;
  setZoom: (fn: (z: number) => number) => void;
  onFit?: () => void;
  onHome?: () => void;
  readonly?: boolean;
}
function TopBar({ crumbs, liveCount, onCrumb, zoom, setZoom, onFit, onHome }: TopBarProps) {
  return (
    <div className="topbar">
      <div className="tb-left">
        <button className="tb-brand tb-home" onClick={onHome} title="All boards">
          <LoomLogo size={17} />
        </button>
        <span className="tb-dot">·</span>
        <span className="tb-proj">Calm — web onboarding</span>
      </div>
      <div className="tb-crumb">
        {crumbs.length === 0 ? (
          <span className="crumb-sum"><span className="crumb-livedot" /> Live flow · {liveCount} screens</span>
        ) : (
          <button className="crumb is-cur" onClick={() => onCrumb && onCrumb(crumbs[crumbs.length - 1].id)}
            title="Current screen">{crumbs[crumbs.length - 1].label}</button>
        )}
      </div>
      <div className="tb-right">
        <button className="tb-btn" onClick={onFit} title="Frame the whole board"><Icon name="fit" size={15} /> Fit</button>
        <div className="tb-zoom">
          <button onClick={() => setZoom(z => Math.max(0.3, +(z - 0.1).toFixed(2)))}><Icon name="minus" size={14} /></button>
          <span>{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(1.6, +(z + 0.1).toFixed(2)))}><Icon name="plus" size={14} /></button>
        </div>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------- Minimap */
interface MinimapProps {
  nodes: LoomNode[];                 // each carries its laid-out x/y
  pan: { x: number; y: number };
  zoom: number;
  stage: { w: number; h: number };
  selectedId: string | null;
}
function Minimap({ nodes, pan, zoom, stage, selectedId }: MinimapProps) {
  const { NODE_W, NODE_H } = LOOM
  const MW = 152, MH = 104, pad = 8
  if (!nodes.length) return null
  // fit to the ACTUAL content bounds + the current viewport, so the indicator
  // is always in frame and shares one transform with the nodes.
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  nodes.forEach(n => { minX = Math.min(minX, n.x); minY = Math.min(minY, n.y); maxX = Math.max(maxX, n.x + NODE_W); maxY = Math.max(maxY, n.y + NODE_H) })
  const vx = -pan.x / zoom, vy = -pan.y / zoom, vw = stage.w / zoom, vh = stage.h / zoom
  minX = Math.min(minX, vx); minY = Math.min(minY, vy); maxX = Math.max(maxX, vx + vw); maxY = Math.max(maxY, vy + vh)
  const bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY)
  const s = Math.min((MW - pad * 2) / bw, (MH - pad * 2) / bh)
  const ox = pad + ((MW - pad * 2) - bw * s) / 2 - minX * s
  const oy = pad + ((MH - pad * 2) - bh * s) / 2 - minY * s
  return (
    <div className="minimap">
      <div className="mini-head">Map</div>
      <svg width={MW} height={MH}>
        {nodes.map(n => {
          const live = n.state === 'live'
          return <rect key={n.id}
            x={ox + n.x * s} y={oy + n.y * s}
            width={Math.max(3, NODE_W * s)} height={Math.max(2.5, NODE_H * s)} rx="1.5"
            className={'mini-n ' + (n.state === 'root' ? 'mini-root' : live ? 'mini-live' : 'mini-exp') + (n.id === selectedId ? ' mini-sel' : '')} />
        })}
        <rect className="mini-view" x={ox + vx * s} y={oy + vy * s} width={vw * s} height={vh * s} />
      </svg>
    </div>
  )
}


/* --------------------------------------------- Figma-style edit toolbar
   Appears centered while a frame is focused. Tools are visual-only here —
   the goal is making the focused state read as a real working artboard. */
function FigmaToolbar() {
  const [tool, setTool] = React.useState('move')
  const sw = 18
  const items: { id: string; tip: string; icon: React.ReactNode }[] = [
    { id: 'move', tip: 'Move · V', icon: (<svg width={sw} height={sw} viewBox="0 0 24 24" fill="currentColor"><path d="M5 3l13 7.5-5.6 1.2L11 18z" /></svg>) },
    { id: 'frame', tip: 'Frame · F', icon: (<svg width={sw} height={sw} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M5 8h14M5 16h14M8 5v14M16 5v14" /></svg>) },
    { id: 'rect', tip: 'Rectangle · R', icon: (<svg width={sw} height={sw} viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="1.5" /></svg>) },
    { id: 'ell', tip: 'Ellipse · O', icon: (<svg width={sw} height={sw} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="6.5" /></svg>) },
    { id: 'text', tip: 'Text · T', icon: (<svg width={sw} height={sw} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 7h12M12 7v12" /></svg>) },
    { id: 'pen', tip: 'Pen · P', icon: (<svg width={sw} height={sw} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5 19l4-4 6-6 3 3-6 6-4 4zM14 6l4 4" /></svg>) },
    { id: 'comment', tip: 'Comment · C', icon: (<svg width={sw} height={sw} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5 6h14v9h-7l-4 4v-4H5z" /></svg>) },
  ]
  return (
    <div className="figmabar" onMouseDown={e => e.stopPropagation()}>
      {items.map(t => (
        <button key={t.id} className={'fb-btn' + (tool === t.id ? ' is-on' : '')}
          onClick={() => setTool(t.id)}>
          {t.icon}
          <span className="fb-tip">{t.tip}</span>
        </button>
      ))}
      <span className="fb-sep" />
      <button className="fb-btn fb-swatch" title="Fill"><span style={{ background: '#FBF7EC', borderColor: 'rgba(0,0,0,.08)' }} /></button>
      <button className="fb-btn fb-swatch" title="Stroke"><span style={{ background: 'transparent', borderColor: 'var(--ink)', borderWidth: 2 }} /></button>
    </div>
  )
}

/* ----------------------------- Frame inspector (right panel) ---------
   Lives next to a focused frame. Reads its position and lets you tweak
   width, height, fill, stroke and radius. Cosmetic only — nothing here
   has to flow through to the data model. */
function FrameInspector({ node }: { node: any }) {
  const [w, setW] = React.useState(176)
  const [h, setH] = React.useState(110)
  const [r, setR] = React.useState(6)
  const isComp = node && (node.kind === 'btncomp' || node.kind === 'cardcomp' || node.kind === 'tilecomp' || node.kind === 'formcomp')
  return (
    <div className="inspector" onMouseDown={e => e.stopPropagation()}>
      <div className="ins-head">
        <span className={'ins-tagicon' + (isComp ? ' is-comp' : '')}>
          <svg width="11" height="11" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4">
            {isComp
              ? <path d="M7 1L13 7L7 13L1 7Z" />
              : <rect x="1.4" y="1.4" width="11.2" height="11.2" rx="1.3" />}
          </svg>
        </span>
        <span className="ins-name">{node.title}</span>
      </div>
      <div className="ins-sec">
        <div className="ins-lbl">Position</div>
        <div className="ins-row">
          <label className="ins-field"><i>X</i><input value={Math.round(node.x)} readOnly /></label>
          <label className="ins-field"><i>Y</i><input value={Math.round(node.y)} readOnly /></label>
        </div>
      </div>
      <div className="ins-sec">
        <div className="ins-lbl">Size</div>
        <div className="ins-row">
          <label className="ins-field"><i>W</i><input value={w} onChange={e => setW(+e.target.value || 0)} /></label>
          <label className="ins-field"><i>H</i><input value={h} onChange={e => setH(+e.target.value || 0)} /></label>
        </div>
      </div>
      <div className="ins-sec">
        <div className="ins-lbl-row">
          <span className="ins-lbl">Fill</span>
          <button className="ins-add" title="Add fill">+</button>
        </div>
        <div className="ins-fill">
          <span className="ins-swatch" style={{ background: '#FBF7EC' }} />
          <span className="ins-hex">FBF7EC</span>
          <span className="ins-meta">100</span>
        </div>
      </div>
      <div className="ins-sec">
        <div className="ins-lbl-row">
          <span className="ins-lbl">Stroke</span>
          <button className="ins-add" title="Add stroke">+</button>
        </div>
        <div className="ins-fill">
          <span className="ins-swatch" style={{ background: 'var(--ink)' }} />
          <span className="ins-hex">1F1B14</span>
          <span className="ins-meta">1.5</span>
        </div>
      </div>
      <div className="ins-sec">
        <div className="ins-lbl">Corner radius</div>
        <div className="ins-row">
          <label className="ins-field"><i>R</i><input value={r} onChange={e => setR(+e.target.value || 0)} /></label>
        </div>
      </div>
      <div className="ins-sec">
        <div className="ins-lbl-row">
          <span className="ins-lbl">Effects</span>
          <button className="ins-add" title="Add effect">+</button>
        </div>
        <div className="ins-eff">
          <span className="ins-eff-dot" />
          <span>Drop shadow</span>
          <span className="ins-meta">0 8 24</span>
        </div>
      </div>
    </div>
  )
}

/* expose */
Object.assign(window, { Icon, LoomMark, LoomLogo, WireScreen, NodeCard, ClusterFrame, Edges, ToolRail, TopBar, Minimap, FigmaToolbar, FrameInspector });

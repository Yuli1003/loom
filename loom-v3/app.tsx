/* deps from window */
const { React, LOOM, vary, Icon, LoomMark, LoomLogo, WireScreen, NodeCard, Edges, ToolRail, TopBar, Minimap, RefineBar, ContextMenu, DetailDrawer, FigmaToolbar, FrameInspector } = window;
const uS = React.useState, uR = React.useRef, uE = React.useEffect, uM = React.useMemo;

/* Loom — app shell, canvas, state machine. */

function buildPath(byId: Record<string, LoomNode>, id: string): LoomNode[] {
  const out: LoomNode[] = []; let n: LoomNode | null = byId[id]
  while (n) { out.unshift(n); n = n.parent ? byId[n.parent] : null }
  return out
}

const SCENES: [string, string][] = [
  ['seed', 'Seed'], ['gen', 'Generating'], ['canvas', 'Live flow'],
  ['fork', 'Branch a screen'], ['detail', 'Screen detail'],
  ['contenders', 'Contenders'], ['prune', 'Focus the live flow'],
]

// the three design directions under exploration
const THEMES: [string, string][] = [
  ['gallery', 'Gallery'], ['drafting', 'Drafting'], ['darkroom', 'Darkroom'],
]

// Reprompt chips under every screen. A plain string is an open direction
// (Loom grows 2–3 distinct options); a {font}/{palette} chip is a specific
// tweak (grows exactly one variant — same screen, new type / colour).
const CHIPS: (string | GrowChip)[] = [
  'Bolder', 'More visual', 'Simpler',
  { label: 'Grotesk type', font: 'grotesk' },
  { label: 'Serif display', font: 'serif' },
  { label: 'Teal palette', palette: 'teal' },
  { label: 'Coral palette', palette: 'coral' },
]

// for a FRESH flow step — screen-type starters, not restyle options
const NEW_CHIPS: (string | GrowChip)[] = [
  { label: 'Welcome', kind: 'welcome' },
  { label: 'Sign up', kind: 'welcomecta' },
  { label: 'A question step', kind: 'chips' },
  { label: 'Feature list', kind: 'breathing' },
  { label: 'Social proof', kind: 'voice2' },
]

// When an open prompt grows 2–3 options, vary the layout across this small
// family of related screen kinds so the options read as genuinely different.
const FAMILY: Record<string, ScreenKind[]> = {
  welcome: ['welcome', 'welcomecta', 'illus', 'carousel'],
  welcomecta: ['welcomecta', 'welcome', 'illus', 'carousel'],
  illus: ['illus', 'welcome', 'welcomecta', 'carousel'],
  carousel: ['carousel', 'welcome', 'illus', 'voice2'],
  breathing: ['breathing', 'carousel', 'voice2', 'voice'],
  voice: ['voice', 'voice2', 'breathing', 'carousel'],
  voice2: ['voice2', 'voice', 'breathing', 'carousel'],
  chips: ['chips', 'goals', 'list'],
  goals: ['goals', 'chips', 'list'],
  list: ['list', 'chips', 'goals'],
  hybrid: ['chips', 'goals', 'list'],
  seed: ['welcome', 'welcomecta', 'illus'],
}

function App() {
  const L = LOOM
  const [view, setView] = uS<'projects' | 'seed' | 'gen' | 'canvas'>('projects')
  const [nodes, setNodes] = uS<LoomNode[]>(L.NODES.map(n => ({ ...n })))
  const [livePath, setLivePath] = uS<string[]>(L.LIVE_PATH)
  const [tool, setTool] = uS('select')
  const [zoom, setZoom] = uS(0.4)
  const [pan, setPan] = uS({ x: 30, y: 122 })
  const [hoverId, setHoverId] = uS<string | null>(null)
  const [selectedId, setSelectedId] = uS<string | null>(null)
  const [detailOpen, setDetailOpen] = uS(false)
  const [mode, setMode] = uS<'normal' | 'contenders'>('normal')
  const [focusLive, setFocusLive] = uS(false)   // true = hide explorations, show only the live flow
  const [sceneOpen, setSceneOpen] = uS(false)
  const [ctx, setCtx] = uS<{ id: string; x: number; y: number } | null>(null)  // {id,x,y} right-click menu
  const [newIds, setNewIds] = uS<string[]>([])
  const [drag, setDrag] = uS<Record<string, { x: number; y: number }>>({})  // manual position overrides
  const [animating, setAnimating] = uS(false)            // smooth-eased camera move (fit / reframe)
  const [fitReq, setFitReq] = uS(0)                       // bump to request a zoom-to-fit after render
  const [focusId, setFocusId] = uS<string | null>(null)   // screen in focus — refine bar is docked
  const pendingFocus = uR<string[] | null>(null)           // node ids to frame once layout settles
  const justDragged = uR(false)                            // suppress the click that ends a drag
  const dragRef = uR<{ ids: string[]; origins: Record<string, { x: number; y: number }>; sx: number; sy: number; moved: boolean } | null>(null)
  const stageRef = uR<HTMLDivElement>(null)
  const [stageSz, setStageSz] = uS({ w: 1200, h: 720 })

  const byId = uM(() => { const m: Record<string, LoomNode> = {}; nodes.forEach(n => m[n.id] = n); return m }, [nodes])

  // Recursive "tidy tree": the live spine sits along the bottom; every
  // exploration branches UPWARD from its parent. A node's subtree is centred
  // over the node, and siblings are spread by subtree width — so nothing
  // overlaps, however deep the tree grows.
  const layout = uM(() => {
    const { NODE_W, NODE_H } = L
    const HGAP = 28, VGAP = 72
    const pos: Record<string, { x: number; y: number }> = {}
    const kids: Record<string, LoomNode[]> = {}
    nodes.forEach(n => { if (n.parent) (kids[n.parent] || (kids[n.parent] = [])).push(n) })
    // upward children = explorations only; live/winner children continue the
    // spine horizontally and are not stacked above their parent.
    const up = (id: string) => (kids[id] || []).filter(k => k.state === 'explored')
    const widthOf = (id: string): number => {
      const ks = up(id)
      if (!ks.length) return NODE_W
      return Math.max(NODE_W, ks.reduce((s, k) => s + widthOf(k.id), 0) + (ks.length - 1) * HGAP)
    }
    const spread = (ks: LoomNode[], centerX: number, y: number) => {
      const tot = ks.reduce((s, k) => s + widthOf(k.id), 0) + (ks.length - 1) * HGAP
      let cur = centerX - tot / 2
      ks.forEach(k => { const w = widthOf(k.id); place(k.id, cur + w / 2, y); cur += w + HGAP })
    }
    const place = (id: string, centerX: number, y: number) => {
      pos[id] = { x: centerX - NODE_W / 2, y }
      const ks = up(id)
      if (ks.length) spread(ks, centerX, y - NODE_H - VGAP)
    }
    // lay the spine out left→right so each screen reserves room for its OWN
    // upward subtree — neighbours slide aside as a screen grows, and new
    // screens always land in free space instead of on top of another.
    const SPINE_GAP = 180   // min gap (px) between adjacent spine subtrees
    // order the spine by the actual flow (livePath) so an inserted middle
    // screen lands in its correct slot and everything downstream reflows.
    const rank = new Map(livePath.map((id, i) => [id, i]))
    const roots = nodes.filter(n => n.state === 'live' || n.state === 'root')
      .sort((a, b) => (rank.has(a.id) ? rank.get(a.id)! : 1e9) - (rank.has(b.id) ? rank.get(b.id)! : 1e9))
    let prevRight = -Infinity
    roots.forEach((s, i) => {
      const half = widthOf(s.id) / 2
      const centerX = i === 0 ? s.x + NODE_W / 2 : prevRight + SPINE_GAP + half
      pos[s.id] = { x: centerX - NODE_W / 2, y: L.SPINE_Y }
      const ks = up(s.id)
      if (ks.length) spread(ks, centerX, L.SPINE_Y - NODE_H - VGAP)
      prevRight = centerX + half
    })
    return pos
  }, [nodes, livePath])
  // a dragged node keeps a manual override that wins over the computed layout
  const posOf = (n: LoomNode | null | undefined) => (n && (drag[n.id] || layout[n.id])) || (n ? { x: n.x, y: n.y } : { x: 0, y: 0 })

  const sel = selectedId ? byId[selectedId] : null

  uE(() => {
    const f = () => { if (stageRef.current) { const r = stageRef.current.getBoundingClientRect(); setStageSz({ w: r.width, h: r.height }) } }
    f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f)
  }, [view])
  // always measure live — the cached size can be stale right after a view change
  const stageRect = () => {
    const r = stageRef.current ? stageRef.current.getBoundingClientRect() : null
    return r && r.width ? { w: r.width, h: r.height } : stageSz
  }

  // generating auto-advances — a freshly drafted board opens on its single live flow
  uE(() => {
    if (view === 'gen') { const t = setTimeout(() => { setView('canvas'); setFocusLive(true) }, 2400); return () => clearTimeout(t) }
  }, [view])

  // the whole tree shows by default; "Focus the live flow" hides explorations
  // so only the chosen spine remains.
  const visNodes = focusLive
    ? nodes.filter(n => n.state === 'live' || n.state === 'root')
    : nodes

  /* ----- dimming sets for contenders / export ----- */
  let dimSet: Set<string> | null = null
  if (mode === 'contenders') {
    const keep = new Set<string>(livePath)
    nodes.forEach(n => { if (n.pinned) keep.add(n.id) })
    dimSet = new Set(nodes.filter(n => !keep.has(n.id)).map(n => n.id))
  } else if (focusId && byId[focusId]) {
    // in focus: keep the lineage (ancestors + everything grown from here) lit
    const keep = new Set<string>()
    buildPath(byId, focusId).forEach(n => keep.add(n.id))
    const stack = [focusId]
    while (stack.length) {
      const cur = stack.pop()!
      nodes.forEach(n => { if (n.parent === cur && !keep.has(n.id)) { keep.add(n.id); stack.push(n.id) } })
    }
    dimSet = new Set(nodes.filter(n => !keep.has(n.id)).map(n => n.id))
  }

  /* ----- zoom-to-fit camera: frame all visible screens with a smooth, eased move ----- */
  const fitView = () => {
    const list = visNodes
    const S = stageRect()
    if (!list.length || !S.w) return
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    list.forEach(n => { const p = posOf(n); minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x + L.NODE_W); maxY = Math.max(maxY, p.y + L.NODE_H) })
    const padX = 96, padTop = 72, padBot = 104        // breathing room + space for captions/chrome
    const bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY)
    const z = Math.max(0.3, Math.min(1.05, Math.min((S.w - padX * 2) / bw, (S.h - padTop - padBot) / bh)))
    const panX = (S.w - bw * z) / 2 - minX * z
    const panY = padTop + (S.h - padTop - padBot - bh * z) / 2 - minY * z
    setAnimating(true)
    setZoom(+z.toFixed(3)); setPan({ x: Math.round(panX), y: Math.round(panY) })
    window.setTimeout(() => setAnimating(false), 480)
  }
  // run a requested fit after the layout has settled for the new node set
  uE(() => { if (fitReq) fitView() }, [fitReq])  // eslint-disable-line react-hooks/exhaustive-deps

  /* ----- focus camera: glide in close on one screen, refine bar docks ----- */
  const focusCam = (id: string) => {
    const n = byId[id]; if (!n) return
    const S = stageRect()
    if (!S.w) return
    const p = posOf(n)
    const z = Math.min(3.2, Math.max(1.2, (S.h * 0.50) / L.NODE_H))
    setAnimating(true)
    setZoom(+z.toFixed(3))
    setPan({
      x: Math.round(S.w / 2 - (p.x + L.NODE_W / 2) * z),
      y: Math.round(S.h * 0.38 - (p.y + L.NODE_H / 2) * z),
    })
    window.setTimeout(() => setAnimating(false), 480)
  }
  // after a grow, frame what was made: one child → focus follows it (chained
  // refinement); several options → zoom out to frame them all, pick one next.
  uE(() => {
    const pf = pendingFocus.current
    if (!pf || !pf.length) return
    pendingFocus.current = null
    if (pf.length === 1) {
      setSelectedId(pf[0]); setFocusId(pf[0]); focusCam(pf[0])
      return
    }
    setFocusId(null); setSelectedId(null)
    const list = pf.map(id => byId[id]).filter(Boolean)
    if (!list.length) return
    const S = stageRect()
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    list.forEach(n => { const p = posOf(n); minX = Math.min(minX, p.x); minY = Math.min(minY, p.y); maxX = Math.max(maxX, p.x + L.NODE_W); maxY = Math.max(maxY, p.y + L.NODE_H) })
    const pad = 170
    const bw = maxX - minX + pad * 2, bh = maxY - minY + pad * 2
    const z = Math.max(0.3, Math.min(1.5, Math.min(S.w / bw, S.h / bh)))
    setAnimating(true)
    setZoom(+z.toFixed(3))
    setPan({
      x: Math.round((S.w - (maxX - minX) * z) / 2 - minX * z),
      y: Math.round((S.h - (maxY - minY) * z) / 2 - minY * z),
    })
    window.setTimeout(() => setAnimating(false), 480)
  }, [nodes])  // eslint-disable-line react-hooks/exhaustive-deps

  /* ----- design direction is committed in v3 — no switcher ----- */

  /* ----- Esc exits focus and reframes the whole board ----- */
  uE(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setFocusId(null); setSelectedId(null); setDetailOpen(false); setCtx(null)
      setFitReq(x => x + 1)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])
  // frame the board whenever we enter the canvas (open / generate / scene jump)
  uE(() => { if (view === 'canvas') { const t = setTimeout(() => setFitReq(x => x + 1), 90); return () => clearTimeout(t) } }, [view])  // eslint-disable-line react-hooks/exhaustive-deps

  /* ----- pan / zoom ----- */
  const panState = uR<{ sx: number; sy: number; px: number; py: number } | null>(null)
  const onStageDown = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement
    if (t.closest('.node-free') || t.closest('.refinebar') || t.closest('.ctxmenu')) return
    panState.current = { sx: e.clientX, sy: e.clientY, px: pan.x, py: pan.y }
    // empty click: exit focus quietly (no camera move), deselect
    setSelectedId(null); setFocusId(null); setDetailOpen(false); setCtx(null)
  }
  uE(() => {
    const mv = (e: MouseEvent) => {
      // dragging a screen (and its sub-branch) takes priority over panning
      const d = dragRef.current
      if (d) {
        const dx = (e.clientX - d.sx) / zoom, dy = (e.clientY - d.sy) / zoom
        if (Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 3) d.moved = true
        setDrag(prev => {
          const next = { ...prev }
          d.ids.forEach(id => { next[id] = { x: d.origins[id].x + dx, y: d.origins[id].y + dy } })
          return next
        })
        return
      }
      if (!panState.current) return
      const p = panState.current; setPan({ x: p.px + (e.clientX - p.sx), y: p.py + (e.clientY - p.sy) })
    }
    const up = () => {
      justDragged.current = !!(dragRef.current && dragRef.current.moved)
      panState.current = null; dragRef.current = null
    }
    window.addEventListener('mousemove', mv); window.addEventListener('mouseup', up)
    return () => { window.removeEventListener('mousemove', mv); window.removeEventListener('mouseup', up) }
  }, [pan, zoom])
  const onWheel = (e: React.WheelEvent) => {
    if (!e.ctrlKey && Math.abs(e.deltaY) < 2) return
    setZoom(z => Math.min(1.6, Math.max(0.3, +(z - e.deltaY * 0.0012).toFixed(3))))
  }

  /* ----- actions ----- */
  // clicking a screen focuses it: camera glides in, the refine bar docks.
  const selectNode = (id: string) => {
    if (justDragged.current) { justDragged.current = false; return }
    setSelectedId(id); setFocusId(id); focusCam(id)
  }
  const markNew = (id: string) => { setNewIds(ids => [...ids, id]); setTimeout(() => setNewIds(ids => ids.filter(x => x !== id)), 700) }

  const rid = (p: string) => p + Math.random().toString(36).slice(2, 6)
  const titlecase = (t: string) => t.replace(/(^|\s)\S/g, c => c.toUpperCase()).slice(0, 22)

  // start dragging a screen — moves the node and everything grown from it, so
  // a branch stays coherent while you reposition it.
  const startNodeDrag = (id: string, e: React.MouseEvent) => {
    if (e.button !== 0) return
    e.stopPropagation()
    // carry the grabbed screen + its explorations (not the live-flow continuation)
    const ids = [id]
    for (let i = 0; i < ids.length; i++) nodes.forEach(n => { if (n.parent === ids[i] && n.state === 'explored' && !ids.includes(n.id)) ids.push(n.id) })
    const origins: Record<string, { x: number; y: number }> = {}
    ids.forEach(k => { origins[k] = posOf(byId[k]) })
    dragRef.current = { ids, origins, sx: e.clientX, sy: e.clientY, moved: false }
  }

  // turn a free-text description into a sensible screen kind (mockup heuristic)
  const kindFromText = (t: string): ScreenKind => {
    const s = t.toLowerCase()
    if (/sign|log ?in|account|register|get started/.test(s)) return 'welcomecta'
    if (/pric|plan|tier|subscri/.test(s)) return 'goals'
    if (/feature|how|works|benefit|step/.test(s)) return 'breathing'
    if (/quest|goal|prefer|personal|pick|choose|select/.test(s)) return 'chips'
    if (/quote|review|testimon|social|proof|trust|member/.test(s)) return 'voice2'
    if (/list|checklist|task/.test(s)) return 'list'
    if (/welcome|hero|landing|home|intro|splash/.test(s)) return 'welcome'
    return 'welcome'
  }
  const KIND_LABEL: Record<string, string> = {
    welcome: 'Welcome', welcomecta: 'Sign up', chips: 'Question step', breathing: 'Feature list',
    goals: 'Pricing', list: 'Checklist', voice2: 'Quote', illus: 'Visual hero', carousel: 'Statement', voice: 'Social proof',
  }

  // DEFINE a fresh (blank) flow step in place — one version, no branching. The
  // step had no content to lose, so this isn't an overwrite. Afterwards it's a
  // normal screen you can branch to extend.
  const defineScreen = (id: string, text: string, opts: GrowOpts) => {
    const p = byId[id]; if (!p) return
    const t = (text || '').trim()
    const kind = (opts.kind as ScreenKind) || kindFromText(t)
    const title = t ? titlecase(t) : (KIND_LABEL[kind] || 'New screen')
    setNodes(ns => ns.map(n => n.id === id ? {
      ...n, fresh: false, kind, title,
      v: vary(kind, 2, Math.round(p.x)),
      font: opts.font || null, palette: opts.palette || null,
      prompt: t || ('a ' + (KIND_LABEL[kind] || kind).toLowerCase() + ' screen'),
      why: 'A new step in the live flow.',
    } : n))
    setSelectedId(id)   // keep it selected — the composer flips to "extend" mode
  }

  // Reprompt a screen → spawn children that hang off it as a sub-branch. The
  // original is never touched. A font/palette tweak grows exactly ONE variant;
  // an open direction grows 2–3 distinct options to keep exploring. Each new
  // option can itself be reprompted — so the tree grows recursively.
  const grow = (parentId: string, text: string, opts?: GrowOpts) => {
    const p = byId[parentId]; if (!p) return
    opts = opts || {}
    // a fresh, undefined flow step: the first prompt CREATES it (one version),
    // it doesn't branch. After that it's a normal screen and branches as usual.
    if (p.fresh) { defineScreen(parentId, text, opts); return }
    const variant = !!(opts.font || opts.palette)
    const t = (text || '').trim()
    const n = variant ? 1 : (2 + (t.length % 2))          // a specific tweak = 1; an open prompt = 2–3
    const fam = FAMILY[p.kind] || [p.kind]
    const made: LoomNode[] = []
    for (let i = 0; i < n; i++) {
      const id = rid('fk')
      const kind = variant ? p.kind : fam[(i + 1) % fam.length]
      let title: string
      if (opts.font) title = 'Type · ' + (L.FONTS[opts.font] || {} as any).name
      else if (opts.palette) title = 'Palette · ' + (L.PALETTES[opts.palette] || {} as any).name
      else title = titlecase(t) + (n > 1 ? ' · ' + 'ABC'[i] : '')
      made.push({
        id, parent: parentId, cluster: null, x: 0, y: 0,   // position from the tree layout
        kind, state: 'explored', pinned: false,
        v: variant ? (p.v ? { ...p.v } : {}) : vary(kind, i + t.length, Math.round(p.x)),
        font: opts.font || (variant ? null : p.font) || null,
        palette: opts.palette || (variant ? null : p.palette) || null,
        title,
        label: (p.label ? p.label.split('.')[0] : 'fork') + '.' +
          (t.toLowerCase().replace(/[^a-z]+/g, '_').slice(0, 10) || opts.font || opts.palette || 'opt'),
        prompt: variant
          ? 'same screen — ' + (opts.font ? 'set in ' + L.FONTS[opts.font].name : L.PALETTES[opts.palette!].name + ' palette')
          : t || 'an alternative direction',
        why: variant
          ? 'Same layout — exploring the ' + (opts.font ? 'typeface' : 'color palette') + '.'
          : 'One of a few options for “' + (t || 'this screen') + '” — the original stays alive.',
      })
    }
    const ids = made.map(m => m.id)
    setNodes(ns => [...ns, ...made])
    setNewIds(prev => [...prev, ...ids])
    setTimeout(() => setNewIds(prev => prev.filter(x => !ids.includes(x))), 900)
    if (focusLive) setFocusLive(false)
    setDetailOpen(false)
    // the camera follows what was grown: one variant → focus chains onto it;
    // several options → zoom out to frame them so you can pick the next focus.
    pendingFocus.current = ids
  }

  // insert a NEW screen into the live flow right AFTER `afterId`: it joins the
  // spine as a new step, the following screen re-parents onto it, and the whole
  // flow reflows to make room. If afterId is the last step this just appends.
  const insertScreen = (afterId: string) => {
    const idx = livePath.indexOf(afterId)
    if (idx < 0) return
    const nextId = livePath[idx + 1] || null
    const id = rid('scr')
    const nn: LoomNode = {
      id, parent: afterId, x: 0, y: L.SPINE_Y, kind: 'welcomecta',
      cluster: null, state: 'live', isWinner: true, pinned: false, fresh: true,
      title: 'New screen', label: 'flow.new',
      prompt: 'a new step in the flow — describe what it should be',
      why: 'Inserted into the live flow.',
      v: { h: 'New screen', sub: 'Describe this step to create it.', eyebrow: 'NEW', btn: 'Continue' },
    }
    // re-parent the next step onto the new screen, then add it
    setNodes(ns => [...ns.map(n => n.id === nextId ? { ...n, parent: id } : n), nn])
    setLivePath(p => { const q = [...p]; q.splice(idx + 1, 0, id); return q })
    markNew(id); setDetailOpen(false)
    pendingFocus.current = [id]   // focus the fresh step — the bar opens in create mode
  }
  const addScreen = () => insertScreen(livePath[livePath.length - 1])  // append at the end

  const togglePin = (id: string) => setNodes(ns => ns.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n))
  const toggleLock = (id: string) => setNodes(ns => ns.map(n => n.id === id ? { ...n, locked: !n.locked } : n))

  // duplicate becomes a sibling exploration off the same parent (lands in the tree)
  const dupNode = (id: string) => {
    const o = byId[id]; if (!o) return
    const nid = rid('dup')
    const nn: LoomNode = { ...o, id: nid, parent: o.parent, isWinner: false, state: 'explored',
      x: 0, y: 0, title: o.title + ' copy', pinned: false, locked: false }
    setNodes(ns => [...ns, nn]); markNew(nid); selectNode(nid)
  }
  // deleting a branch removes everything grown from it, so no orphans are left
  const deleteNode = (id: string) => {
    const o = byId[id]; if (!o || o.locked || o.state === 'root' || o.state === 'live') return
    const doomed = new Set<string>([id])
    for (let pass = 0; pass < nodes.length; pass++) {
      let grew = false
      nodes.forEach(n => { if (n.parent && doomed.has(n.parent) && !doomed.has(n.id)) { doomed.add(n.id); grew = true } })
      if (!grew) break
    }
    setNodes(ns => ns.filter(n => !doomed.has(n.id)))
    if (selectedId && doomed.has(selectedId)) setSelectedId(null)
  }
  const openCtx = (id: string, x: number, y: number) => { setSelectedId(id); setCtx({ id, x, y }) }
  const ctxAction = (action: string, id: string) => {
    setCtx(null)
    if (action === 'reprompt') { selectNode(id) }
    else if (action === 'duplicate') dupNode(id)
    else if (action === 'pin') togglePin(id)
    else if (action === 'lock') toggleLock(id)
    else if (action === 'open') { selectNode(id); setDetailOpen(true) }
    else if (action === 'delete') deleteNode(id)
  }

  /* ----- scene jump ----- */
  const jumpTo = (s: string) => {
    setSceneOpen(false)
    setDetailOpen(false); setMode('normal'); setFocusLive(false)
    if (s === 'seed') { setView('seed'); setSelectedId(null) }
    else if (s === 'gen') { setView('gen') }
    else if (s === 'canvas') { setView('canvas'); setSelectedId(null) }
    else if (s === 'detail') { setView('canvas'); selectNode('b'); setDetailOpen(true) }
    else if (s === 'fork') { setView('canvas'); selectNode('b') }
    else if (s === 'contenders') { setView('canvas'); setMode('contenders') }
    else if (s === 'prune') { setView('canvas'); setFocusLive(true) }
  }

  /* ----- breadcrumb: the lineage of the SELECTED screen (clickable); when
     nothing is selected it's just a quiet summary of the live flow ----- */
  const crumbs = sel ? buildPath(byId, sel.id).map(n => ({ id: n.id, label: n.id === 'r' ? 'Seed' : n.title })) : []
  const liveCount = livePath.filter(id => id !== 'r').length

  const readonly = false

  return (
    <div className="app">
      {/* ============ PROJECTS HOME ============ */}
      {view === 'projects' && <ProjectsScreen projects={L.PROJECTS}
        onOpen={() => { setView('canvas'); setSelectedId(null); setFocusLive(false) }}
        onNew={() => setView('seed')} />}
      {/* ============ SEED ============ */}
      {view === 'seed' && <SeedScreen onPlant={() => setView('gen')} onHome={() => setView('projects')} />}
      {/* ============ GENERATING ============ */}
      {view === 'gen' && <GeneratingScreen onSkip={() => { setView('canvas'); setFocusLive(true) }} />}

      {/* ============ CANVAS ============ */}
      {view === 'canvas' && (
        <React.Fragment>
          <ToolRail tool={tool} setTool={setTool}
            readonly={readonly}
            onSeed={() => jumpTo('seed')}
            onPin={() => setMode(m => m === 'contenders' ? 'normal' : 'contenders')} />

          <TopBar crumbs={crumbs} liveCount={liveCount} onCrumb={selectNode} zoom={zoom} setZoom={setZoom} onHome={() => setView('projects')} onFit={() => setFitReq(x => x + 1)} />

          <div className="stage" ref={stageRef} onMouseDown={onStageDown} onWheel={onWheel}
            onContextMenu={(e) => { if (!(e.target as HTMLElement).closest('.node-free')) { e.preventDefault(); setCtx(null) } }}
            style={{ cursor: panState.current ? 'grabbing' : (tool === 'pan' ? 'grab' : 'default') }}>
            <div className="canvas-pan" style={{
              transform: `translate(${pan.x}px,${pan.y}px) scale(${zoom})`,
              transition: animating ? 'transform .46s cubic-bezier(.32,.72,0,1)' : 'none',
              '--inv': Math.max(0.2, 1 / zoom),
              '--zm': zoom,
            } as React.CSSProperties}>
              {/* explanatory: the first-draft flow lane + branch hint */}
              {byId.r && byId.b2a && (
                <div className="flow-lane" style={{
                  left: posOf(byId.r).x - 26, top: posOf(byId.r).y - 30,
                  width: (posOf(byId.b2a).x + L.NODE_W + 26) - (posOf(byId.r).x - 26), height: L.NODE_H + 60,
                }}>
                  <div className="flow-lane-lbl"><span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--live)' }} /> First draft · live flow</div>
                </div>
              )}
              {!focusLive && byId.r && (
                <div className="alt-hint" style={{ left: posOf(byId.r).x - 30, top: posOf(byId.r).y - 116 }}>
                  <span className="d" /> Click any screen to focus it — every prompt grows a new version beside the original. Nothing is overwritten.
                </div>
              )}
              <Edges nodes={visNodes.map(n => ({ ...n, ...posOf(n) }))} livePath={livePath}
                dimSet={dimSet} />
              {visNodes.map(n => (
                <NodeCard key={n.id} node={{ ...n, ...posOf(n) }} selected={selectedId === n.id}
                  dimmed={dimSet && dimSet.has(n.id)}
                  isNew={newIds.includes(n.id)}
                  live={n.state !== 'root' && livePath.includes(n.id)}
                  hovered={hoverId === n.id}
                  onHover={setHoverId}
                  onContext={openCtx}
                  onDragStart={startNodeDrag}
                  onSelect={selectNode} />
              ))}

              {/* a + on every link of the live flow (and the end) — insert a screen there */}
              {mode === 'normal' && !focusId && livePath.map((idA, i) => {
                const a = byId[idA]; if (!a) return null
                const idB = livePath[i + 1] || null
                const b = idB ? byId[idB] : null
                const ap = posOf(a)
                const append = !b
                const hx = b ? (ap.x + L.NODE_W + posOf(b).x) / 2 : ap.x + L.NODE_W + 44
                const hy = ap.y + L.NODE_H / 2
                return (
                  <button key={'ins-' + idA} className={'ins-handle' + (append ? ' is-append' : '')}
                    style={{ left: hx, top: hy }}
                    onMouseDown={e => e.stopPropagation()}
                    onClick={e => { e.stopPropagation(); insertScreen(idA) }}>
                    <Icon name="plus" size={15} stroke={2.4} />
                    <span className="ins-tip">{append ? 'Add a screen at the end' : 'Insert a screen here'}</span>
                  </button>
                )
              })}
            </div>

            {/* zoom back out while focused */}
            {focusId && (
              <button className="zoomout" onClick={() => { setFocusId(null); setSelectedId(null); setDetailOpen(false); setFitReq(x => x + 1) }}>
                <Icon name="fit" size={14} /> Back to board <span className="kbd">Esc</span>
              </button>
            )}

            {/* Figma-style edit toolbar while focused */}
            {focusId && sel && <FigmaToolbar />}

            {/* canvas-fixed chrome */}
            <Minimap nodes={visNodes.map(n => ({ ...n, ...posOf(n) }))} pan={pan} zoom={zoom} stage={stageSz} selectedId={selectedId} />

            {/* focus: one clean refine bar docked at the bottom of the stage */}
            {focusId && sel && !detailOpen && !ctx && sel.id !== 'r' && (
              <RefineBar node={sel}
                crumbs={buildPath(byId, sel.id).map(n => n.id === 'r' ? 'Seed' : n.title)}
                live={livePath.includes(sel.id)}
                create={!!sel.fresh}
                suggestions={sel.fresh ? NEW_CHIPS : CHIPS}
                onGrow={(t, opts) => grow(sel.id, t, opts)}
                onClose={() => { setFocusId(null); setSelectedId(null); setFitReq(x => x + 1) }} />
            )}

            {ctx && byId[ctx.id] && (
              <ContextMenu node={byId[ctx.id]} x={ctx.x} y={ctx.y}
                onAction={ctxAction} onClose={() => setCtx(null)} />
            )}

            {/* focus the live flow / show the whole tree */}
            {mode === 'normal' && (
              <button className={'prune-toggle' + (focusLive ? ' is-on' : '')} onClick={() => setFocusLive(f => !f)}>
                <Icon name={focusLive ? 'sparkle' : 'collapse'} size={14} /> {focusLive ? 'Show all branches' : 'Focus the live flow'}
              </button>
            )}

            {/* tidy up: clear manual drags, snap everything back to the auto-tree */}
            {mode === 'normal' && Object.keys(drag).length > 0 && (
              <button className="prune-toggle" style={{ left: 'auto', right: 200 }} onClick={() => { setDrag({}); setFitReq(x => x + 1) }}>
                <Icon name="collapse" size={14} /> Tidy up
              </button>
            )}

            {/* contenders banner */}
            {mode === 'contenders' && (
              <div className="mode-banner">
                <span><Icon name="pin" size={14} /> Contenders — pinned finalists and the live flow</span>
                <button onClick={() => setMode('normal')}>Exit</button>
              </div>
            )}
          </div>

          {/* right drawers / overlays */}
          {detailOpen && sel && (
            <DetailDrawer node={sel} onClose={() => setDetailOpen(false)}
              onFork={() => grow(sel.id, 'a calmer variation')}
              onReturn={() => { setLivePath(buildPath(byId, sel.id).map(n => n.id)); setDetailOpen(false) }}
              onPin={() => togglePin(sel.id)} />
          )}
        </React.Fragment>
      )}

      {/* scene jump (review tool) */}
      <div className="scenes">
        <button className="scenes-btn" onClick={() => setSceneOpen(o => !o)}>
          <Icon name="dotsv" size={16} /> {sceneOpen ? 'Close' : 'Screens'}
        </button>
        {sceneOpen && (
          <div className="scenes-menu">
            <button className="scene-add" onClick={() => { setSceneOpen(false); setView('canvas'); addScreen() }}>
              <Icon name="plus" size={14} /> New screen in the flow
            </button>
            <div className="scenes-h">Jump to a state</div>
            {SCENES.map(([id, label], i) => (
              <button key={id} className="scene-row" onClick={() => jumpTo(id)}>
                <span className="scene-no">{String(i + 1).padStart(2, '0')}</span>{label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------- Projects home */
function ProjectsScreen({ projects, onOpen, onNew }: { projects: Project[]; onOpen: (p?: Project) => void; onNew: () => void }) {
  return (
    <div className="proj-screen">
      <div className="proj-top">
        <div className="proj-brand"><LoomLogo size={22} /></div>
        <div className="proj-top-r">
          <button className="proj-ghost" onClick={onNew}>Import</button>
          <div className="proj-ava">A</div>
        </div>
      </div>
      <div className="proj-wrap">
        <div className="proj-head">
          <div>
            <h1 className="proj-h1">Your <i>boards</i><span className="dotred">.</span></h1>
            <p className="proj-sub">Pick up an exploration — or plant a new seed.</p>
          </div>
          <button className="proj-new" onClick={onNew}><Icon name="seed" size={16} /> New board</button>
        </div>
        <div className="proj-grid">
          <button className="proj-card proj-card-new" onClick={onNew}>
            <div className="pcn-plus"><Icon name="plus" size={22} /></div>
            <div className="pcn-t">Start a new board</div>
            <div className="pcn-s">Describe it — Loom drafts the first flow</div>
          </button>
          {projects.map(p => (
            <button key={p.id} className="proj-card" onClick={() => onOpen(p)}>
              <div className="pc-cover">
                <span className="pc-dots" />
                <div className="pc-stack">
                  <div className="pc-fr pc-back2"><WireScreen kind={p.preview[2]} w={132} h={84} v={{ acc: p.accent, hue: p.hue }} /></div>
                  <div className="pc-fr pc-back1"><WireScreen kind={p.preview[1]} w={132} h={84} v={{ acc: p.accent, hue: p.hue }} /></div>
                  <div className="pc-fr pc-front"><WireScreen kind={p.preview[0]} w={148} h={94} v={{ acc: p.accent, hue: p.hue }} /></div>
                </div>
                {p.tag && <span className="pc-tag">{p.tag}</span>}
              </div>
              <div className="pc-body">
                <div className="pc-name">{p.name} <span className="pc-sub">· {p.sub}</span></div>
                <div className="pc-meta">{p.meta}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------- Seed */
function SeedScreen({ onPlant, onHome }: { onPlant: () => void; onHome?: () => void }) {
  const [val, setVal] = uS('')
  const ex = 'marketing site + onboarding for a calm meditation app'
  return (
    <div className="seed-screen">
      <div className="seed-grid" />
      <button className="seed-mark" onClick={onHome}><LoomLogo size={22} /></button>
      {onHome && <button className="seed-back" onClick={onHome}><Icon name="arrowL" size={14} /> All boards</button>}
      <div className="seed-center">
        <div className="seed-rootnode"><span className="seed-pulse" /><Icon name="seed" size={26} style={{ color: 'var(--ink)' }} /></div>
        <div className="seed-h">Plant a seed.</div>
        <div className="seed-cap">Loom drafts your first flow — then you focus any screen and grow<br />new versions of it. Nothing is ever overwritten.</div>
        <div className="seed-box">
          <Icon name="seed" size={18} style={{ color: 'var(--muted)', flex: '0 0 auto' }} />
          <input className="seed-input" autoFocus value={val} onChange={e => setVal(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && onPlant()}
            placeholder="Describe what you want to design…" />
          <button className="seed-send" onClick={onPlant} aria-label="Plant"><Icon name="arrowR" size={17} stroke={2.2} /></button>
        </div>
        <div className="seed-chip" onClick={() => setVal(ex)}>{ex}</div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------- Generating */
function GeneratingScreen({ onSkip }: { onSkip: () => void }) {
  const steps = ['Landing', 'How it works', 'Personalize', 'Sign up']
  const linkColors = ['#F08A4C', '#F5688A', '#7E94F5', '#4763F0']
  return (
    <div className="seed-screen gen-screen" onClick={onSkip}>
      <div className="seed-grid" />
      <div className="seed-mark"><LoomLogo size={22} /></div>
      <div className="gen-center">
        <div className="gen-flow">
          <div className="gen-root"><div className="shimmer" /><span className="gen-root-lbl">seed</span></div>
          {steps.map((t, i) => (
            <React.Fragment key={t}>
              <span className="gen-link" style={{ background: linkColors[i], animationDelay: (0.3 + i * 0.42) + 's' }} />
              <div className="gen-child" style={{ animationDelay: (0.5 + i * 0.42) + 's' }}>
                <span className="gen-child-bars" aria-hidden="true"><i /><i /><i /></span>
                <div className="shimmer" /><span className="gen-child-lbl">{t}</span>
              </div>
            </React.Fragment>
          ))}
        </div>
        <div className="gen-status">
          <div className="gen-text"><span className="gen-spin" /> Drafting your first flow · 4 screens…</div>
          <div className="gen-bar"><span /></div>
        </div>
      </div>
    </div>
  )
}



/* expose */
Object.assign(window, { App });

/* deps from window */
const { React, LOOM, Icon, WireScreen } = window;
const { useState } = React;

/* Loom — overlays, drawers & interaction surfaces. */

/* a grow chip may be a plain string or a typed font/palette/kind reprompt */
interface GrowChip {
  label: string;
  font?: string;
  palette?: string;
  kind?: string;        // for a fresh screen: which kind of screen to create
}
interface GrowOpts { font?: string; palette?: string; kind?: string }

/* ----------------------------- Reprompt bar (click a screen) ---------
   A clean, minimal composer: reprompt the screen (copy / colours / layout)
   and Loom grows a new option. Keep exploring — nothing else in the way. */
interface ContinuePopProps {
  node: LoomNode | null;
  livePath: string[];
  suggestions?: (string | GrowChip)[];
  onGrow: (text: string, opts: GrowOpts) => void;
  style?: React.CSSProperties;
  flip?: boolean;
  create?: boolean;     // a fresh, undefined flow step: define it once, no restyle chips
}
function ContinuePop({ node, livePath, suggestions, onGrow, style, flip, create }: ContinuePopProps) {
  const [val, setVal] = useState('')
  const [gen, setGen] = useState(false)
  if (!node) return null
  const live = new Set(livePath).has(node.id)
  const grow = (text: string, opts?: GrowOpts) => {
    const t = (text || '').trim(); if (!t || gen) return
    setGen(true)
    setTimeout(() => { onGrow(t, opts || {}); setGen(false); setVal(''); }, 780)
  }
  // chips may be plain strings (copy / layout) or typed objects that fork the
  // SAME screen with a different font or palette.
  const sug: GrowChip[] = (suggestions || ['New colours', 'Bolder type', 'More visual']).map(
    s => typeof s === 'string' ? { label: s } : s)
  return (
    <div className={'reprompt' + (flip ? ' flip' : '')} style={style}
      onMouseDown={e => e.stopPropagation()}>
      <span className="rp-tail" />
      <div className="rp-cap">
        <span className={'rp-dot ' + (live ? 'live' : 'exp')} />
        {create ? <>Create this screen</> : <>Branch <b>{node.title}</b></>}
      </div>
      {gen ? (
        <div className="rp-gen"><span className="rp-spin" /> {create ? 'Creating…' : 'Branching…'}</div>
      ) : (
        <React.Fragment>
          <div className="rp-row">
            <input className="rp-input" autoFocus value={val}
              placeholder={create ? 'Describe this screen…' : 'Describe a new direction…'}
              onChange={e => setVal(e.target.value)} onKeyDown={e => e.key === 'Enter' && grow(val)} />
          </div>
          <button className="rp-go" onClick={e => { e.stopPropagation(); grow(val); }}>
            <Icon name="fork" size={13} /> {create ? 'Create screen' : 'Branch'}
          </button>
          <div className="rp-chips">
            <span className="rp-chips-lbl">{create ? 'or pick a type' : 'or try'}</span>
            {sug.map((s, i) => (
              <button key={i} className={'rp-chip' + (s.font ? ' rp-chip-font' : s.palette ? ' rp-chip-pal' : '')}
                onClick={e => { e.stopPropagation(); grow(s.label, { font: s.font, palette: s.palette, kind: s.kind }); }}>
                {s.palette && <span className="rp-sw" style={{ background: (LOOM.PALETTES[s.palette] || {} as any).acc }} />}
                {s.label}
              </button>
            ))}
          </div>
        </React.Fragment>
      )}
    </div>
  )
}

/* ----------------------------- Right-click context menu --------------- */
interface ContextMenuProps {
  node: LoomNode | null;
  x: number;
  y: number;
  onAction: (action: string, id: string) => void;
  onClose: () => void;
}
function ContextMenu({ node, x, y, onAction, onClose }: ContextMenuProps) {
  if (!node) return null
  const root = node.state === 'root'
  const items = [
    { id: 'reprompt', icon: 'seed', label: 'Branch…' },
    { id: 'duplicate', icon: 'copy', label: 'Duplicate' },
    { id: 'pin', icon: 'pin', label: node.pinned ? 'Unpin' : 'Pin as contender' },
    { id: 'lock', icon: node.locked ? 'unlock' : 'lock', label: node.locked ? 'Unlock' : 'Lock' },
    { id: 'open', icon: 'eye', label: 'Open screen' },
    { sep: true },
    { id: 'delete', icon: 'trash', label: 'Delete', danger: true, disabled: node.locked || root },
  ] as { id?: string; icon?: string; label?: string; sep?: boolean; danger?: boolean; disabled?: boolean }[]
  return (
    <React.Fragment>
      <div className="ctx-scrim" onMouseDown={onClose} onContextMenu={e => { e.preventDefault(); onClose(); }} />
      <div className="ctxmenu" style={{ left: x, top: y }} onMouseDown={e => e.stopPropagation()}>
        <div className="ctx-head">{node.title}</div>
        {items.map((it, i) => it.sep ? <div key={'s' + i} className="ctx-sep" /> : (
          <button key={it.id} className={'ctx-item' + (it.danger ? ' danger' : '')} disabled={it.disabled}
            onClick={() => { if (!it.disabled) onAction(it.id!, node.id); }}>
            <Icon name={it.icon!} size={14} /> {it.label}
          </button>
        ))}
      </div>
    </React.Fragment>
  )
}

/* ----------------------------------------------------- detail drawer */
interface DetailDrawerProps {
  node: LoomNode | null;
  onClose: () => void;
  onFork: () => void;
  onReturn: () => void;
  onPin: () => void;
}
function DetailDrawer({ node, onClose, onFork, onReturn, onPin }: DetailDrawerProps) {
  if (!node) return null
  const live = node.state === 'live'
  return (
    <div className="drawer">
      <div className="dw-head">
        <div>
          <div className="dw-kicker">{live ? 'Live flow' : 'Branch'}</div>
          <div className="dw-title">{node.title}</div>
        </div>
        <button className="icon-btn" onClick={onClose}><Icon name="close" size={16} /></button>
      </div>
      <div className="dw-screens">
        <div className="dw-screen">
          <WireScreen kind={node.kind} w={384} h={240} live={live} v={node.v} font={node.font} palette={node.palette} />
        </div>
      </div>
      <div className="dw-body">
        <div className="dw-section">
          <div className="dw-lbl">Prompt</div>
          <div className="dw-prompt">{node.prompt}</div>
        </div>
        <div className="dw-section dw-meta-row">
          <span className="tag"><span className={'dot ' + (live ? 'dot-live' : 'dot-exp')} />{live ? 'on the live flow' : 'abandoned, alive'}</span>
          {node.pinned && <span className="tag"><Icon name="pin" size={12} /> contender</span>}
        </div>
      </div>
      <div className="dw-actions">
        {!live && <button className="btn btn-pri" onClick={onReturn}><Icon name="ret" size={15} /> Make this the live flow</button>}
        <button className="btn" onClick={onFork}><Icon name="fork" size={15} /> Branch from here</button>
        <button className="btn" onClick={onPin}><Icon name="pin" size={15} /> {node.pinned ? 'Unpin' : 'Pin as contender'}</button>
      </div>
    </div>
  )
}



/* ----------------------------- Refine bar (focus a screen, iterate) ---
   Docked at the bottom of the stage while a screen is in focus. Shows the
   screen's lineage, takes a prompt, and grows the next version — the camera
   follows the new node so refinement chains v1 → v2 → v3 naturally. */
interface RefineBarProps {
  node: LoomNode;
  crumbs: string[];
  live: boolean;
  create?: boolean;
  suggestions?: (string | GrowChip)[];
  onGrow: (text: string, opts: GrowOpts) => void;
  onClose: () => void;
}
function RefineBar({ node, crumbs, live, create, suggestions, onGrow, onClose }: RefineBarProps) {
  const [val, setVal] = useState('')
  const [gen, setGen] = useState(false)
  // a new focus target resets the composer
  React.useEffect(() => { setVal(''); setGen(false) }, [node.id])
/* a small Loom (the noun) — horizontal threads being woven into a screen */
function WeavingLoom({ label }: { label: string }) {
  const [stage, setStage] = React.useState(0)
  const stages = ['Sketching the frame', 'Stitching the layout', 'Almost there']
  React.useEffect(() => {
    const a = setTimeout(() => setStage(1), 800)
    const b = setTimeout(() => setStage(2), 1700)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [])
  return (
    <div className="weave">
      <div className="weave-loom" aria-hidden="true">
        <span className="weave-warp" />
        {[0, 1, 2, 3, 4, 5].map(i => (
          <span key={i} className="weave-thread" style={{ animationDelay: (i * 90) + 'ms' }} />
        ))}
        <span className="weave-shuttle" />
      </div>
      <div className="weave-text">
        <span className="weave-stage">{stages[stage]}</span>
        <span className="weave-meta">{label}</span>
      </div>
    </div>
  )
}

  const go = (text: string, opts?: GrowOpts) => {
    const t = (text || '').trim()
    if (!t || gen) return
    setGen(true)
    setTimeout(() => { onGrow(t, opts || {}); setGen(false); setVal('') }, 2400)
  }
  const sug: GrowChip[] = (suggestions || []).map(s => typeof s === 'string' ? { label: s } : s)
  return (
    <div className="refinebar" onMouseDown={e => e.stopPropagation()}>
      {gen ? (
        <WeavingLoom label={create ? 'A new ' + node.title.toLowerCase() : 'New version of ' + node.title} />
      ) : (
        <React.Fragment>
          <div className="rb-row">
            <span className="rb-name"><span className={'rb-dot ' + (live ? 'live' : 'exp')} />{node.title}</span>
            <span className="rb-sep" />
            <input className="rb-input" autoFocus value={val}
              placeholder={create ? 'Describe this screen…' : 'Describe the next version…'}
              onChange={e => setVal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && go(val)} />
            <button className="rb-go" onClick={e => { e.stopPropagation(); go(val) }} title={create ? 'Create' : 'New version'}>
              <Icon name="arrowR" size={16} stroke={2.2} />
            </button>
            <button className="rb-close" onClick={onClose} title="Done (Esc)"><Icon name="close" size={14} /></button>
          </div>
          <div className="rb-chips">
            {sug.map((s, i) => (
              <button key={i} className={'rb-chip' + (s.font ? ' is-font' : s.palette ? ' is-pal' : '')}
                onClick={e => { e.stopPropagation(); go(s.label, { font: s.font, palette: s.palette, kind: s.kind }) }}>
                {s.palette && <span className="rb-sw" style={{ background: (LOOM.PALETTES[s.palette] || {} as any).acc }} />}
                {s.label}
              </button>
            ))}
          </div>
        </React.Fragment>
      )}
    </div>
  )
}

/* expose */
Object.assign(window, { ContinuePop, ContextMenu, DetailDrawer, RefineBar });

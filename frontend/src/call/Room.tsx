import { useEffect, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type FormEvent } from 'react'
import Activities, { Wheel } from './Activities'
import { animate } from './animate'
import Board from './Board'
import Devices from './Devices'
import Dice from './Dice'
import { snapshot } from './snapshot'
import { linkParts } from './text'
import { useTilt } from './useTilt'
import { useLevel } from './useLevel'
import { FILTERS, REACTIONS, useRoom, type Reaction } from './useRoom'

const ICONS = {
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  cam: 'M3 7h12v10H3zM15 10l6-3v10l-6-3',
  screen: 'M3 5h18v11H3zM8 20h8M12 16v4',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  leave: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
  smile: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M8 14a5 5 0 0 0 8 0M9 9v1M15 9v1',
  hand: 'M8 12V6a1.5 1.5 0 0 1 3 0v5V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7c-3 0-4-2-7-7 1-2 3-1 5 1',
  chat: 'M4 5h16v11H9l-5 4z',
  pin: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7',
  panel: 'M4 5h16v14H4zM15 5v14',
  stage: 'M9 7h6v10H9zM3 5l4 2v10l-4 2zM21 5l-4 2v10l4 2z',
  board: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  filter: 'M9 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10M15 10a5 5 0 1 0 0 10 5 5 0 0 0 0-10',
  snap: 'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7',
  dice: 'M5 5h14v14H5zM9 9h.01M15 15h.01M12 12h.01',
  wheel: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 3v9l6 6',
  poll: 'M6 20v-7M12 20V5M18 20v-10',
  full: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  pip: 'M3 5h18v14H3zM12 12h7v5h-7z',
  grid: 'M9 4v16M15 4v16M4 9h16M4 15h16',
}
const Icon = ({ name, slash }: { name: keyof typeof ICONS; slash?: boolean }) =>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name] + (slash ? 'M4 4l16 16' : '')} /></svg>

interface TileProps {
  id: string
  stream: MediaStream; label: string; mine?: boolean; off?: boolean; muted?: boolean; hand?: boolean; mirror?: boolean; net?: string
  pinned: boolean; onPin: () => void; reactions: Reaction[]; fx?: string; turn: number
}

function Video({ id, stream, label, mine, off, muted, hand, pinned, onPin, reactions, fx = 'none', turn, mirror, net }: TileProps) {
  const video = useRef<HTMLVideoElement>(null)
  const level = useLevel(stream)
  useEffect(() => { video.current!.srcObject = stream }, [stream])
  return (
    <figure ref={level} className={`tile fx-${fx} ${off ? 'is-off' : ''} ${pinned ? 'is-pinned' : ''} ${mirror ? 'is-mirrored' : ''}`} style={{ '--turn': turn, viewTransitionName: `tile-${id}` } as CSSProperties} {...useTilt()}>
      <video ref={video} autoPlay playsInline muted={mine} />
      {off && <b className="tile__initial" aria-hidden="true">{label[0].toUpperCase()}</b>}
      <figcaption>
        {muted ? <span className="tile__muted" role="img" aria-label="Muted"><Icon name="mic" slash /></span>
          : <span className="meter" aria-hidden="true"><i /><i /><i /></span>}
        {label}{mine && ' (you)'}
      </figcaption>
      {hand && <span className="tile__hand" role="img" aria-label="Hand raised">✋</span>}
      <button type="button" className="tile__pin" aria-pressed={pinned} aria-label={`${pinned ? 'Unpin' : 'Pin'} ${label}`} onClick={onPin}><Icon name="pin" /></button>
      {document.fullscreenEnabled && <button type="button" className="tile__pin tile__full" aria-label={`Full screen ${label}`} title="Full screen" onClick={(e) => { const tile = e.currentTarget.closest('figure')!; void (document.fullscreenElement ? document.exitFullscreen() : tile.requestFullscreen()).catch(() => {}) }}><Icon name="full" /></button>}
      {document.pictureInPictureEnabled && !off && <button type="button" className="tile__pin tile__pip" aria-label={`Float ${label} in a small window`} title="Picture in picture" onClick={() => void video.current!.requestPictureInPicture().catch(() => {})}><Icon name="pip" /></button>}
      {net && <span className={`tile__net is-${net}`} title="Connection to this person">{net} link</span>}
      {reactions.map((r) => <span key={r.key} className="float" style={{ left: `${20 + (r.key * 23) % 60}%` }}>{r.emoji}</span>)}
      {reactions.filter((r) => r.emoji === '🎉').map((r) => (
        <span key={`c${r.key}`} className="confetti" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
        </span>
      ))}
    </figure>
  )
}

function Tool({ icon, label, on, ...props }: { icon: keyof typeof ICONS; label: string; on?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className="tool" aria-pressed={on} {...props}><Icon name={icon} />{label}</button>
}

// Only http(s) addresses become links, so a message cannot smuggle in a script URL.
const linkify = (text: string) => linkParts(text).map((part, i) =>
  i % 2 ? <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a> : part)

const clock = (at: number) => new Date(at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

function Timer() {
  const [s, setS] = useState(0)
  useEffect(() => {
    const start = Date.now()
    const t = setInterval(() => setS(Math.floor((Date.now() - start) / 1000)), 1000)
    return () => clearInterval(t)
  }, [])
  const two = (n: number) => String(n).padStart(2, '0')
  return <time>{s >= 3600 && `${Math.floor(s / 3600)}:`}{two(Math.floor(s / 60) % 60)}:{two(s % 60)}</time>
}

export default function Room({ code, name, local, onLeave }: { code: string; name: string; local: MediaStream; onLeave: () => void }) {
  const has = (kind: string) => local.getTracks().some((t) => t.kind === kind)
  const [off, setOff] = useState<Record<string, boolean>>(() => Object.fromEntries(local.getTracks().map((t) => [t.kind, !t.enabled])))
  const [talking, setTalking] = useState(false)
  const [hand, setHand] = useState(false)
  const [sharingNow, setSharingNow] = useState(false)
  const [fx, setFx] = useState('none')
  const [stage, setStage] = useState(false)
  const [board, setBoard] = useState(false)
  const [pollForm, setPollForm] = useState(false)
  const grid = useRef<HTMLDivElement>(null)
  const me = { name, fx, hand, mic: has('audio') && (!off.audio || talking), cam: sharingNow || (has('video') && !off.video) }
  const { slow, canPrivate, undoStroke, quality, saver, toggleSaver, switchDevice, activity, act, picked, pick, strokes, draw, clearBoard, roll, rollDice, peers, info, reactions, react, messages, status, send, sharing, toggleShare } = useRoom(code, local, me)
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const [picking, setPicking] = useState(false)
  const [pinned, setPinned] = useState('')
  const [panelOpen, setPanelOpen] = useState(true)
  const [to, setTo] = useState('')
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(t)
  }, [copied])
  const [devices, setDevices] = useState(false)
  const [notice, setNotice] = useState('')
  const known = useRef(new Map<string, string>())
  const [mirror, setMirror] = useState(true)
  const [warned, setWarned] = useState(false)
  const missing = [!has('audio') && 'microphone', !has('video') && 'camera'].filter(Boolean).join(' or ')
  const [tab, setTab] = useState<'chat' | 'activities'>('chat')
  const chatOpen = panelOpen && tab === 'chat'
  const [seen, setSeen] = useState(0)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => { setSharingNow(sharing) }, [sharing])
  useEffect(() => {
    if (!chatOpen) return
    setSeen(messages.length)
    // Follow new messages only from near the bottom, so reading older ones is not interrupted.
    const el = list.current
    if (!el) return
    const newest = el.lastElementChild as HTMLElement | null
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < (newest?.offsetHeight ?? 0) + 120
    if (near || messages.at(-1)?.mine) el.scrollTo({ top: el.scrollHeight })
  }, [messages])
  useEffect(() => {
    if (!chatOpen) return
    setSeen(messages.length)
    list.current?.scrollTo({ top: list.current.scrollHeight })
  }, [chatOpen])
  const unread = chatOpen ? 0 : Math.max(0, messages.length - seen)
  const live = !!(activity.poll || activity.game || activity.timer)
  const acts = useRef<HTMLDivElement>(null)
  // Live cards sit at the top of the panel, so bring them into view when one appears.
  useEffect(() => { acts.current?.scrollTo({ top: 0, behavior: 'smooth' }) }, [!!activity.poll, !!activity.game, !!activity.timer, pollForm])
  const pin = pinned === 'me' || peers.some((p) => p.id === pinned) ? pinned : ''

  useEffect(() => {
    for (const [id, who] of known.current) if (!peers.some((p) => p.id === id)) { known.current.delete(id); setNotice(`${who} left`) }
    for (const { id } of peers) {
      const who = info[id]?.name
      if (who && !known.current.has(id)) { known.current.set(id, who); setNotice(`${who} joined`) }
    }
  }, [peers, info])
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(t)
  }, [notice])
  useEffect(() => { if (slow) setNotice('Too many messages. Wait a few seconds.') }, [slow])
  // Shows the number of messages that arrived while the tab was in the background.
  const [away, setAway] = useState(false)
  const read = useRef(0)
  useEffect(() => {
    const change = () => setAway(document.hidden)
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])
  useEffect(() => {
    if (!away) read.current = messages.length
    const fresh = messages.length - read.current
    if (fresh <= 0) return
    const title = document.title
    document.title = `(${fresh}) New message`
    return () => { document.title = title }
  }, [away, messages])
  const toggle = (kind: 'audio' | 'video') => {
    if (!has(kind)) return
    local.getTracks().filter((t) => t.kind === kind).forEach((t) => { t.enabled = !!off[kind] })
    setOff({ ...off, [kind]: !off[kind] })
  }
  // Push to talk: while muted, hold Space. Other controls keep their normal Space behaviour.
  useEffect(() => {
    if (!off.audio) return
    const set = (on: boolean) => { local.getAudioTracks().forEach((t) => { t.enabled = on }); setTalking(on) }
    const key = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || (e.target as HTMLElement).closest('input,select,textarea,summary,a,button:not([data-ptt])')) return
      e.preventDefault()
      if (!e.repeat) set(e.type === 'keydown')
    }
    const stop = () => set(false)
    window.addEventListener('keydown', key)
    window.addEventListener('keyup', key)
    window.addEventListener('blur', stop)
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('keyup', key); window.removeEventListener('blur', stop); setTalking(false) }
  }, [off.audio, local])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('input,select')) return
      const key = e.key.toLowerCase()
      if (key === 'm') toggle('audio')
      else if (key === 'v') toggle('video')
      else if (key === 'h') setHand((h) => !h)
      else if (key === 'escape') setPicking(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // If the chosen person leaves, sending stops. It must not fall back to everyone.
  const gone = !!to && (!canPrivate || !peers.some((p) => p.id === to))
  const nameOf = (id: string) => (id === 'me' ? name : info[id]?.name || 'Guest')
  // Each tile's distance from the middle, which the 3D stage turns into an angle.
  const turn = (i: number) => i - (Math.max(2, peers.length + 1) - 1) / 2
  // The reaction tells everyone a picture was taken.
  const snap = () => { snapshot(grid.current!, code); react('📸') }
  const submit = (e: FormEvent) => { e.preventDefault(); if (gone || status) return; if (text.trim()) send(text.trim(), name, to); setText('') }
  const copy = () => navigator.clipboard.writeText(window.location.href).then(() => setCopied(true), () => {})
  const saveChat = () => {
    const lines = messages.map((m) => `${m.at ? `[${clock(m.at)}] ` : ''}${m.sender}${m.to ? ' (private)' : ''}: ${m.data}`).join('\n')
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([lines], { type: 'text/plain' })), download: 'mytime-chat.txt' })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }
  const state = (p: { mic?: boolean; cam?: boolean; hand?: boolean }) =>
    [p.mic === false && 'muted', p.cam === false && 'camera off', p.hand && 'hand raised'].filter(Boolean).join(', ')
  const tile = (id: string) => ({
    id, pinned: pin === id, onPin: () => animate(() => setPinned(pin === id ? '' : id)), reactions: reactions.filter((r) => r.from === id),
  })

  return (
    <div className={`room ${panelOpen ? '' : 'room--wide'}`}>
      <div className="room__main">
        <p className="room__status"><span role="status">{status || `Room ${code} · ${peers.length + 1} here`}</span> · <Timer /></p>
        <p className="toast" role="status">{notice}</p>
        {missing && !warned && (
          <p className="warning" role="alert">No {missing} access. Allow it in your browser and join again. <button type="button" onClick={() => setWarned(true)}>Dismiss</button></p>
        )}
        {picked && <Wheel key={picked.key} names={[name, ...peers.map((p) => nameOf(p.id))]} winner={nameOf(picked.id)} />}
        {board && <Board strokes={strokes} onStroke={draw} onClear={clearBoard} onUndo={undoStroke} />}
        {roll && <Dice key={roll.key} value={roll.value} name={nameOf(roll.from)} />}
        <div ref={grid} className={`room__grid ${pin ? 'has-pin' : ''} ${board ? 'is-strip' : stage && !pin ? 'is-stage' : ''}`}>
          <Video stream={local} label={name} mine mirror={mirror} off={!me.cam} muted={!me.mic} hand={hand} fx={fx} turn={turn(0)} {...tile('me')} />
          {peers.map((p, i) => <Video key={p.id} net={quality[p.id]} stream={p.stream} label={info[p.id]?.name || `Guest ${i + 1}`} off={info[p.id]?.cam === false} muted={info[p.id]?.mic === false} hand={info[p.id]?.hand} fx={info[p.id]?.fx} turn={turn(i + 1)} {...tile(p.id)} />)}
          {!peers.length && (
            <div className="tile tile--invite" style={{ '--turn': turn(1) } as CSSProperties}>
              <h2>Waiting for others<span className="dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></h2>
              <p>Send the link to bring people into this room.</p>
              <button className="btn" onClick={copy}>{copied ? 'Link copied' : 'Copy invite link'}</button>
              {!!navigator.share && <button type="button" className="chip" onClick={() => void navigator.share({ title: 'Join my MyTime call', url: window.location.href }).catch(() => {})}>Share link</button>}
            </div>
          )}
        </div>
        <div className="room__dock">
          {picking && (
            <div className="reactions" role="group" aria-label="Reactions">
              {REACTIONS.map((r) => <button key={r} onClick={() => react(r)} aria-label={`React ${r}`}>{r}</button>)}
            </div>
          )}
          <div className="room__bar">
            <button onClick={() => toggle('audio')} disabled={!has('audio')} data-ptt title="M, or hold Space to talk while muted" className={off.audio && !talking ? 'is-off' : ''}><Icon name="mic" slash={off.audio} /><span>{off.audio ? 'Unmute' : 'Mute'}</span></button>
            <button onClick={() => toggle('video')} disabled={!has('video')} title="V" className={off.video ? 'is-off' : ''}><Icon name="cam" slash={off.video} /><span>{off.video ? 'Camera on' : 'Camera off'}</span></button>
            {!!navigator.mediaDevices?.getDisplayMedia && <button onClick={toggleShare} className={sharing ? 'is-on' : ''}><Icon name="screen" /><span>{sharing ? 'Stop sharing' : 'Share screen'}</span></button>}
            <button className="is-icon" onClick={() => setPicking(!picking)} aria-expanded={picking} aria-label="Reactions" title="Reactions"><Icon name="smile" /></button>
            <button className={`is-icon ${hand ? 'is-off' : ''}`} onClick={() => setHand(!hand)} aria-pressed={hand} aria-label="Raise hand" title="Raise hand (H)"><Icon name="hand" /></button>
            <button className="is-icon" onClick={() => setPanelOpen(!panelOpen)} aria-expanded={panelOpen} aria-label={unread ? `Side panel, ${unread} unread` : 'Side panel'} title="Side panel"><Icon name="panel" />{!panelOpen && unread > 0 && <em key={unread}>{unread}</em>}</button>
            <button className="is-icon" onClick={copy} aria-label={copied ? 'Link copied' : 'Copy link'} title={copied ? 'Link copied' : 'Copy link'}><Icon name="link" /></button>
            <button className="is-leave" onClick={onLeave}><Icon name="leave" /><span>Leave</span></button>
          </div>
        </div>
      </div>
      <aside className="panel" aria-label="Chat and activities" hidden={!panelOpen}>
        <div className="tabs">
          <button aria-pressed={tab === 'chat'} onClick={() => setTab('chat')}><Icon name="chat" />Chat{unread > 0 && <em key={unread}>{unread}</em>}</button>
          <button aria-pressed={tab === 'activities'} onClick={() => setTab('activities')}><Icon name="grid" />Activities{live && <i role="img" aria-label="Something is running" />}</button>
          <span className="tabs__slider" style={{ translate: tab === 'chat' ? '0' : '100%' }} />
        </div>
        <div ref={acts} className="panel__body acts" hidden={tab !== 'activities'}>
          <details className="people">
            <summary>People ({peers.length + 1})</summary>
            <ul>
              <li><span>{name} (you)</span><small>{state(me)}</small></li>
              {peers.map((p) => <li key={p.id}><span>{nameOf(p.id)}</span><small>{state(info[p.id] ?? {})}</small></li>)}
            </ul>
          </details>
          <details className="people">
            <summary>Keyboard shortcuts</summary>
            <ul>
              {[['M', 'Mute or unmute'], ['V', 'Camera on or off'], ['H', 'Raise or lower hand'], ['Space', 'Hold to talk while muted'], ['Esc', 'Close reactions']].map(([key, what]) => <li key={key}><span>{what}</span><kbd>{key}</kbd></li>)}
            </ul>
          </details>
          <div className="tools">
            <Tool icon="board" label="Whiteboard" on={board} onClick={() => animate(() => setBoard(!board))} />
            <Tool icon="stage" label="3D stage" title="3D stage" on={stage} onClick={() => animate(() => setStage(!stage))} />
            <Tool icon="filter" label={`Filter: ${fx}`} onClick={() => setFx(FILTERS[(FILTERS.indexOf(fx) + 1) % FILTERS.length])} />
            <Tool icon="snap" label="Snapshot" onClick={snap} />
            <Tool icon="dice" label="Roll dice" onClick={rollDice} />
            <Tool icon="wheel" label="Pick someone" onClick={pick} />
            <Tool icon="poll" label="Poll" on={pollForm || !!activity.poll} disabled={!!activity.poll} onClick={() => setPollForm(!pollForm)} />
            <Tool icon="grid" label="Tic-tac-toe" on={!!activity.game} onClick={() => act({ type: activity.game ? 'game-end' : 'game-start' })} />
            <Tool icon="screen" label="Data saver" on={saver} onClick={toggleSaver} />
            <Tool icon="mic" label="Devices" on={devices} onClick={() => setDevices(!devices)} />
            <Tool icon="cam" label="Mirror me" on={mirror} onClick={() => setMirror(!mirror)} />
          </div>
          {devices && <Devices local={local} onPick={switchDevice} />}
          <Activities activity={activity} act={act} nameOf={nameOf} pollForm={pollForm} closeForm={() => setPollForm(false)} />
        </div>
        <div className="panel__body chat" hidden={tab !== 'chat'}>
        <ul aria-live="polite" ref={list}>
          {!messages.length && <li className="chat__empty">No messages yet. Say hello.</li>}
          {messages.map((m, i) => <li key={i} className={m.mine ? 'is-mine' : ''}><b>{m.sender}{m.to && ` → ${m.mine ? nameOf(m.to) : 'you'} (private)`}{m.at && <time> · {clock(m.at)}</time>}</b><p>{linkify(m.data)}</p></li>)}
        </ul>
        {messages.length > 0 && <button type="button" className="chip chat__save" onClick={saveChat}>Save chat</button>}
        {((canPrivate && peers.length > 0) || to) && (
          <label className="chat__to">To
            <select value={to} onChange={(e) => setTo(e.target.value)}>
              <option value="">Everyone</option>
              {gone && <option value={to}>Person who left</option>}
              {peers.map((p) => <option key={p.id} value={p.id}>{nameOf(p.id)} (private)</option>)}
            </select>
          </label>
        )}
        <form onSubmit={submit}>
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Message" aria-label="Message" />
          <button disabled={gone || !!status}>Send</button>
        </form>
        </div>
      </aside>
    </div>
  )
}

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import Activities, { Wheel } from './Activities'
import { animate } from './animate'
import Board from './Board'
import Dice from './Dice'
import { snapshot } from './snapshot'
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
}
const Icon = ({ name, slash }: { name: keyof typeof ICONS; slash?: boolean }) =>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name] + (slash ? 'M4 4l16 16' : '')} /></svg>

interface TileProps {
  id: string
  stream: MediaStream; label: string; mine?: boolean; off?: boolean; muted?: boolean; hand?: boolean
  pinned: boolean; onPin: () => void; reactions: Reaction[]; fx?: string; turn: number
}

function Video({ id, stream, label, mine, off, muted, hand, pinned, onPin, reactions, fx = 'none', turn }: TileProps) {
  const video = useRef<HTMLVideoElement>(null)
  const level = useLevel(stream)
  useEffect(() => { video.current!.srcObject = stream }, [stream])
  return (
    <figure ref={level} className={`tile fx-${fx} ${off ? 'is-off' : ''} ${pinned ? 'is-pinned' : ''}`} style={{ '--turn': turn, viewTransitionName: `tile-${id}` } as CSSProperties} {...useTilt()}>
      <video ref={video} autoPlay playsInline muted={mine} />
      {off && <b className="tile__initial" aria-hidden="true">{label[0].toUpperCase()}</b>}
      <figcaption>
        {muted ? <span className="tile__muted" role="img" aria-label="Muted"><Icon name="mic" slash /></span>
          : <span className="meter" aria-hidden="true"><i /><i /><i /></span>}
        {label}{mine && ' (you)'}
      </figcaption>
      {hand && <span className="tile__hand" role="img" aria-label="Hand raised">✋</span>}
      <button type="button" className="tile__pin" aria-pressed={pinned} aria-label={`${pinned ? 'Unpin' : 'Pin'} ${label}`} onClick={onPin}><Icon name="pin" /></button>
      {reactions.map((r) => <span key={r.key} className="float" style={{ left: `${20 + (r.key * 23) % 60}%` }}>{r.emoji}</span>)}
      {reactions.filter((r) => r.emoji === '🎉').map((r) => (
        <span key={`c${r.key}`} className="confetti" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}
        </span>
      ))}
    </figure>
  )
}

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
  const [off, setOff] = useState<Record<string, boolean>>({})
  const [hand, setHand] = useState(false)
  const [sharingNow, setSharingNow] = useState(false)
  const [fx, setFx] = useState('none')
  const [stage, setStage] = useState(false)
  const [board, setBoard] = useState(false)
  const [pollForm, setPollForm] = useState(false)
  const grid = useRef<HTMLDivElement>(null)
  const me = { name, fx, hand, mic: has('audio') && !off.audio, cam: sharingNow || (has('video') && !off.video) }
  const { activity, act, picked, pick, strokes, draw, clearBoard, roll, rollDice, peers, info, reactions, react, messages, status, send, sharing, toggleShare } = useRoom(code, local, me)
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const [picking, setPicking] = useState(false)
  const [pinned, setPinned] = useState('')
  const [chatOpen, setChatOpen] = useState(true)
  const [seen, setSeen] = useState(0)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => { setSharingNow(sharing) }, [sharing])
  useEffect(() => {
    if (!chatOpen) return
    setSeen(messages.length)
    list.current?.scrollTo({ top: list.current.scrollHeight })
  }, [messages, chatOpen])
  const unread = chatOpen ? 0 : Math.max(0, messages.length - seen)
  const pin = pinned === 'me' || peers.some((p) => p.id === pinned) ? pinned : ''

  const toggle = (kind: 'audio' | 'video') => {
    if (!has(kind)) return
    local.getTracks().filter((t) => t.kind === kind).forEach((t) => { t.enabled = !!off[kind] })
    setOff({ ...off, [kind]: !off[kind] })
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('input')) return
      const key = e.key.toLowerCase()
      if (key === 'm') toggle('audio')
      else if (key === 'v') toggle('video')
      else if (key === 'h') setHand((h) => !h)
      else if (key === 'escape') setPicking(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const nameOf = (id: string) => (id === 'me' ? name : info[id]?.name || 'Guest')
  // Each tile's distance from the middle, which the 3D stage turns into an angle.
  const turn = (i: number) => i - (Math.max(2, peers.length + 1) - 1) / 2
  // The reaction tells everyone a picture was taken.
  const snap = () => { snapshot(grid.current!, code); react('📸') }
  const submit = (e: FormEvent) => { e.preventDefault(); if (text.trim()) send(text.trim(), name); setText('') }
  const copy = () => navigator.clipboard.writeText(window.location.href).then(() => setCopied(true), () => {})
  const tile = (id: string) => ({
    id, pinned: pin === id, onPin: () => animate(() => setPinned(pin === id ? '' : id)), reactions: reactions.filter((r) => r.from === id),
  })

  return (
    <div className={`room ${chatOpen ? '' : 'room--wide'}`}>
      <div className="room__main">
        <p className="room__status"><span role="status">{status || `Room ${code} · ${peers.length + 1} here`}</span> · <Timer /></p>
        <div className="room__tools">
          <button className="chip stage-toggle" aria-pressed={stage} onClick={() => animate(() => setStage(!stage))}>3D stage</button>
          <button className="chip" aria-pressed={board} onClick={() => animate(() => setBoard(!board))}>Whiteboard</button>
          <button className="chip" onClick={rollDice}>Roll dice</button>
          <button className="chip" onClick={pick}>Pick someone</button>
          <button className="chip" aria-pressed={pollForm || !!activity.poll} disabled={!!activity.poll} onClick={() => setPollForm(!pollForm)}>Poll</button>
          <button className="chip" aria-pressed={!!activity.game} onClick={() => act({ type: activity.game ? 'game-end' : 'game-start' })}>Tic-tac-toe</button>
          <button className="chip" onClick={() => setFx(FILTERS[(FILTERS.indexOf(fx) + 1) % FILTERS.length])}>Filter: {fx}</button>
          <button className="chip" onClick={snap}>Snapshot</button>
        </div>
        <Activities activity={activity} act={act} nameOf={nameOf} pollForm={pollForm} closeForm={() => setPollForm(false)} />
        {picked && <Wheel key={picked.key} names={[name, ...peers.map((p) => nameOf(p.id))]} winner={nameOf(picked.id)} />}
        {board && <Board strokes={strokes} onStroke={draw} onClear={clearBoard} />}
        {roll && <Dice key={roll.key} value={roll.value} name={nameOf(roll.from)} />}
        <div ref={grid} className={`room__grid ${pin ? 'has-pin' : ''} ${board ? 'is-strip' : stage && !pin ? 'is-stage' : ''}`}>
          <Video stream={local} label={name} mine off={!me.cam} muted={!me.mic} hand={hand} fx={fx} turn={turn(0)} {...tile('me')} />
          {peers.map((p, i) => <Video key={p.id} stream={p.stream} label={info[p.id]?.name || `Guest ${i + 1}`} off={info[p.id]?.cam === false} muted={info[p.id]?.mic === false} hand={info[p.id]?.hand} fx={info[p.id]?.fx} turn={turn(i + 1)} {...tile(p.id)} />)}
          {!peers.length && (
            <div className="tile tile--invite" style={{ '--turn': turn(1) } as CSSProperties}>
              <h2>Waiting for others<span className="dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></h2>
              <p>Send the link to bring people into this room.</p>
              <button className="btn" onClick={copy}>{copied ? 'Link copied' : 'Copy invite link'}</button>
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
            <button onClick={() => toggle('audio')} disabled={!has('audio')} title="M" className={off.audio ? 'is-off' : ''}><Icon name="mic" slash={off.audio} /><span>{off.audio ? 'Unmute' : 'Mute'}</span></button>
            <button onClick={() => toggle('video')} disabled={!has('video')} title="V" className={off.video ? 'is-off' : ''}><Icon name="cam" slash={off.video} /><span>{off.video ? 'Camera on' : 'Camera off'}</span></button>
            <button onClick={toggleShare} className={sharing ? 'is-on' : ''}><Icon name="screen" /><span>{sharing ? 'Stop sharing' : 'Share screen'}</span></button>
            <button className="is-icon" onClick={() => setPicking(!picking)} aria-expanded={picking} aria-label="Reactions" title="Reactions"><Icon name="smile" /></button>
            <button className={`is-icon ${hand ? 'is-off' : ''}`} onClick={() => setHand(!hand)} aria-pressed={hand} aria-label="Raise hand" title="Raise hand (H)"><Icon name="hand" /></button>
            <button className="is-icon" onClick={() => setChatOpen(!chatOpen)} aria-expanded={chatOpen} aria-label={unread ? `Chat, ${unread} unread` : 'Chat'} title="Chat"><Icon name="chat" />{unread > 0 && <em key={unread}>{unread}</em>}</button>
            <button className="is-icon" onClick={copy} aria-label={copied ? 'Link copied' : 'Copy link'} title={copied ? 'Link copied' : 'Copy link'}><Icon name="link" /></button>
            <button className="is-leave" onClick={onLeave}><Icon name="leave" /><span>Leave</span></button>
          </div>
        </div>
      </div>
      <aside className="chat" aria-label="Chat" hidden={!chatOpen}>
        <h2>Chat</h2>
        <ul aria-live="polite" ref={list}>
          {!messages.length && <li className="chat__empty">No messages yet. Say hello.</li>}
          {messages.map((m, i) => <li key={i} className={m.mine ? 'is-mine' : ''}><b>{m.sender}</b><p>{m.data}</p></li>)}
        </ul>
        <form onSubmit={submit}>
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Message" aria-label="Message" />
          <button>Send</button>
        </form>
      </aside>
    </div>
  )
}

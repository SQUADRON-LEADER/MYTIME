import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRoom } from './useRoom'

const ICONS = {
  mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  cam: 'M3 7h12v10H3zM15 10l6-3v10l-6-3',
  screen: 'M3 5h18v11H3zM8 20h8M12 16v4',
  link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
  leave: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
}
const Icon = ({ name, slash }: { name: keyof typeof ICONS; slash?: boolean }) =>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[name] + (slash ? 'M4 4l16 16' : '')} /></svg>

function Video({ stream, label, muted, off }: { stream: MediaStream; label: string; muted?: boolean; off?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => { ref.current!.srcObject = stream }, [stream])
  return <figure className={`tile ${off ? 'is-off' : ''}`}><video ref={ref} autoPlay playsInline muted={muted} />{off && <b aria-hidden="true">{label[0].toUpperCase()}</b>}<figcaption>{label}</figcaption></figure>
}

export default function Room({ code, name, local, onLeave }: { code: string; name: string; local: MediaStream; onLeave: () => void }) {
  const { peers, messages, status, send, sharing, toggleShare } = useRoom(code, local)
  const [off, setOff] = useState<Record<string, boolean>>({})
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)

  const toggle = (kind: 'audio' | 'video') => {
    local.getTracks().filter((t) => t.kind === kind).forEach((t) => { t.enabled = !!off[kind] })
    setOff({ ...off, [kind]: !off[kind] })
  }
  const has = (kind: string) => local.getTracks().some((t) => t.kind === kind)
  const submit = (e: FormEvent) => { e.preventDefault(); if (text.trim()) send(text.trim(), name); setText('') }
  const copy = () => navigator.clipboard.writeText(window.location.href).then(() => setCopied(true), () => {})

  return (
    <div className="room">
      <div className="room__main">
        <p className="room__status" role="status">{status || `Room ${code} · ${peers.length + 1} here`}</p>
        <div className="room__grid">
          <Video stream={local} label={`${name} (you)`} muted off={!sharing && (off.video || !has('video'))} />
          {peers.map((p, i) => <Video key={p.id} stream={p.stream} label={`Guest ${i + 1}`} />)}
          {!peers.length && (
            <div className="tile tile--invite">
              <h2>Waiting for others<span className="dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></h2>
              <p>Send the link to bring people into this room.</p>
              <button className="btn" onClick={copy}>{copied ? 'Link copied' : 'Copy invite link'}</button>
            </div>
          )}
        </div>
        <div className="room__bar">
          <button onClick={() => toggle('audio')} disabled={!has('audio')} className={off.audio ? 'is-off' : ''}><Icon name="mic" slash={off.audio} /><span>{off.audio ? 'Unmute' : 'Mute'}</span></button>
          <button onClick={() => toggle('video')} disabled={!has('video')} className={off.video ? 'is-off' : ''}><Icon name="cam" slash={off.video} /><span>{off.video ? 'Camera on' : 'Camera off'}</span></button>
          <button onClick={toggleShare} className={sharing ? 'is-on' : ''}><Icon name="screen" /><span>{sharing ? 'Stop sharing' : 'Share screen'}</span></button>
          <button onClick={copy}><Icon name="link" /><span>{copied ? 'Link copied' : 'Copy link'}</span></button>
          <button className="is-leave" onClick={onLeave}><Icon name="leave" /><span>Leave</span></button>
        </div>
      </div>
      <aside className="chat" aria-label="Chat">
        <h2>Chat</h2>
        <ul aria-live="polite">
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

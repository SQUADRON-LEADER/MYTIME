import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRoom } from './useRoom'

function Video({ stream, label, muted }: { stream: MediaStream; label: string; muted?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => { ref.current!.srcObject = stream }, [stream])
  return <figure className="tile"><video ref={ref} autoPlay playsInline muted={muted} /><figcaption>{label}</figcaption></figure>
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
          <Video stream={local} label={`${name} (you)`} muted />
          {peers.map((p, i) => <Video key={p.id} stream={p.stream} label={`Guest ${i + 1}`} />)}
        </div>
        <div className="room__bar">
          <button onClick={() => toggle('audio')} disabled={!has('audio')}>{off.audio ? 'Unmute' : 'Mute'}</button>
          <button onClick={() => toggle('video')} disabled={!has('video')}>{off.video ? 'Camera on' : 'Camera off'}</button>
          <button onClick={toggleShare}>{sharing ? 'Stop sharing' : 'Share screen'}</button>
          <button onClick={copy}>{copied ? 'Link copied' : 'Copy invite link'}</button>
          <button className="is-leave" onClick={onLeave}>Leave</button>
        </div>
      </div>
      <aside className="chat" aria-label="Chat">
        <ul aria-live="polite">
          {messages.map((m, i) => <li key={i} className={m.mine ? 'is-mine' : ''}><b>{m.sender}</b> {m.data}</li>)}
        </ul>
        <form onSubmit={submit}>
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder="Message" aria-label="Message" />
          <button>Send</button>
        </form>
      </aside>
    </div>
  )
}

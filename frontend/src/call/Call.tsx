import { useEffect, useState, type FormEvent } from 'react'
import { brand, hero } from '../content'
import { LogoMark } from '../components/Nav'
import Account from './Account'
import { addToHistory, getMe, session } from './api'
import Room from './Room'
import { roomCode, VIDEO } from './text'

const codeFromHash = () => {
  try { return decodeURIComponent(window.location.hash.split('/')[2] ?? '') } catch { return '' }
}
const newCode = () => crypto.randomUUID().replaceAll('-', '').slice(0, 16)

async function getMedia() {
  const audio = { echoCancellation: true, noiseSuppression: true }
  // Fall back to mic only, then to watch and chat only.
  for (const constraints of [{ audio, video: VIDEO }, { audio }]) {
    try { return await navigator.mediaDevices.getUserMedia(constraints) } catch { /* try the next */ }
  }
  return new MediaStream()
}

export default function Call() {
  const [code, setCode] = useState(() => codeFromHash() || newCode())
  const [name, setName] = useState(() => { try { return localStorage.getItem('mytime-name') ?? '' } catch { return '' } })
  const [local, setLocal] = useState<MediaStream | null>(null)
  const [token, setToken] = useState(session.get)
  const [muted, setMuted] = useState(false)
  const [dark, setDark] = useState(false)
  const [joining, setJoining] = useState(false)

  // Signed-in people start with their account name, unless they already typed one.
  useEffect(() => { if (token) getMe(token).then((me) => setName((n) => n || me.name)).catch(() => {}) }, [token])

  const join = async (e: FormEvent) => {
    e.preventDefault()
    const room = roomCode(code)
    if (!room || !name.trim() || joining) return
    setJoining(true)
    window.history.replaceState(null, '', `#/call/${encodeURIComponent(room)}`)
    setCode(room)
    try { localStorage.setItem('mytime-name', name.trim()) } catch { /* private mode */ }
    const media = await getMedia()
    media.getTracks().forEach((t) => { t.enabled = !(t.kind === 'audio' ? muted : dark) })
    setLocal(media)
    setJoining(false)
    if (token) addToHistory(token, room).catch(() => {}) // history is optional, the call is not
  }
  const leave = () => { local?.getTracks().forEach((t) => t.stop()); setLocal(null) }

  return (
    <main className={`call ${local ? 'call--room' : ''}`}>
      <header className="call__top">
        <a className="call__logo" href="#top"><LogoMark /> <span className="brand-wordmark">{brand.name}</span></a>
        {!local && <a className="chip" href="#top">Back to home</a>}
      </header>
      {local ? <Room code={code} name={name.trim()} local={local} onLeave={leave} /> : (
        <div className="lobby">
          <section className="lobby__hero">
            <div className="lobby__photo"><img src={`${import.meta.env.BASE_URL}img/frame-blankets.webp`} alt="Friends wrapped in blankets, laughing around a lantern" /></div>
            <div className="lobby__words">
              <h1 className="display display--sm">
                <span className="rise"><span>{hero.titleTop}</span></span>
                <span className="rise"><em>{hero.titleBottom}</em></span>
              </h1>
              <p>One link, up to 12 people, nothing to download.</p>
            </div>
          </section>
          <div className="lobby__side">
            <form className="join" onSubmit={join}>
              <h2>{brand.cta}</h2>
              <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="How others see you" autoComplete="name" required /></label>
              <label>Room code<input value={code} onChange={(e) => setCode(e.target.value)} maxLength={500} placeholder="Code or invite link" required /></label>
              <label className="check"><input type="checkbox" checked={muted} onChange={(e) => setMuted(e.target.checked)} />Join with microphone off</label>
              <label className="check"><input type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} />Join with camera off</label>
              <button className="btn" disabled={joining}>{joining ? 'Joining…' : <>Join room <span aria-hidden="true">→</span></>}</button>
              <p className="hint">Your browser will ask for camera and microphone access.</p>
            </form>
            <Account token={token} onToken={(t, remember) => { session.set(t, remember); setToken(t) }} onPick={setCode} />
          </div>
        </div>
      )}
    </main>
  )
}

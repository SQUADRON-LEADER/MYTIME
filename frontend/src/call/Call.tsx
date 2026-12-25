import { useEffect, useState, type FormEvent } from 'react'
import { brand, hero } from '../content'
import { LogoMark } from '../components/Nav'
import { addToHistory, getHistory, login, register, session, type Meeting } from './api'
import Room from './Room'

const codeFromHash = () => {
  try { return decodeURIComponent(window.location.hash.split('/')[2] ?? '') } catch { return '' }
}
const newCode = () => crypto.randomUUID().slice(0, 8)

async function getMedia() {
  const audio = { echoCancellation: true, noiseSuppression: true }
  // Fall back to mic only, then to watch and chat only.
  for (const constraints of [{ audio, video: true }, { audio }]) {
    try { return await navigator.mediaDevices.getUserMedia(constraints) } catch { /* try the next */ }
  }
  return new MediaStream()
}

export default function Call() {
  const [code, setCode] = useState(() => codeFromHash() || newCode())
  const [name, setName] = useState('')
  const [local, setLocal] = useState<MediaStream | null>(null)
  const [token, setToken] = useState(session.get)

  const join = async (e: FormEvent) => {
    e.preventDefault()
    const room = code.trim()
    if (!room || !name.trim()) return
    window.history.replaceState(null, '', `#/call/${encodeURIComponent(room)}`)
    setCode(room)
    setLocal(await getMedia())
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
              <label>Room code<input value={code} onChange={(e) => setCode(e.target.value)} maxLength={200} required /></label>
              <button className="btn">Join room <span aria-hidden="true">→</span></button>
              <p className="hint">Your browser will ask for camera and microphone access.</p>
            </form>
            <Account token={token} onToken={(t) => { session.set(t); setToken(t) }} onPick={setCode} />
          </div>
        </div>
      )}
    </main>
  )
}

function Account({ token, onToken, onPick }: { token: string; onToken: (t: string) => void; onPick: (code: string) => void }) {
  const [isNew, setNew] = useState(false)
  const [error, setError] = useState('')
  const [meetings, setMeetings] = useState<Meeting[]>([])

  useEffect(() => {
    if (!token) return
    getHistory(token).then(setMeetings, (e: Error) => setError(e.message))
  }, [token])

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
    setError('')
    try {
      if (isNew) await register(f.name, f.username, f.password)
      onToken((await login(f.username, f.password)).token)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (token) return (
    <section className="account">
      <h2>Recent rooms</h2>
      {error && <p role="alert">{error}</p>}
      <ul className="history">
        {meetings.map((m) => (
          <li key={m._id}><button type="button" className="chip" onClick={() => onPick(m.meetingCode)}>{m.meetingCode}</button><time>{new Date(m.date).toLocaleDateString()}</time></li>
        ))}
      </ul>
      {!meetings.length && !error && <p>No rooms yet.</p>}
      <button type="button" className="is-link" onClick={() => { onToken(''); setMeetings([]); setError('') }}>Log out</button>
    </section>
  )

  return (
    <details className="account">
      <summary>{isNew ? 'Create account' : 'Log in'} <small>optional, saves your rooms</small></summary>
    <form onSubmit={submit}>
      {isNew && <label>Name<input name="name" required /></label>}
      <label>Username<input name="username" autoComplete="username" required /></label>
      <label>Password<input name="password" type="password" autoComplete={isNew ? 'new-password' : 'current-password'} required /></label>
      {error && <p role="alert">{error}</p>}
      <button className="chip is-on">{isNew ? 'Sign up' : 'Log in'}</button>
      <button type="button" className="is-link" onClick={() => { setNew(!isNew); setError('') }}>{isNew ? 'I have an account' : 'Create an account'}</button>
    </form>
    </details>
  )
}

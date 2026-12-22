import { useEffect, useState, type FormEvent } from 'react'
import { brand } from '../content'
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
    <main className="call">
      <a className="call__logo" href="#top"><LogoMark /> <span className="brand-wordmark">{brand.name}</span></a>
      {local ? <Room code={code} name={name.trim()} local={local} onLeave={leave} /> : (
        <div className="lobby">
          <form onSubmit={join}>
            <h1>{brand.cta}</h1>
            <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required /></label>
            <label>Room code<input value={code} onChange={(e) => setCode(e.target.value)} maxLength={200} required /></label>
            <button>Join room</button>
          </form>
          <Account token={token} onToken={(t) => { session.set(t); setToken(t) }} onPick={setCode} />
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
    <section>
      <h2>Recent rooms</h2>
      {error && <p role="alert">{error}</p>}
      <ul>
        {meetings.map((m) => (
          <li key={m._id}><button type="button" onClick={() => onPick(m.meetingCode)}>{m.meetingCode}</button> {new Date(m.date).toLocaleDateString()}</li>
        ))}
      </ul>
      {!meetings.length && !error && <p>No rooms yet.</p>}
      <button type="button" onClick={() => { onToken(''); setMeetings([]); setError('') }}>Log out</button>
    </section>
  )

  return (
    <form onSubmit={submit}>
      <h2>{isNew ? 'Create account' : 'Log in'} <small>(optional, saves history)</small></h2>
      {isNew && <label>Name<input name="name" required /></label>}
      <label>Username<input name="username" autoComplete="username" required /></label>
      <label>Password<input name="password" type="password" autoComplete={isNew ? 'new-password' : 'current-password'} required /></label>
      {error && <p role="alert">{error}</p>}
      <button>{isNew ? 'Sign up' : 'Log in'}</button>
      <button type="button" className="is-link" onClick={() => { setNew(!isNew); setError('') }}>{isNew ? 'I have an account' : 'Create an account'}</button>
    </form>
  )
}

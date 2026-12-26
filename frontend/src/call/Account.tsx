import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, changePassword, clearHistory, deleteAccount, getHistory, getMe, login, logout, logoutAll, register, session, type Me, type Meeting } from './api'
import PasswordField, { passwordProblem } from './PasswordField'

interface Props { token: string; onToken: (token: string, remember?: boolean) => void; onPick: (code: string) => void }

export default function Account(props: Props) {
  const [notice, setNotice] = useState('')
  return props.token
    ? <Signed {...props} notice={notice} setNotice={setNotice} />
    : <SignIn {...props} notice={notice} setNotice={setNotice} />
}

type Note = { notice: string; setNotice: (n: string) => void }

// Runs one request at a time and keeps the error for the form that asked.
function useRequest() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = async (task: () => Promise<unknown>) => {
    setBusy(true)
    setError('')
    try { await task() } catch (e) { setError((e as Error).message) } finally { setBusy(false) }
  }
  return { busy, error, setError, run }
}

const fields = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault()
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>
}

function SignIn({ onToken, notice, setNotice }: Props & Note) {
  const [isNew, setNew] = useState(false)
  const { busy, error, setError, run } = useRequest()

  const submit = (e: FormEvent<HTMLFormElement>) => {
    const f = fields(e)
    setNotice('')
    if (isNew) {
      const problem = passwordProblem(f.password, f.username) || (f.password === f.confirm ? '' : 'The passwords do not match')
      if (problem) return setError(problem)
    }
    void run(async () => {
      if (isNew) await register(f.name, f.username, f.password)
      onToken((await login(f.username, f.password, f.remember === 'on')).token, f.remember === 'on')
    })
  }

  return (
    <details className="account" open={notice ? true : undefined}>
      <summary>{isNew ? 'Create account' : 'Log in'} <small>optional, saves your rooms</small></summary>
      <form onSubmit={submit} key={isNew ? 'new' : 'old'}>
        {notice && <p role="status">{notice}</p>}
        {isNew && <label>Name<input name="name" autoComplete="name" maxLength={80} required /></label>}
        <label>Username<input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} minLength={isNew ? 3 : 1} maxLength={isNew ? 32 : 200} required /></label>
        <PasswordField label="Password" name="password" autoComplete={isNew ? 'new-password' : 'current-password'} meter={isNew} />
        {isNew && <PasswordField label="Confirm password" name="confirm" autoComplete="new-password" />}
        <label className="check"><input type="checkbox" name="remember" />Keep me signed in for 30 days</label>
        {error && <p role="alert">{error}</p>}
        <button className="chip is-on" disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Sign up' : 'Log in'}</button>
        <button type="button" className="is-link" onClick={() => { setNew(!isNew); setError(''); setNotice('') }}>{isNew ? 'I have an account' : 'Create an account'}</button>
      </form>
    </details>
  )
}

function Signed({ token, onToken, onPick, notice, setNotice }: Props & Note) {
  const [me, setMe] = useState<Me | null>(null)
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const { busy, error, run } = useRequest()
  const [round, setRound] = useState(0) // remounts the form, so the strength meter clears with the fields

  const leave = (why = '') => { setNotice(why); onToken('') }

  useEffect(() => {
    void run(async () => {
      try {
        const [who, past] = await Promise.all([getMe(token), getHistory(token)])
        setMe(who)
        setMeetings(past)
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) leave('Your session ended. Please log in again.')
        else throw e
      }
    })
  }, [token])

  const change = (e: FormEvent<HTMLFormElement>) => {
    const f = fields(e)
    void run(async () => {
      const remember = session.remembered()
      const problem = passwordProblem(f.newPassword, me?.username)
      if (problem) throw new Error(problem)
      onToken((await changePassword(token, f.password, f.newPassword, remember)).token, remember)
      setRound((r) => r + 1)
      setNotice('Password changed. Other devices were signed out.')
    })
  }
  const remove = (e: FormEvent<HTMLFormElement>) => {
    const f = fields(e)
    if (!window.confirm('Delete your account and room history? This cannot be undone.')) return
    void run(async () => { await deleteAccount(token, f.password); leave('Your account was deleted.') })
  }

  return (
    <section className="account">
      <h2>{me ? `Hi, ${me.name}` : 'Your account'}</h2>
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
      <ul className="history">
        {meetings.map((m) => (
          <li key={m._id}><button type="button" className="chip" onClick={() => onPick(m.meetingCode)}>{m.meetingCode}</button><time>{new Date(m.date).toLocaleDateString()}</time></li>
        ))}
      </ul>
      {!meetings.length && <p className="hint">{busy ? 'Loading…' : 'No rooms yet.'}</p>}
      {!!meetings.length && <button type="button" className="is-link" disabled={busy} onClick={() => void run(async () => { await clearHistory(token); setMeetings([]) })}>Clear room history</button>}

      <details className="more">
        <summary>Security</summary>
        {me && <p className="hint">Signed in on {me.sessions} {me.sessions === 1 ? 'device' : 'devices'}.</p>}
        <form key={round} onSubmit={change}>
          <PasswordField label="Current password" name="password" autoComplete="current-password" />
          <PasswordField label="New password" name="newPassword" autoComplete="new-password" meter />
          <button className="chip" disabled={busy}>Change password</button>
        </form>
        <button type="button" className="chip" disabled={busy} onClick={() => void run(async () => { await logoutAll(token); leave('Signed out on every device.') })}>Sign out everywhere</button>
        <form onSubmit={remove}>
          <PasswordField label="Password to delete account" name="password" autoComplete="current-password" />
          <button className="chip is-danger" disabled={busy}>Delete my account</button>
        </form>
      </details>

      <button type="button" className="is-link" onClick={() => { logout(token).catch(() => {}); leave() }}>Log out</button>
    </section>
  )
}

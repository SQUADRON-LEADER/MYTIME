import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, changePassword, clearHistory, deleteAccount, getHistory, getMe, login, logout, logoutAll, newRecoveryCode, register, resetPassword, session, type Me, type Meeting } from './api'
import PasswordField, { passwordProblem } from './PasswordField'
import RecoveryCode from './RecoveryCode'

interface Props { token: string; onToken: (token: string, remember?: boolean) => void; onPick: (code: string) => void }

export default function Account(props: Props) {
  const [notice, setNotice] = useState('')
  const [code, setCode] = useState('')
  const shared = { ...props, notice, setNotice, setCode }
  return (
    <>
      {code && <RecoveryCode code={code} onDone={() => setCode('')} />}
      {props.token ? <Signed {...shared} /> : <SignIn {...shared} />}
    </>
  )
}

type Note = { notice: string; setNotice: (n: string) => void; setCode: (c: string) => void }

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

function SignIn({ onToken, notice, setNotice, setCode }: Props & Note) {
  const [mode, setMode] = useState<'in' | 'new' | 'forgot'>('in')
  const isNew = mode === 'new', forgot = mode === 'forgot'
  const go = (next: typeof mode) => { setMode(next); setError(''); setNotice('') }
  const { busy, error, setError, run } = useRequest()

  const submit = (e: FormEvent<HTMLFormElement>) => {
    const f = fields(e)
    setNotice('')
    if (isNew || forgot) {
      const problem = passwordProblem(f.password, f.username) || (f.password === f.confirm ? '' : 'The passwords do not match')
      if (problem) return setError(problem)
    }
    void run(async () => {
      if (forgot) {
        setCode((await resetPassword(f.username, f.recoveryCode, f.password)).recoveryCode)
        setMode('in')
        setNotice('Password reset. Log in with your new password.')
        return
      }
      if (isNew) setCode((await register(f.name, f.username, f.password)).recoveryCode ?? '')
      const res = await login(f.username, f.password, f.remember === 'on')
      if (res.breached) setNotice('This password appeared in a data breach. Change it now under Security.')
      onToken(res.token, f.remember === 'on')
    })
  }

  return (
    <details className="account" open={notice ? true : undefined}>
      <summary>{isNew ? 'Create account' : forgot ? 'Reset password' : 'Log in'} <small>optional, saves your rooms</small></summary>
      <form onSubmit={submit} key={mode}>
        {notice && <p role="status">{notice}</p>}
        {isNew && <label>Name<input name="name" autoComplete="name" maxLength={80} required /></label>}
        <label>Username<input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} minLength={isNew ? 3 : 1} maxLength={isNew ? 32 : 200} required /></label>
        {forgot && <label>Recovery code<input name="recoveryCode" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={100} required /></label>}
        <PasswordField label={forgot ? 'New password' : 'Password'} name="password" autoComplete={mode === 'in' ? 'current-password' : 'new-password'} meter={mode !== 'in'} />
        {mode !== 'in' && <PasswordField label="Confirm password" name="confirm" autoComplete="new-password" />}
        {!forgot && <label className="check"><input type="checkbox" name="remember" />Keep me signed in for 30 days</label>}
        {error && <p role="alert">{error}</p>}
        <button className="chip is-on" disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Sign up' : forgot ? 'Reset password' : 'Log in'}</button>
        <button type="button" className="is-link" onClick={() => go(mode === 'in' ? 'new' : 'in')}>{isNew ? 'I have an account' : forgot ? 'Back to log in' : 'Create an account'}</button>
        {mode === 'in' && <button type="button" className="is-link" onClick={() => go('forgot')}>Forgot password?</button>}
      </form>
    </details>
  )
}

function Signed({ token, onToken, onPick, notice, setNotice, setCode }: Props & Note) {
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
        <form key={`pass-${round}`} onSubmit={change}>
          <PasswordField label="Current password" name="password" autoComplete="current-password" />
          <PasswordField label="New password" name="newPassword" autoComplete="new-password" meter />
          <button className="chip" disabled={busy}>Change password</button>
        </form>
        <form key={`code-${round}`} onSubmit={(e) => { const f = fields(e); void run(async () => { setCode((await newRecoveryCode(token, f.password)).recoveryCode); setRound((r) => r + 1) }) }}>
          <PasswordField label="Password for a new recovery code" name="password" autoComplete="current-password" />
          <button className="chip" disabled={busy}>Get new recovery code</button>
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

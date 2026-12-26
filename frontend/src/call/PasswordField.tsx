import { useState, type KeyboardEvent } from 'react'

// Mirrors the server's rules for instant feedback. The server is the one that enforces them.
export function passwordProblem(password: string, username = '') {
  if (password.length < 8) return 'Use at least 8 characters'
  if (new TextEncoder().encode(password).length > 72) return 'Use a shorter password'
  if (!/[a-z]/i.test(password) || !/[^a-z]/i.test(password)) return 'Mix letters with numbers or symbols'
  if (username && password.toLowerCase().includes(username.toLowerCase())) return 'Do not put your username in your password'
  return ''
}

const LABELS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']
function strength(p: string) {
  if (p.length < 8) return 0
  return Math.min(4, 1 + Number(p.length >= 12) + Number(/[a-z]/.test(p) && /[A-Z]/.test(p)) + Number(/\d/.test(p) && /[^a-z0-9]/i.test(p)))
}

export default function PasswordField({ label, name, autoComplete, meter }: { label: string; name: string; autoComplete: string; meter?: boolean }) {
  const [show, setShow] = useState(false)
  const [value, setValue] = useState('')
  const [caps, setCaps] = useState(false)
  const check = (e: KeyboardEvent) => setCaps(e.getModifierState('CapsLock'))
  const score = strength(value)
  return (
    <div className="secret">
      <label>{label}
        <input name={name} type={show ? 'text' : 'password'} autoComplete={autoComplete} maxLength={72} required onChange={(e) => setValue(e.target.value)} onKeyUp={check} onKeyDown={check} />
      </label>
      <button type="button" className="secret__show" aria-pressed={show} aria-label={`${show ? 'Hide' : 'Show'} ${label.toLowerCase()}`} onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'}</button>
      {caps && <p className="secret__note" role="status">Caps Lock is on</p>}
      {meter && value && (
        <div className={`strength is-${score}`} role="status">
          <span aria-hidden="true"><i /><i /><i /><i /></span>
          {LABELS[score]}
        </div>
      )}
    </div>
  )
}

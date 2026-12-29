import { useEffect, useRef, useState, type FormEvent } from 'react'
import { register } from '../call/api'
import RecoveryCode from '../call/RecoveryCode'
import PasswordField, { passwordProblem } from '../call/PasswordField'

interface ProfileDialogProps {
  open: boolean
  onClose: () => void
}

export default function ProfileDialog({ open, onClose }: ProfileDialogProps) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [code, setCode] = useState('')

  const opener = useRef<HTMLElement | null>(null)
  if (!open) opener.current = null
  else opener.current ??= document.activeElement as HTMLElement | null

  // Focus goes back to where it was when the dialog closes.
  useEffect(() => {
    if (!open) return
    const from = opener.current // cleared by the closing render before this cleanup runs
    return () => from?.focus()
  }, [open])

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab') return
      // Tab wraps inside the dialog instead of reaching the page behind it.
      const items = [...document.querySelectorAll<HTMLElement>('.profile-dialog :is(button, input):not(:disabled)')]
      const edge = event.shiftKey ? items[0] : items.at(-1)
      if (document.activeElement === edge) { event.preventDefault(); (event.shiftKey ? items.at(-1) : items[0])?.focus() }
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, onClose])

  if (!open) return null

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setSuccess('')

    const form = event.currentTarget
    const fields = new FormData(form)
    const problem = passwordProblem(String(fields.get('password') || ''), String(fields.get('username') || '').trim())
    if (problem) { setError(problem); setBusy(false); return }
    try {
      const result = await register(
        String(fields.get('name') || '').trim(),
        String(fields.get('username') || '').trim(),
        String(fields.get('password') || ''),
      )
      setSuccess(result.guestMode
        ? 'Profile created in guest mode. It will not be saved until the database is available.'
        : result.message || 'Your profile is ready.')
      setCode(result.recoveryCode ?? '')
      form.reset()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not create your profile. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="profile-backdrop"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}
    >
      <section className="profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <div className="profile-dialog__head">
          <div>
            <p className="profile-dialog__eyebrow">MYTIME / YOUR ACCOUNT</p>
            <h2 id="profile-title">Create profile</h2>
          </div>
          <button className="profile-dialog__close" type="button" onClick={onClose}>Close</button>
        </div>
        <p className="profile-dialog__intro">Set up an account to keep your conversations close.</p>
        {code && <RecoveryCode code={code} onDone={() => setCode('')} />}
        <form className="profile-form" onSubmit={submit}>
          <label>
            Name
            <input name="name" autoComplete="name" maxLength={80} required autoFocus />
          </label>
          <label>
            Username
            <input name="username" autoComplete="username" autoCapitalize="none" minLength={3} maxLength={32} required />
          </label>
          <PasswordField label="Password" name="password" autoComplete="new-password" meter />
          {error && <p className="profile-form__message is-error" role="alert">{error}</p>}
          {success && <p className="profile-form__message is-success" role="status">{success}</p>}
          <button className="btn profile-form__submit" type="submit" disabled={busy}>
            {busy ? 'Creating…' : 'Create profile'}
          </button>
        </form>
      </section>
    </div>
  )
}
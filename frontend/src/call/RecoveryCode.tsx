import { useState } from 'react'

export default function RecoveryCode({ code, onDone }: { code: string; onDone: () => void }) {
  const [copied, setCopied] = useState(false)
  return (
    <div className="recovery" role="status">
      <p><strong>Save your recovery code.</strong> It is the only way back in if you forget your password, and it is shown once.</p>
      <code>{code}</code>
      <button type="button" className="is-link" onClick={() => void navigator.clipboard.writeText(code).then(() => setCopied(true))}>{copied ? 'Copied' : 'Copy code'}</button>
      <button type="button" className="is-link" onClick={onDone}>I saved it</button>
    </div>
  )
}

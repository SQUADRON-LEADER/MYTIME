import { useEffect, useState } from 'react'

export default function Devices({ local, onPick }: { local: MediaStream; onPick: (kind: 'audio' | 'video', id: string) => Promise<void> }) {
  const [list, setList] = useState<MediaDeviceInfo[]>([])
  const [error, setError] = useState('')
  useEffect(() => {
    const load = () => void navigator.mediaDevices.enumerateDevices().then(setList)
    load()
    navigator.mediaDevices.addEventListener('devicechange', load)
    return () => navigator.mediaDevices.removeEventListener('devicechange', load)
  }, [])

  return (
    <div className="devices">
      {(['audio', 'video'] as const).map((kind) => {
        const options = list.filter((d) => d.kind === `${kind}input` && d.deviceId)
        const current = local.getTracks().find((t) => t.kind === kind)?.getSettings().deviceId
        return (
          <label key={kind}>{kind === 'audio' ? 'Microphone' : 'Camera'}
            <select value={current ?? ''} disabled={!options.length} onChange={(e) => { setError(''); onPick(kind, e.target.value).catch(() => setError('Could not switch to that device.')) }}>
              {!current && <option value="">Choose…</option>}
              {options.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || `Device ${i + 1}`}</option>)}
            </select>
          </label>
        )
      })}
      {error && <p role="alert">{error}</p>}
    </div>
  )
}

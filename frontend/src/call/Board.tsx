import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { INKS, type Stroke } from './useRoom'

const W = 1600, H = 900

function paint(ctx: CanvasRenderingContext2D, { color, points, width = 5 }: Stroke) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(points[0] * W, points[1] * H)
  for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i] * W, points[i + 1] * H)
  ctx.stroke()
}

export default function Board({ strokes, onStroke, onClear, onUndo }: { strokes: Stroke[]; onStroke: (s: Stroke) => void; onClear: () => void; onUndo: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const line = useRef<number[] | null>(null)
  const lineId = useRef(0)
  const [color, setColor] = useState(INKS[0])
  const [width, setWidth] = useState(5)

  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    ctx.clearRect(0, 0, W, H)
    strokes.forEach((s) => paint(ctx, s))
  }, [strokes])

  // The canvas keeps its 16:9 shape inside the element box, so map through that inner rectangle.
  const at = (e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    const k = Math.min(r.width / W, r.height / H)
    const clamp = (n: number) => Math.round(Math.min(1, Math.max(0, n)) * 1e4) / 1e4
    return [clamp((e.clientX - r.left - (r.width - W * k) / 2) / (W * k)), clamp((e.clientY - r.top - (r.height - H * k) / 2) / (H * k))]
  }
  const down = (e: PointerEvent) => { canvas.current!.setPointerCapture(e.pointerId); line.current = at(e); lineId.current = Math.floor(Math.random() * 1e9) }
  const move = (e: PointerEvent) => {
    const points = line.current
    if (!points) return
    points.push(...at(e))
    paint(canvas.current!.getContext('2d')!, { color, width, points: points.slice(-4) })
    // Send in short pieces so others see the line while it is being drawn.
    if (points.length >= 40) { onStroke({ color, width, points, id: lineId.current }); line.current = points.slice(-2) }
  }
  const up = () => { if (line.current) onStroke({ color, width, points: line.current, id: lineId.current }); line.current = null }

  const save = () => {
    const out = Object.assign(document.createElement('canvas'), { width: W, height: H })
    const ctx = out.getContext('2d')!
    ctx.fillStyle = '#070404'
    ctx.fillRect(0, 0, W, H)
    ctx.drawImage(canvas.current!, 0, 0)
    out.toBlob((blob) => {
      if (!blob) return
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'mytime-board.png' })
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    })
  }

  return (
    <section className="board" aria-label="Shared whiteboard">
      <canvas ref={canvas} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      <div className="board__bar">
        {INKS.map((ink, i) => <button key={ink} aria-label={`Ink ${i + 1}`} aria-pressed={ink === color} style={{ background: ink }} onClick={() => setColor(ink)} />)}
        {([[2, 'Thin'], [5, 'Medium'], [14, 'Thick']] as const).map(([w, label]) => <button key={w} className={`chip ${w === width ? 'is-on' : ''}`} aria-pressed={w === width} onClick={() => setWidth(w)}>{label}</button>)}
        <button className="chip" onClick={onUndo}>Undo my line</button>
        <button className="chip" onClick={save}>Save image</button>
        <button className="chip" onClick={onClear}>Clear for everyone</button>
      </div>
    </section>
  )
}

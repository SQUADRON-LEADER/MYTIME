import type { CSSProperties } from 'react'

// Cube rotation that brings each face (1 to 6) to the front.
const FRONT = [[0, 0], [0, -90], [-90, 0], [90, 0], [0, 90], [0, 180]]
const PIPS = [[5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]]

export default function Dice({ value, name }: { value: number; name: string }) {
  const [x, y] = FRONT[value - 1]
  return (
    <div className="dice" role="status">
      <div className="dice__cube" style={{ '--x': `${x}deg`, '--y': `${y}deg` } as CSSProperties} aria-hidden="true">
        {PIPS.map((face, f) => (
          <span key={f} className={`dice__face dice__face--${f + 1}`}>
            {face.map((cell) => <i key={cell} style={{ gridArea: `${Math.ceil(cell / 3)} / ${((cell - 1) % 3) + 1}` }} />)}
          </span>
        ))}
      </div>
      <p>{name} rolled {value}</p>
    </div>
  )
}

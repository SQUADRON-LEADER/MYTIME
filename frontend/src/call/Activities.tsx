import { useEffect, useState, type CSSProperties, type FormEvent } from 'react'
import type { Action, Activity } from './useRoom'

const WINS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]

interface Props { activity: Activity; act: (a: Action) => void; nameOf: (id: string) => string; pollForm: boolean; closeForm: () => void }

export default function Activities({ activity: { poll, timer, game }, act, nameOf, pollForm, closeForm }: Props) {
  const [error, setError] = useState('')
  const start = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const options = f.getAll('option').map((o) => String(o).trim()).filter(Boolean)
    if (new Set(options).size !== options.length) return setError('Each option must be different.')
    setError('')
    act({ type: 'poll-start', question: f.get('question'), options })
    closeForm()
  }
  const votes = Object.values(poll?.votes ?? {})
  const line = game && WINS.find(([a, b, c]) => game.cells[a] && game.cells[a] === game.cells[b] && game.cells[a] === game.cells[c])
  const moves = game?.cells.filter(Boolean).length ?? 0
  const seat = moves % 2
  const player = (i: number) => (game?.players[i] ? nameOf(game.players[i]!) : 'anyone')

  return (
    <div className="activities">
      {pollForm && !poll && (
        <form className="activity" onSubmit={start}>
          <h2>New poll</h2>
          <input name="question" placeholder="Question" aria-label="Question" maxLength={120} required />
          {[1, 2, 3, 4].map((n) => <input key={n} name="option" placeholder={`Option ${n}`} aria-label={`Option ${n}`} maxLength={60} required={n < 3} />)}
          {error && <p role="alert">{error}</p>}
          <button className="chip is-on">Start poll</button>
        </form>
      )}
      {poll && (
        <section className="activity" aria-label="Poll">
          <h2>{poll.question}</h2>
          {poll.options.map((option, i) => {
            const n = votes.filter((v) => v === i).length
            return (
              <button key={i} className="vote" aria-pressed={poll.votes.me === i} onClick={() => act({ type: 'poll-vote', option: i })}>
                <i style={{ scale: `${votes.length ? n / votes.length : 0} 1` }} />
                <span>{option}</span><b>{n}</b>
              </button>
            )
          })}
          <button className="chip" onClick={() => act({ type: 'poll-end' })}>Close poll</button>
        </section>
      )}
      {game && (
        <section className="activity" aria-label="Tic-tac-toe">
          <h2 role="status">{line ? `${player(game.cells[line[0]] === 'X' ? 0 : 1)} wins` : moves === 9 ? 'Draw' : `${seat ? 'O' : 'X'} to move: ${player(seat)}`}</h2>
          <div className="board3">
            {game.cells.map((mark, i) => (
              <button key={i} className={`${mark ? 'is-set' : ''} ${line?.includes(i) ? 'is-win' : ''}`} disabled={!!mark || !!line} aria-label={`Square ${i + 1} ${mark}`} onClick={() => act({ type: 'game-move', cell: i })}>{mark}</button>
            ))}
          </div>
          <button className="chip" onClick={() => act({ type: 'game-start' })}>New round</button>
        </section>
      )}
      <Countdown timer={timer} act={act} />
    </div>
  )
}

function Countdown({ timer, act }: { timer: Activity['timer']; act: (a: Action) => void }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (!timer) return
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(t)
  }, [timer])

  const over = !!timer && timer.end <= now
  useEffect(() => {
    if (!over) return
    const audio = new AudioContext(), tone = audio.createOscillator(), gain = audio.createGain()
    gain.gain.value = 0.1
    tone.frequency.value = 880
    tone.connect(gain).connect(audio.destination)
    tone.onended = () => void audio.close()
    tone.start()
    tone.stop(audio.currentTime + 0.6)
  }, [over])

  if (!timer) return (
    <div className="countdown-start">
      <span>Countdown</span>
      {[1, 5, 10].map((min) => <button key={min} className="chip" onClick={() => act({ type: 'timer-start', seconds: min * 60 })}>{min} min</button>)}
    </div>
  )
  const left = Math.max(0, Math.ceil((timer.end - now) / 1000))
  const digits = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`
  return (
    <section className={`activity countdown ${left ? '' : 'is-done'}`} aria-label="Countdown">
      <h2>{left ? 'Countdown' : 'Time is up'}</h2>
      {/* The key makes a digit flip again only when it changes. */}
      <time>{[...digits].map((d, i) => <span key={`${i}${d}`}>{d}</span>)}</time>
      <i className="countdown__bar" style={{ scale: `${(left * 1000) / timer.total} 1` }} />
      <button className="chip" onClick={() => act({ type: 'timer-stop' })}>{left ? 'Stop' : 'Dismiss'}</button>
    </section>
  )
}

// A ring of name cards that spins and stops with the chosen name in front.
export function Wheel({ names, winner }: { names: string[]; winner: string }) {
  const cards = Array.from({ length: Math.max(6, names.length) }, (_, i) => names[i % names.length])
  const step = 360 / cards.length
  const at = Math.max(0, cards.indexOf(winner))
  return (
    <div className="wheel" role="status" aria-label={`Picked: ${winner}`}>
      <div className="wheel__ring" style={{ '--to': `${-1080 - at * step}deg` } as CSSProperties} aria-hidden="true">
        {cards.map((n, i) => <span key={i} style={{ transform: `rotateY(${i * step}deg) translateZ(220px)` }}>{n}</span>)}
      </div>
      <p>{winner} is up</p>
    </div>
  )
}

// Poll, countdown, tic-tac-toe and "pick someone". State lives on the room and goes away with it.
const WINS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]
export const winner = (cells) => {
    const line = WINS.find(([a, b, c]) => cells[a] && cells[a] === cells[b] && cells[a] === cells[c])
    return line ? cells[line[0]] : ""
}

const newGame = () => ({ cells: Array(9).fill(""), players: [] })
export const newActivity = () => ({ poll: null, timer: null, game: null })

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "")

// The countdown is sent as time left, because people's clocks differ.
export const view = ({ poll, timer, game }) => ({
    poll, game,
    timer: timer && timer.end > Date.now() ? { total: timer.total, left: timer.end - Date.now() } : null,
})

const actions = {
    "poll-start": (state, id, { question, options }) => {
        const q = text(question, 120)
        const list = Array.isArray(options) ? options.map((o) => text(o, 60)).filter(Boolean).slice(0, 4) : []
        if (!q || list.length < 2 || new Set(list).size !== list.length) return false
        state.poll = { question: q, options: list, votes: {} }
    },
    "poll-vote": (state, id, { option }) => {
        if (!state.poll || !Number.isInteger(option) || !state.poll.options[option]) return false
        state.poll.votes[id] = option
    },
    "poll-end": (state) => { state.poll = null },
    "timer-start": (state, id, { seconds }) => {
        if (!Number.isInteger(seconds) || seconds < 1 || seconds > 3600) return false
        state.timer = { total: seconds * 1000, end: Date.now() + seconds * 1000 }
    },
    "timer-stop": (state) => { state.timer = null },
    "game-start": (state) => { state.game = newGame() },
    "game-end": (state) => { state.game = null },
    // The first two people to move are X and O.
    "game-move": ({ game }, id, { cell }) => {
        if (!game || !Number.isInteger(cell) || game.cells[cell] !== "" || winner(game.cells)) return false
        const mark = game.cells.filter(Boolean).length % 2 ? "O" : "X"
        const seat = mark === "X" ? 0 : 1
        if (game.players[seat] === undefined && !game.players.includes(id)) game.players[seat] = id
        if (game.players[seat] !== id) return false
        game.cells[cell] = mark
    },
}

export function runActivity(state, id, action) {
    const run = Object.hasOwn(actions, action?.type) && actions[action.type]
    return !!run && run(state, id, action) !== false
}

// A leaver's vote is removed, and a game cannot go on without one of its players.
export function forget(state, id) {
    if (state.poll) delete state.poll.votes[id]
    if (state.game?.players.includes(id)) state.game = newGame()
}
